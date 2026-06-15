/*
 * PecSync — Aplicação mobile (Capataz e Infraestrutura)
 *
 * Responsabilidades:
 *  - Carregar e renderizar tarefas, registros e chamados a partir da API;
 *  - Submeter registros zootécnicos (com evidência e transcrição de fala) e
 *    chamados (com anexo opcional) respeitando os contratos do Swagger (/docs);
 *  - Manter os hooks data-pwa-* e eventos `pecsync:*` estáveis para a
 *    camada PWA (Service Worker + IndexedDB).
 */
import { apiFetch, getFormDataAsObject } from './api.js';
import { logout, requireAuth } from './session.js';
import { inferTipoMidia, uploadAnexo } from './mobile-media.js';

/* ========================================================================== */
/* Constantes e estado                                                        */
/* ========================================================================== */

const ENDPOINTS = {
  tarefas: '/api/tarefas',
  registros: '/api/registros',
  chamados: '/api/chamados',
};

const OFFLINE_DB_NAME = 'pecsync-sync';
const OFFLINE_DB_VERSION = 1;
const OFFLINE_STORE = 'fila_registros';

const HOME_LIST_LIMIT = 3;
const DONE_GROUP_LIMIT = 5;

const app = document.querySelector('.mobile-app');
const role = app?.dataset.mobileRole;
const activePage = app?.dataset.activePage || 'home';

const allowedRoles = role === 'infra' ? ['infraestrutura'] : ['capataz'];
const user = requireAuth(allowedRoles);

// Mantem somente o contador visual de pendencias; a fila real offline
// pertence ao Service Worker/IndexedDB quando o PWA for ativado.
const pendingSyncStorageKey = `pecsync:mobile:${role || 'app'}:pending-sync-count`;
const profilePhotoStorageKey = `pecsync:profile-photo:${user?.id || 'anonimo'}`;

let tasksState = [];
let callsState = [];
let recordsState = [];
let selectedCall = null;

/* ========================================================================== */
/* Utilitários                                                                */
/* ========================================================================== */

function createClientUuid() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (char) => (
    Number(char) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(char) / 4)))
  ).toString(16));
}

function getErrorMessage(error, fallback) {
  return error instanceof Error ? error.message : fallback;
}

function getPendingSyncCount() {
  return Number(localStorage.getItem(pendingSyncStorageKey) || 0);
}

function setPendingSyncCount(count) {
  localStorage.setItem(pendingSyncStorageKey, String(Math.max(0, count)));
}

function isNetworkError(error) {
  const message = error instanceof Error ? error.message : '';
  return !isOnline || message === 'Failed to fetch' || message.includes('NetworkError');
}

function getOfflineMutationResource(url) {
  const path = new URL(url, window.location.origin).pathname;

  if (path === ENDPOINTS.registros) return 'registros';
  if (path === ENDPOINTS.chamados) return 'chamados';
  if (/^\/api\/chamados\/[^/]+\/(status|prioridade)$/.test(path)) return 'chamados';
  if (/^\/api\/tarefas\/[^/]+$/.test(path)) return 'tarefas';
  return null;
}

function openOfflineQueue() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(OFFLINE_DB_NAME, OFFLINE_DB_VERSION);

    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(OFFLINE_STORE)) {
        request.result.createObjectStore(OFFLINE_STORE, { keyPath: 'client_uuid' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function enqueueOfflineMutation(url, options = {}) {
  const resource = getOfflineMutationResource(url);
  const body = options.body;

  if (!resource || !body || typeof body !== 'object') {
    return null;
  }

  const path = new URL(url, window.location.origin).pathname;
  const payload = {
    ...body,
    client_uuid: body.client_uuid || createClientUuid(),
  };

  const db = await openOfflineQueue();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(OFFLINE_STORE, 'readwrite');
    tx.objectStore(OFFLINE_STORE).put({
      client_uuid: payload.client_uuid,
      resource,
      method: options.method || 'POST',
      url: path,
      body: payload,
      created_at: new Date().toISOString(),
    });
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
  db.close();

  return {
    offline: true,
    mensagem: {
      registros: 'Registro salvo localmente. Será enviado quando você sincronizar.',
      chamados: 'Chamado salvo localmente. Será enviado quando você sincronizar.',
      tarefas: 'Tarefa atualizada localmente. Será enviada quando você sincronizar.',
    }[resource] || 'Ação salva localmente. Será enviada quando você sincronizar.',
    client_uuid: payload.client_uuid,
  };
}

function setText(selector, value) {
  document.querySelectorAll(selector).forEach((element) => {
    element.textContent = value;
  });
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  })[character]);
}

function formatLabel(value) {
  if (!value) {
    return 'Não informado';
  }

  return String(value)
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value) {
  if (!value) {
    return 'Sem data';
  }

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  }).format(new Date(value));
}

function formatDateTime(value) {
  if (!value) {
    return 'Sem data';
  }

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

// Converte datas (ISO completo ou só YYYY-MM-DD) para a chave local do dia,
// evitando o deslocamento de fuso de `new Date('YYYY-MM-DD')`.
function toDayKey(value) {
  if (!value) {
    return null;
  }

  const match = String(value).match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) {
    return match[1];
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return localDayKey(date);
}

function localDayKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function setListState(name, message, type = 'empty') {
  const list = document.querySelector(`[data-mobile-list="${name}"]`);

  if (!list) {
    return;
  }

  list.innerHTML = `<div class="mobile-state mobile-state--${type}">${escapeHtml(message)}</div>`;
}

function setMessage(selector, message, type = 'neutral') {
  const element = document.querySelector(selector);

  if (!element) {
    return;
  }

  element.textContent = message;
  element.classList.toggle('mobile-form-message--success', type === 'success');
  element.classList.toggle('mobile-form-message--error', type === 'error');
}

function iconSvg(name) {
  const icons = {
    task: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 11l3 3L22 4"/>
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
      </svg>
    `,
    birth: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 5v14M5 12h14"/>
      </svg>
    `,
    loss: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M10.3 3.7 3.7 10.3a2.4 2.4 0 0 0 0 3.4l6.6 6.6a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4l-6.6-6.6a2.4 2.4 0 0 0-3.4 0Z"/>
        <path d="M8 8l8 8M16 8l-8 8"/>
      </svg>
    `,
    move: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 7h11l-3-3M17 17H6l3 3"/>
        <path d="M18 7H7a3 3 0 0 0-3 3v1M6 17h11a3 3 0 0 0 3-3v-1"/>
      </svg>
    `,
    call: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M10.3 3.7 3.7 10.3a2.4 2.4 0 0 0 0 3.4l6.6 6.6a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4l-6.6-6.6a2.4 2.4 0 0 0-3.4 0Z"/>
        <path d="M12 8v5M12 16h.01"/>
      </svg>
    `,
  };

  return icons[name] || icons.task;
}

const recordTypeMeta = {
  nascimento: { icon: 'birth', modifier: 'nascimento', label: 'Nascimento' },
  obito: { icon: 'loss', modifier: 'obito', label: 'Óbito' },
  transferencia: { icon: 'move', modifier: 'transferencia', label: 'Movimentação' },
};

/* ========================================================================== */
/* Modal de confirmação                                                       */
/* ========================================================================== */

// Confirmação acessível para ações com consequência (concluir/desfazer tarefa).
// Cai no confirm() nativo caso a view não tenha o modal.
function confirmAction({ title, text, acceptLabel = 'Confirmar' }) {
  const modal = document.querySelector('[data-confirm-modal]');

  if (!modal) {
    return Promise.resolve(window.confirm(text));
  }

  const titleElement = modal.querySelector('[data-confirm-title]');
  const textElement = modal.querySelector('[data-confirm-text]');
  const acceptButton = modal.querySelector('[data-confirm-accept]');
  const cancelTriggers = modal.querySelectorAll('[data-confirm-cancel]');

  if (titleElement) titleElement.textContent = title;
  if (textElement) textElement.textContent = text;
  if (acceptButton) acceptButton.textContent = acceptLabel;

  modal.hidden = false;

  return new Promise((resolve) => {
    const finish = (result) => {
      modal.hidden = true;
      acceptButton?.removeEventListener('click', onAccept);
      cancelTriggers.forEach((trigger) => trigger.removeEventListener('click', onCancel));
      resolve(result);
    };

    const onAccept = () => finish(true);
    const onCancel = () => finish(false);

    acceptButton?.addEventListener('click', onAccept);
    cancelTriggers.forEach((trigger) => trigger.addEventListener('click', onCancel));
  });
}

/* ========================================================================== */
/* Sessão e cabeçalho                                                         */
/* ========================================================================== */

function getRetiroId() {
  return user?.retiro?.id || user?.retiro_id || null;
}

function getInitials(name) {
  const parts = String(name || 'Usuário')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'US';
}

function getProfilePhoto() {
  return localStorage.getItem(profilePhotoStorageKey) || user?.foto_url || null;
}

function updateUserHeader() {
  if (!user) {
    return;
  }

  setText('[data-user-name]', user.nome);
  setText('[data-user-retreat]', user.retiro?.nome || 'Retiro não informado');

  const photo = getProfilePhoto();
  document.querySelectorAll('[data-user-avatar]').forEach((avatar) => {
    if (photo) {
      avatar.textContent = '';
      avatar.style.backgroundImage = `url("${photo}")`;
      avatar.classList.add('mobile-user-avatar--photo');
      return;
    }

    avatar.style.backgroundImage = '';
    avatar.classList.remove('mobile-user-avatar--photo');
    avatar.textContent = getInitials(user.nome);
  });
}

function updateProfileDetails() {
  if (!user) {
    return;
  }

  const roleLabels = {
    capataz: 'Capataz',
    infraestrutura: 'Infraestrutura',
    supervisor: 'Supervisor',
    gerente: 'Gerente',
  };

  setText('[data-user-role]', roleLabels[user.nivel] || formatLabel(user.nivel));
  setText('[data-user-credential]', user.credencial || 'Acesso por nome');
  setText('[data-user-status]', user.ativo === false ? 'Inativo' : 'Ativo');
  setText('[data-user-id]', user.id || 'Não informado');
  setText('[data-user-retreat-description]', user.retiro?.descricao || 'Sem descrição cadastrada');
}

// A foto fica no aparelho (localStorage) até existir o módulo de usuários na API.
function setupProfilePhoto() {
  const input = document.querySelector('[data-profile-photo-input]');

  input?.addEventListener('change', () => {
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        localStorage.setItem(profilePhotoStorageKey, String(reader.result));
      } catch {
        window.alert('Não foi possível salvar a foto neste aparelho (armazenamento cheio).');
        return;
      }
      updateUserHeader();
    };
    reader.readAsDataURL(file);
  });
}

/* ========================================================================== */
/* Conectividade e sincronização (contrato PWA)                               */
/* ========================================================================== */

async function apiMutation(url, options = {}) {
  let response;
  let queuedLocally = false;

  try {
    response = await apiFetch(url, options);
  } catch (error) {
    if (!isNetworkError(error)) {
      throw error;
    }

    response = await enqueueOfflineMutation(url, options);
    if (!response) {
      throw error;
    }
    queuedLocally = true;
  }

  // Contrato esperado do PWA: respostas 202 com { offline: true } indicam envio enfileirado localmente.
  if (response?.offline === true) {
    setOnlineState(false);
    // Quando o Service Worker enfileira, ele já notifica via 'pecsync:queue-status'
    // com a contagem real da fila — incrementar aqui de novo contaria em dobro.
    if (queuedLocally) {
      setPendingSyncCount(getPendingSyncCount() + 1);
    } else {
      setPendingSyncCount(Math.max(getPendingSyncCount(), 1));
    }
    updateSyncStatus('pending');
  }

  return response;
}

try {
  localStorage.removeItem('pecsync-network-state');
} catch {
  // Ignora armazenamento indisponivel.
}

let isOnline = navigator.onLine;
let connectivityCheckInFlight = null;
let syncErrorMessage = null;

// navigator.onLine só indica se existe uma interface de rede ativa, não se o
// servidor é alcançável (ex.: wifi conectado sem internet). Por isso, quando
// o navegador diz "online", confirmamos com uma sondagem real ao backend.
async function probeServerReachable() {
  try {
    const response = await fetch(`/api/tarefas?__pwa_probe=${Date.now()}`, {
      method: 'HEAD',
      cache: 'no-store',
      signal: AbortSignal.timeout(1800),
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function syncOnlineState() {
  if (!navigator.onLine) {
    setOnlineState(false);
    return;
  }

  if (connectivityCheckInFlight) {
    return connectivityCheckInFlight;
  }

  connectivityCheckInFlight = probeServerReachable()
    .then((reachable) => {
      setOnlineState(reachable);
    })
    .finally(() => {
      connectivityCheckInFlight = null;
    });

  return connectivityCheckInFlight;
}

function setOnlineState(online) {
  window.dispatchEvent(new CustomEvent('pecsync:app-network-state', { detail: { online } }));

  if (isOnline === online) {
    updateSyncStatus(online ? 'online' : 'offline');
    return;
  }

  isOnline = online;
  updateNetworkStatus();
}

function updateNetworkStatus() {
  const online = isOnline;
  document.querySelectorAll('[data-network-status]').forEach((element) => {
    element.textContent = online ? 'Online' : 'Offline';
    element.dataset.networkState = online ? 'online' : 'offline';
    element.setAttribute('aria-label', online ? 'Status da conexão: online' : 'Status da conexão: offline');
    element.classList.toggle('mobile-network--offline', !online);
  });
  setText(
    '[data-network-description]',
    online
      ? 'Com sinal, suas ações são enviadas ao PecSync na hora.'
      : 'Offline, continue com calma. O PWA guarda registros pendentes e envia quando a conexão voltar.',
  );
  updateSyncStatus(online ? 'online' : 'offline');
}

function updateSyncStatus(state = isOnline ? 'online' : 'offline') {
  const banner = document.querySelector('[data-sync-status]');
  const title = document.querySelector('[data-sync-title]');
  const message = document.querySelector('[data-sync-message]');
  const countElement = document.querySelector('[data-sync-count]');
  const actionButton = document.querySelector('[data-sync-action]');

  if (!banner || !title || !message || !countElement) {
    return;
  }

  // A fila do Service Worker (IndexedDB) e a fonte unica de verdade para
  // pendencias de envio: e o que o botao "Sincronizar agora" de fato resolve.
  const totalPending = getPendingSyncCount();
  const offline = state === 'offline';

  // O banner so aparece quando exige atencao: sem sinal ou pendencias de envio.
  banner.hidden = !offline && totalPending === 0;
  banner.dataset.syncState = offline ? 'offline' : totalPending > 0 ? 'pending' : 'online';
  countElement.textContent = String(totalPending);
  countElement.hidden = totalPending === 0;
  if (actionButton) {
    actionButton.hidden = totalPending === 0;
    actionButton.disabled = offline;
  }

  if (offline) {
    title.textContent = 'Modo sem sinal';
    message.textContent = totalPending > 0
      ? `Continue o trabalho. ${totalPending} ${totalPending === 1 ? 'item aguarda' : 'itens aguardam'} conexão para sincronizar.`
      : 'Continue o trabalho. As próximas ações poderão ficar pendentes para envio quando o PWA estiver ativo.';
    return;
  }

  if (totalPending > 0) {
    title.textContent = 'Envios pendentes';
    message.textContent = syncErrorMessage
      ? `Falha ao sincronizar: ${syncErrorMessage}`
      : `${totalPending} ${totalPending === 1 ? 'item ainda precisa' : 'itens ainda precisam'} sincronizar com o PecSync.`;
    return;
  }

  title.textContent = 'Sincronização em dia';
  message.textContent = 'Todas as informações deste aparelho estão atualizadas.';
}

/* ========================================================================== */
/* Central de avisos                                                          */
/* ========================================================================== */

function updateNotificationCenter() {
  const list = document.querySelector('[data-notification-list]');
  const count = document.querySelector('[data-notification-count]');

  if (!list || !count) {
    return;
  }

  const items = [];

  if (role === 'infra') {
    const openCalls = callsState.filter((call) => call.status_chamado !== 'fechado').length;
    const urgentCalls = callsState.filter((call) => call.prioridade === 'alta' && call.status_chamado !== 'fechado').length;

    if (urgentCalls > 0) {
      items.push(`${urgentCalls} chamado${urgentCalls === 1 ? '' : 's'} de prioridade alta.`);
    }
    if (openCalls > 0) {
      items.push(`${openCalls} chamado${openCalls === 1 ? '' : 's'} ainda em aberto.`);
    }
  } else {
    const pendingTasks = tasksState.filter((task) => task.status_tarefa !== 'concluida').length;
    const pendingSync = getPendingSyncCount();

    if (pendingTasks > 0) {
      items.push(`${pendingTasks} tarefa${pendingTasks === 1 ? '' : 's'} para concluir hoje.`);
    }
    if (pendingSync > 0) {
      items.push(`${pendingSync} registro${pendingSync === 1 ? '' : 's'} aguardando sincronização.`);
    }
  }

  count.textContent = String(items.length);
  count.hidden = items.length === 0;
  list.innerHTML = items.length
    ? items.map((item) => `<p>${escapeHtml(item)}</p>`).join('')
    : '<p>Tudo certo por enquanto.</p>';
}

function setupTopbarPanels() {
  const networkTrigger = document.querySelector('[data-network-trigger]');
  const networkPanel = document.querySelector('[data-network-panel]');
  const notificationTrigger = document.querySelector('[data-notification-trigger]');
  const notificationPanel = document.querySelector('[data-notification-panel]');

  // Mantem popovers mutuamente exclusivos para evitar sobreposicao em telas pequenas.
  const closePanel = (trigger, panel) => {
    if (!trigger || !panel) return;
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
  };

  const togglePanel = (trigger, panel, otherTrigger, otherPanel) => {
    if (!trigger || !panel) return;
    const willOpen = panel.hidden;
    closePanel(otherTrigger, otherPanel);
    panel.hidden = !willOpen;
    trigger.setAttribute('aria-expanded', String(willOpen));
  };

  networkTrigger?.addEventListener('click', () => {
    togglePanel(networkTrigger, networkPanel, notificationTrigger, notificationPanel);
  });

  notificationTrigger?.addEventListener('click', () => {
    togglePanel(notificationTrigger, notificationPanel, networkTrigger, networkPanel);
  });

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    if (
      target.closest('[data-network-trigger], [data-network-panel], [data-notification-trigger], [data-notification-panel]')
    ) {
      return;
    }
    closePanel(networkTrigger, networkPanel);
    closePanel(notificationTrigger, notificationPanel);
  });
}

/* ========================================================================== */
/* Renderização — tarefas                                                     */
/* ========================================================================== */

function taskItemHtml(task) {
  const done = task.status_tarefa === 'concluida';

  // Os data-pwa-* documentam o contrato que o PWA podera observar sem depender da estrutura visual.
  return `
    <article class="mobile-item mobile-item--task mobile-item--interactive ${done ? 'mobile-item--done' : ''}" data-open-task="${escapeHtml(task.id)}" role="button" tabindex="0" aria-label="Ver detalhes da tarefa ${escapeHtml(task.titulo)}">
      <span class="mobile-item__icon mobile-svg-icon mobile-item__icon--task" aria-hidden="true">${iconSvg('task')}</span>
      <div>
        <h3>${escapeHtml(task.titulo)}</h3>
        <p>${task.descricao ? escapeHtml(task.descricao) : 'Toque para ver os detalhes da tarefa.'}</p>
      </div>
      ${
        done
          ? `<button class="mobile-task-status-button mobile-task-status-button--done" type="button" data-undo-task="${escapeHtml(task.id)}" data-pwa-action="reopen-task" data-pwa-resource="tarefas" data-pwa-endpoint="${ENDPOINTS.tarefas}/${escapeHtml(task.id)}" data-pwa-method="PUT">Reabrir</button>`
          : `<button class="mobile-task-status-button" type="button" data-complete-task="${escapeHtml(task.id)}" data-pwa-action="complete-task" data-pwa-resource="tarefas" data-pwa-endpoint="${ENDPOINTS.tarefas}/${escapeHtml(task.id)}" data-pwa-method="PUT">Marcar feita</button>`
      }
      <small>${escapeHtml(formatDate(task.data_tarefa))} · Prioridade ${escapeHtml(formatLabel(task.prioridade || 'baixa'))}</small>
    </article>
  `;
}

function renderTasks(listName, tasks) {
  const list = document.querySelector(`[data-mobile-list="${listName}"]`);

  if (!list) {
    return;
  }

  if (!tasks.length) {
    list.innerHTML = '<div class="mobile-state">Nenhuma tarefa para exibir.</div>';
    return;
  }

  list.innerHTML = tasks.map(taskItemHtml).join('');
}

// Agrupa as tarefas por urgência: o capataz vê primeiro o que importa agora.
function groupTasks(tasks) {
  const todayKey = localDayKey(new Date());
  const groups = { hoje: [], atrasadas: [], proximas: [], concluidas: [] };

  tasks.forEach((task) => {
    if (task.status_tarefa === 'concluida') {
      groups.concluidas.push(task);
      return;
    }

    const dayKey = toDayKey(task.data_tarefa);

    if (!dayKey || dayKey === todayKey) {
      groups.hoje.push(task);
    } else if (dayKey < todayKey) {
      groups.atrasadas.push(task);
    } else {
      groups.proximas.push(task);
    }
  });

  return groups;
}

function taskGroupHtml(modifier, title, tasks, { limit } = {}) {
  if (!tasks.length) {
    return '';
  }

  const visible = limit ? tasks.slice(0, limit) : tasks;
  const remaining = tasks.length - visible.length;

  return `
    <section class="mobile-task-group mobile-task-group--${modifier}">
      <header class="mobile-task-group__header">
        <h2>${escapeHtml(title)}</h2>
        <span>${tasks.length}</span>
      </header>
      <div class="mobile-list">${visible.map(taskItemHtml).join('')}</div>
      ${remaining > 0 ? `<p class="mobile-task-group__more">+ ${remaining} ${remaining === 1 ? 'tarefa concluída' : 'tarefas concluídas'} anteriores</p>` : ''}
    </section>
  `;
}

function renderTaskGroups(tasks) {
  const container = document.querySelector('[data-mobile-list="tarefas"]');

  if (!container) {
    return;
  }

  if (!tasks.length) {
    container.innerHTML = '<div class="mobile-state">Nenhuma tarefa atribuída ao seu retiro.</div>';
    return;
  }

  const groups = groupTasks(tasks);

  container.innerHTML = [
    taskGroupHtml('hoje', 'Hoje', groups.hoje),
    taskGroupHtml('atrasadas', 'Atrasadas', groups.atrasadas),
    taskGroupHtml('proximas', 'Próximas', groups.proximas),
    taskGroupHtml('concluidas', 'Concluídas', groups.concluidas, { limit: DONE_GROUP_LIMIT }),
  ].join('') || '<div class="mobile-state">Nenhuma tarefa para exibir.</div>';
}

/* ========================================================================== */
/* Renderização — histórico de registros (timeline)                           */
/* ========================================================================== */

function renderRecords(records) {
  const list = document.querySelector('[data-mobile-list="registros"]');
  const count = document.querySelector('[data-record-history-count]');

  if (count) {
    count.textContent = `${records.length} ${records.length === 1 ? 'registro' : 'registros'}`;
  }

  if (!list) {
    return;
  }

  if (!records.length) {
    list.innerHTML = '<div class="mobile-state">Nenhum registro encontrado.</div>';
    return;
  }

  list.innerHTML = records.map((record) => {
    const meta = recordTypeMeta[record.tipo] || recordTypeMeta.nascimento;
    const quantidade = Number(record.quantidade);

    return `
      <button class="mobile-record-card mobile-record-card--${meta.modifier}" type="button" data-open-record="${escapeHtml(record.id)}">
        <span class="mobile-record-card__icon mobile-svg-icon" aria-hidden="true">${iconSvg(meta.icon)}</span>
        <div class="mobile-record-card__content">
          <h3>${escapeHtml(meta.label)}</h3>
          <p>${escapeHtml(quantidade)} ${quantidade === 1 ? 'animal' : 'animais'} registrados${record.observacoes ? ` · ${escapeHtml(record.observacoes)}` : ''}</p>
          <small>${escapeHtml(formatDate(record.data_registro))} · ${record.sincronizado ? 'Sincronizado' : 'Pendente'}</small>
        </div>
        <span class="mobile-record-card__cta">Detalhes</span>
      </button>
    `;
  }).join('');
}

function openTaskDetail(taskId) {
  const sheet = document.querySelector('[data-task-detail]');
  const title = document.querySelector('[data-task-detail-title]');
  const chips = document.querySelector('[data-task-detail-chips]');
  const body = document.querySelector('[data-task-detail-body]');
  const task = tasksState.find((item) => item.id === taskId);

  if (!sheet || !title || !chips || !body || !task) {
    return;
  }

  const done = task.status_tarefa === 'concluida';
  const priority = task.prioridade || 'baixa';

  sheet.hidden = false;
  title.textContent = task.titulo;
  chips.innerHTML = `
    <span class="mobile-chip mobile-chip--${escapeHtml(priority)}">Prioridade ${escapeHtml(formatLabel(priority))}</span>
    <span class="mobile-chip ${done ? 'mobile-chip--done' : ''}">${done ? 'Concluída' : 'Pendente'}</span>
  `;
  body.innerHTML = `
    <div class="mobile-sheet__block">
      <h3>Descrição</h3>
      <p>${task.descricao ? escapeHtml(task.descricao) : 'Sem descrição cadastrada.'}</p>
    </div>
    <div class="mobile-sheet__row">
      <span>Data programada</span>
      <strong>${escapeHtml(formatDate(task.data_tarefa))}</strong>
    </div>
    <div class="mobile-sheet__row">
      <span>Status</span>
      <strong>${escapeHtml(formatLabel(task.status_tarefa))}</strong>
    </div>
    <div class="mobile-sheet__actions">
      ${
        done
          ? `<button class="mobile-secondary-button" type="button" data-undo-task="${escapeHtml(task.id)}" data-pwa-action="reopen-task" data-pwa-resource="tarefas" data-pwa-endpoint="${ENDPOINTS.tarefas}/${escapeHtml(task.id)}" data-pwa-method="PUT">Marcar como pendente</button>`
          : `<button class="mobile-primary-button" type="button" data-complete-task="${escapeHtml(task.id)}" data-pwa-action="complete-task" data-pwa-resource="tarefas" data-pwa-endpoint="${ENDPOINTS.tarefas}/${escapeHtml(task.id)}" data-pwa-method="PUT">Marcar como feita</button>`
      }
    </div>
  `;
}

function recordDetailRow(label, value) {
  if (!value) {
    return '';
  }
  return `
    <div class="mobile-sheet__row">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
    </div>
  `;
}

function recordAttachmentHtml(anexo) {
  const caminho = escapeHtml(anexo.caminho_arquivo);
  const nome = escapeHtml(anexo.nome_original);

  if (anexo.tipo_midia === 'audio') {
    return `<figure class="mobile-sheet__media"><figcaption>Relato em áudio</figcaption><audio controls preload="metadata" src="${caminho}"></audio></figure>`;
  }

  if (anexo.tipo_midia === 'video') {
    return `<figure class="mobile-sheet__media"><figcaption>${nome}</figcaption><video controls preload="metadata" src="${caminho}"></video></figure>`;
  }

  return `<figure class="mobile-sheet__media"><figcaption>${nome}</figcaption><img src="${caminho}" alt="Evidência do registro" loading="lazy"></figure>`;
}

function callAttachmentHtml(anexo) {
  const caminho = escapeHtml(anexo.caminho_arquivo);
  const nome = escapeHtml(anexo.nome_original);

  if (anexo.tipo_midia === 'audio') {
    return `<figure class="mobile-sheet__media"><figcaption>${nome}</figcaption><audio controls preload="metadata" src="${caminho}"></audio></figure>`;
  }

  if (anexo.tipo_midia === 'video') {
    return `<figure class="mobile-sheet__media"><figcaption>${nome}</figcaption><video controls preload="metadata" src="${caminho}"></video></figure>`;
  }

  return `<figure class="mobile-sheet__media"><figcaption>${nome}</figcaption><img src="${caminho}" alt="Anexo do chamado" loading="lazy"></figure>`;
}

async function openRecordDetail(recordId) {
  const sheet = document.querySelector('[data-record-detail]');
  const title = document.querySelector('[data-record-detail-title]');
  const chips = document.querySelector('[data-record-detail-chips]');
  const body = document.querySelector('[data-record-detail-body]');

  if (!sheet || !title || !chips || !body) {
    return;
  }

  sheet.hidden = false;
  title.textContent = 'Carregando...';
  chips.innerHTML = '';
  body.innerHTML = '<div class="mobile-state">Buscando detalhes do registro...</div>';

  try {
    const resposta = await apiFetch(`${ENDPOINTS.registros}/${recordId}/detalhes`);
    const { registro, detalhe, anexos } = resposta.dados || {};
    const meta = recordTypeMeta[registro?.tipo] || recordTypeMeta.nascimento;
    const quantidade = Number(registro?.quantidade);

    title.textContent = meta.label;
    chips.innerHTML = `
      <span class="mobile-chip">${escapeHtml(quantidade)} ${quantidade === 1 ? 'animal' : 'animais'}</span>
      <span class="mobile-chip">${escapeHtml(formatDate(registro?.data_registro))}</span>
      <span class="mobile-chip ${registro?.sincronizado ? '' : 'mobile-chip--media'}">${registro?.sincronizado ? 'Sincronizado' : 'Pendente'}</span>
    `;

    const detailRows = [
      recordDetailRow('Categoria', detalhe?.categoria ? formatLabel(detalhe.categoria) : ''),
      recordDetailRow('Motivo', detalhe?.motivo),
      recordDetailRow('Tipo de movimentação', detalhe?.tipo_transferencia),
      recordDetailRow('Transporte', detalhe?.transporte),
      recordDetailRow('Relato do óbito', detalhe?.observacao),
      recordDetailRow('Observações', registro?.observacoes),
    ].join('');

    const attachments = (anexos || []).map(recordAttachmentHtml).join('');

    body.innerHTML = `
      <div class="mobile-sheet__block">
        <h3>Resumo</h3>
        <p>${escapeHtml(quantidade)} ${quantidade === 1 ? 'animal' : 'animais'} em ${escapeHtml(formatDate(registro?.data_registro))}.</p>
      </div>
      ${
        detailRows
          ? `<div class="mobile-sheet__section"><h3>Detalhes do evento</h3>${detailRows}</div>`
          : '<div class="mobile-state">Sem detalhes adicionais.</div>'
      }
      ${
        attachments
          ? `<div class="mobile-sheet__block"><h3>Evidências e anexos</h3>${attachments}</div>`
          : '<div class="mobile-sheet__block"><h3>Evidências e anexos</h3><p>Nenhum anexo adicional neste registro.</p></div>'
      }
    `;
  } catch (error) {
    title.textContent = 'Registro';
    body.innerHTML = `<div class="mobile-state mobile-state--error">${escapeHtml(getErrorMessage(error, 'Erro ao carregar detalhes.'))}</div>`;
  }
}

function setupRecordDetail() {
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const opener = target.closest('[data-open-record]');
    if (opener) {
      openRecordDetail(opener.dataset.openRecord);
      return;
    }

    if (target.closest('[data-close-record-detail]')) {
      const sheet = document.querySelector('[data-record-detail]');
      if (sheet) sheet.hidden = true;
    }
  });
}

function setupTaskDetail() {
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    if (target.closest('[data-complete-task], [data-undo-task]')) {
      return;
    }

    const opener = target.closest('[data-open-task]');
    if (opener) {
      openTaskDetail(opener.dataset.openTask);
      return;
    }

    if (target.closest('[data-close-task-detail]')) {
      const sheet = document.querySelector('[data-task-detail]');
      if (sheet) sheet.hidden = true;
    }
  });

  document.addEventListener('keydown', (event) => {
    const target = event.target;
    if (!(target instanceof Element) || !target.matches('[data-open-task]')) {
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openTaskDetail(target.dataset.openTask);
    }
  });
}

/* ========================================================================== */
/* Renderização — chamados                                                    */
/* ========================================================================== */

function renderCalls(listName, calls, { compact = false } = {}) {
  const list = document.querySelector(`[data-mobile-list="${listName}"]`);

  if (!list) {
    return;
  }

  if (!calls.length) {
    list.innerHTML = '<div class="mobile-state">Nenhum chamado para exibir.</div>';
    return;
  }

  list.innerHTML = calls.slice(0, compact ? HOME_LIST_LIMIT : calls.length).map((call) => `
    <button class="mobile-item mobile-item--button mobile-item--call" type="button" data-open-call="${escapeHtml(call.id)}">
      <span class="mobile-item__icon mobile-svg-icon mobile-item__icon--call" aria-hidden="true">${iconSvg('call')}</span>
      <div>
        <h3>${escapeHtml(call.titulo)}</h3>
        <p>${escapeHtml(call.retiro_nome || 'Retiro não informado')}</p>
      </div>
      <span class="mobile-chip mobile-chip--${escapeHtml(call.prioridade || 'baixa')}">${escapeHtml(formatLabel(call.prioridade))}</span>
      <small>${escapeHtml(formatLabel(call.status_chamado))} · ${escapeHtml(formatDate(call.criado_em))}</small>
    </button>
  `).join('');
}

function updateCapatazMetrics(tasks, records) {
  setText('[data-capataz-count="tarefas-pendentes"]', String(tasks.filter((task) => task.status_tarefa !== 'concluida').length));
  setText('[data-capataz-count="tarefas-concluidas"]', String(tasks.filter((task) => task.status_tarefa === 'concluida').length));
  setText('[data-capataz-count="registros"]', String(records.length));
}

function updateInfraMetrics(calls) {
  setText('[data-infra-count="abertos"]', String(calls.filter((call) => call.status_chamado !== 'fechado').length));
  setText('[data-infra-count="fechados"]', String(calls.filter((call) => call.status_chamado === 'fechado').length));
}

/* ========================================================================== */
/* Carregamento de dados                                                      */
/* ========================================================================== */

async function loadCapatazData() {
  if (!user) {
    return;
  }

  const retiroId = getRetiroId();
  const taskParams = new URLSearchParams();

  if (retiroId) {
    taskParams.set('retiro_id', retiroId);
  }

  const [tasksResponse, recordsResponse] = await Promise.all([
    apiFetch(`${ENDPOINTS.tarefas}${taskParams.toString() ? `?${taskParams}` : ''}`),
    apiFetch(ENDPOINTS.registros),
  ]);

  tasksState = tasksResponse.dados || [];
  // GET /api/registros nao filtra por retiro; o recorte e feito aqui ate o
  // endpoint ganhar esse parametro (melhoria mapeada para o backend).
  recordsState = (recordsResponse.dados || []).filter((record) => (
    !retiroId || String(record.retiro_id) === String(retiroId)
  ));

  const pendingFirst = [...tasksState].sort((a, b) => {
    const aDone = a.status_tarefa === 'concluida' ? 1 : 0;
    const bDone = b.status_tarefa === 'concluida' ? 1 : 0;
    return aDone - bDone;
  });

  updateCapatazMetrics(tasksState, recordsState);
  renderTasks('tarefas-home', pendingFirst.slice(0, HOME_LIST_LIMIT));
  renderTaskGroups(tasksState);
  renderRecords(recordsState);
  updateSyncStatus();
  updateNotificationCenter();
}

async function loadInfraData(status = 'aberto') {
  if (!user) {
    return;
  }

  const params = new URLSearchParams({
    usuario_id: user.id,
    ordenar: 'prioridade',
  });

  if (status) {
    params.set('status_chamado', status);
  }

  const response = await apiFetch(`${ENDPOINTS.chamados}?${params}`);
  callsState = response.dados || [];

  updateInfraMetrics(callsState);
  renderCalls('chamados-home', callsState, { compact: true });
  renderCalls('chamados', callsState);
  updateNotificationCenter();
}

async function refreshCurrentMobileData() {
  if (role === 'infra') {
    const activeFilter = document.querySelector('.mobile-filter-tabs__button--active')?.dataset.callFilter;
    await loadInfraData(activeFilter || (activePage === 'perfil' ? '' : 'aberto'));
    return;
  }

  await loadCapatazData();
}

/* ========================================================================== */
/* Tarefas — concluir e desfazer com confirmação                              */
/* ========================================================================== */

async function updateTaskStatus(taskId, status) {
  const response = await apiMutation(`${ENDPOINTS.tarefas}/${taskId}`, {
    method: 'PUT',
    body: { status_tarefa: status },
  });

  tasksState = tasksState.map((task) => (
    task.id === taskId ? { ...task, status_tarefa: status } : task
  ));

  const sheet = document.querySelector('[data-task-detail]');
  if (sheet) sheet.hidden = true;

  if (response?.offline === true) {
    const pendingFirst = [...tasksState].sort((a, b) => {
      const aDone = a.status_tarefa === 'concluida' ? 1 : 0;
      const bDone = b.status_tarefa === 'concluida' ? 1 : 0;
      return aDone - bDone;
    });

    updateCapatazMetrics(tasksState, recordsState);
    renderTasks('tarefas-home', pendingFirst.slice(0, HOME_LIST_LIMIT));
    renderTaskGroups(tasksState);
    updateNotificationCenter();
    return;
  }

  await loadCapatazData();
}

function setupTaskActions() {
  document.addEventListener('click', async (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const completeButton = target.closest('[data-complete-task]');
    if (completeButton) {
      const task = tasksState.find((item) => item.id === completeButton.dataset.completeTask);
      const confirmed = await confirmAction({
        title: 'Concluir tarefa',
        text: task ? `Tem certeza que deseja concluir "${task.titulo}"?` : 'Tem certeza que deseja concluir esta tarefa?',
        acceptLabel: 'Concluir',
      });

      if (!confirmed) {
        return;
      }

      completeButton.disabled = true;
      completeButton.textContent = 'Salvando...';

      try {
        await updateTaskStatus(completeButton.dataset.completeTask, 'concluida');
      } catch (error) {
        completeButton.disabled = false;
        completeButton.textContent = 'Marcar feita';
        window.alert(getErrorMessage(error, 'Erro ao concluir tarefa.'));
      }
      return;
    }

    const undoButton = target.closest('[data-undo-task]');
    if (undoButton) {
      const task = tasksState.find((item) => item.id === undoButton.dataset.undoTask);
      const confirmed = await confirmAction({
        title: 'Desfazer conclusão',
        text: task
          ? `Tem certeza que deseja marcar "${task.titulo}" como pendente novamente?`
          : 'Tem certeza que deseja marcar esta tarefa como pendente novamente?',
        acceptLabel: 'Desfazer conclusão',
      });

      if (!confirmed) {
        return;
      }

      undoButton.disabled = true;
      undoButton.textContent = 'Reabrindo...';

      try {
        await updateTaskStatus(undoButton.dataset.undoTask, 'pendente');
      } catch (error) {
        undoButton.disabled = false;
        undoButton.textContent = 'Reabrir';
        window.alert(getErrorMessage(error, 'Erro ao reabrir tarefa.'));
      }
    }
  });
}

/* ========================================================================== */
/* Registro zootécnico — formulário em etapas com mídia                       */
/* ========================================================================== */

// Atribuida em setupRecordTypeChoices; permite resetar o formulario de registro
// (botoes de escolha + fieldsets) a partir de outros fluxos, como o submit.
let applyRecordType = () => {};
function toggleRecordFieldGroups(tipo) {
  // Fieldsets desabilitados ficam fora do FormData e da validacao nativa,
  // permitindo um unico formulario para os tres ramos do contrato oneOf.
  document.querySelectorAll('[data-record-fields]').forEach((group) => {
    const isActive = group.dataset.recordFields === tipo;
    group.hidden = !isActive;
    group.disabled = !isActive;
  });

  // O restante do formulario (quantidade, observacao, salvar) so aparece
  // depois que o capataz escolhe o tipo do evento.
  const rest = document.querySelector('[data-record-rest]');
  if (rest) {
    rest.hidden = !tipo;
    rest.disabled = !tipo;
  }
}

function setupRecordTypeChoices() {
  const select = document.querySelector('[data-record-type-select]');
  const choices = document.querySelectorAll('[data-record-choice]');

  if (!select || choices.length === 0) {
    return;
  }

  applyRecordType = (tipo) => {
    select.value = tipo || '';
    choices.forEach((item) => {
      item.classList.toggle('mobile-choice--active', Boolean(tipo) && item.dataset.recordChoice === tipo);
    });
    toggleRecordFieldGroups(tipo || null);
  };

  choices.forEach((choice) => {
    choice.addEventListener('click', () => applyRecordType(choice.dataset.recordChoice || null));
  });

  // Permite chegar do atalho da home ja com o tipo escolhido (ex.: ?tipo=obito).
  const preset = new URLSearchParams(window.location.search).get('tipo');
  applyRecordType(preset && recordTypeMeta[preset] ? preset : select.value || null);
}

function getActiveRecordType() {
  return document.querySelector('[data-record-type-select]')?.value || '';
}

function getActiveVoiceTarget() {
  const tipo = getActiveRecordType();

  if (tipo === 'obito') {
    return document.querySelector('[data-record-obito-text]');
  }

  return document.querySelector('[data-record-notes]');
}

function setupSpeechTranscription() {
  const button = document.querySelector('[data-speech-transcribe]');
  const label = document.querySelector('[data-speech-transcribe-label]');
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!button) {
    return;
  }

  if (!SpeechRecognition) {
    button.disabled = true;
    if (label) label.textContent = 'Transcrição indisponível';
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'pt-BR';
  recognition.interimResults = true;
  recognition.continuous = false;

  let finalTranscript = '';
  let isListening = false;

  recognition.addEventListener('start', () => {
    isListening = true;
    button.classList.add('mobile-speech__button--active');
    if (label) label.textContent = 'Ouvindo...';
  });

  recognition.addEventListener('result', (event) => {
    const target = getActiveVoiceTarget();
    if (!target) {
      return;
    }

    let interimTranscript = '';

    for (let index = event.resultIndex; index < event.results.length; index += 1) {
      const transcript = event.results[index][0]?.transcript || '';
      if (event.results[index].isFinal) {
        finalTranscript += `${transcript} `;
      } else {
        interimTranscript += transcript;
      }
    }

    target.value = `${finalTranscript}${interimTranscript}`.trim();
    if (target.matches('[data-record-obito-text]')) {
      target.required = false;
    }
  });

  recognition.addEventListener('end', () => {
    isListening = false;
    button.classList.remove('mobile-speech__button--active');
    if (label) label.textContent = 'Falar para transcrever';
  });

  recognition.addEventListener('error', () => {
    isListening = false;
    button.classList.remove('mobile-speech__button--active');
    if (label) label.textContent = 'Tentar transcrever de novo';
  });

  button.addEventListener('click', () => {
    if (isListening) {
      recognition.stop();
      return;
    }

    const target = getActiveVoiceTarget();
    finalTranscript = target?.value ? `${target.value.trim()} ` : '';
    recognition.start();
  });
}

function pickAnexoFields(anexo) {
  return {
    tipo_midia: anexo.tipo_midia,
    caminho_arquivo: anexo.caminho_arquivo,
    nome_original: anexo.nome_original,
  };
}

function getNamedFieldsAsObject(root) {
  return [...root.querySelectorAll('[name]')].reduce((data, field) => {
    if (field.disabled || !field.name) {
      return data;
    }

    if ((field.type === 'checkbox' || field.type === 'radio') && !field.checked) {
      return data;
    }

    data[field.name] = field.value;
    return data;
  }, {});
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(`Não foi possível ler o arquivo "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

async function buildOfflineAnexo(file) {
  return {
    tipo_midia: inferTipoMidia(file.type),
    caminho_arquivo: await fileToDataUrl(file),
    nome_original: file.name,
  };
}

async function buildAnexoPayload(file) {
  if (!isOnline) {
    return buildOfflineAnexo(file);
  }

  try {
    return pickAnexoFields(await uploadAnexo(file));
  } catch (error) {
    if (!isNetworkError(error)) {
      throw error;
    }

    return buildOfflineAnexo(file);
  }
}

async function buildRecordPayload(form) {
  const retiroId = getRetiroId();
  const tipo = getActiveRecordType();
  const activeGroup = form.querySelector(`[data-record-fields="${tipo}"]`);
  const commonData = getFormDataAsObject(form);
  const typeData = activeGroup ? getNamedFieldsAsObject(activeGroup) : {};

  if (!retiroId || !user) {
    throw new Error('Usuário sem retiro vinculado.');
  }

  if (!recordTypeMeta[tipo]) {
    throw new Error('Escolha o tipo de registro antes de salvar.');
  }

  const payload = {
    client_uuid: createClientUuid(),
    client_created_at: new Date().toISOString(),
    tipo,
    retiro_id: retiroId,
    capataz_id: user.id,
    quantidade: Number(commonData.quantidade),
    observacoes: typeof commonData.observacoes === 'string' && commonData.observacoes.trim() ? commonData.observacoes : undefined,
    // Envio direto via API com sinal: o registro ja nasce sincronizado.
    // O fluxo offline do PWA criara registros com sincronizado: false.
    sincronizado: true,
  };

  if (tipo === 'nascimento') {
    return { ...payload, categoria: typeData.categoria };
  }

  if (tipo === 'obito') {
    const evidenceFile = form.querySelector('[data-record-attachment]')?.files?.[0];
    if (!evidenceFile) {
      throw new Error('Anexe uma foto ou vídeo do ocorrido para registrar o óbito.');
    }

    const observacaoTexto = typeof typeData.observacao === 'string' ? typeData.observacao.trim() : '';

    if (!observacaoTexto) {
      throw new Error('Conte o que aconteceu por texto ou use a transcrição de fala.');
    }

    const anexo = await buildAnexoPayload(evidenceFile);

    return {
      ...payload,
      categoria: typeData.categoria,
      motivo: typeData.motivo,
      observacao: observacaoTexto,
      anexo,
    };
  }

  return {
    ...payload,
    tipo_transferencia: typeData.tipo_transferencia,
    // O retiro de origem e sempre o retiro do capataz logado; o destino sera
    // habilitado quando existir endpoint de listagem de retiros.
    retiro_origem_id: retiroId,
    categoria: typeData.categoria,
    transporte: typeData.transporte,
  };
}

// Registro ainda nao confirmado pelo backend: usado para o capataz ver na
// hora o que acabou de registrar, mesmo offline. `sincronizado` reflete o
// estado real (so passa a true depois do POST/sync ter sucesso).
function buildOptimisticRecord(payload) {
  return {
    id: payload.client_uuid,
    client_uuid: payload.client_uuid,
    tipo: payload.tipo,
    retiro_id: payload.retiro_id,
    quantidade: payload.quantidade,
    observacoes: payload.observacoes,
    data_registro: payload.client_created_at,
    sincronizado: false,
  };
}

function setupRecordForm() {
  const form = document.querySelector('[data-record-form]');

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    setMessage('[data-record-message]', 'Enviando registro...');

    try {
      const payload = await buildRecordPayload(form);
      const response = await apiMutation(ENDPOINTS.registros, {
        method: 'POST',
        body: payload,
      });
      form.reset();
      applyRecordType(null);
      setMessage(
        '[data-record-message]',
        response?.offline === true
          ? response.mensagem || 'Registro guardado para envio quando houver sinal.'
          : 'Registro salvo com sucesso.',
        'success',
      );
      if (response?.offline === true) {
        recordsState = [buildOptimisticRecord(payload), ...recordsState];
        updateCapatazMetrics(tasksState, recordsState);
        renderRecords(recordsState);
      } else {
        await loadCapatazData();
      }
      updateNotificationCenter();
    } catch (error) {
      setMessage('[data-record-message]', getErrorMessage(error, 'Erro ao salvar registro.'), 'error');
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}

/* ========================================================================== */
/* Chamados                                                                   */
/* ========================================================================== */

function setupOpenCallForm() {
  const form = document.querySelector('[data-open-call-form]');

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = getFormDataAsObject(form);
    const retiroId = getRetiroId();

    if (!user || !retiroId) {
      setMessage('[data-open-call-message]', 'Usuário sem retiro vinculado.', 'error');
      return;
    }

    setMessage('[data-open-call-message]', 'Abrindo chamado...');

    try {
      const response = await apiMutation(ENDPOINTS.chamados, {
        method: 'POST',
        body: {
          aberto_por_id: user.id,
          client_uuid: createClientUuid(),
          client_created_at: new Date().toISOString(),
          retiro_id: retiroId,
          titulo: data.titulo,
          descricao: data.descricao,
          prioridade: 'media',
        },
      });

      // Anexo opcional: o upload acontece depois da criacao para reaproveitar
      // o id do chamado em POST /api/chamados/anexos.
      const chamadoId = response?.dados?.id;
      const attachmentFile = form.querySelector('[data-call-attachment]')?.files?.[0];

      if (chamadoId && attachmentFile) {
        setMessage('[data-open-call-message]', 'Chamado aberto. Enviando anexo...');
        try {
          const anexo = pickAnexoFields(await uploadAnexo(attachmentFile));
          await apiMutation(`${ENDPOINTS.chamados}/anexos`, {
            method: 'POST',
            body: { chamado_id: chamadoId, ...anexo },
          });
        } catch (anexoError) {
          form.reset();
          setMessage(
            '[data-open-call-message]',
            `Chamado aberto, mas o anexo falhou: ${getErrorMessage(anexoError, 'erro no envio.')}`,
            'error',
          );
          updateNotificationCenter();
          return;
        }
      }

      form.reset();
      setMessage(
        '[data-open-call-message]',
        response?.offline === true
          ? response.mensagem || 'Chamado guardado para envio quando houver sinal.'
          : 'Chamado aberto com sucesso.',
        'success',
      );
      updateNotificationCenter();
    } catch (error) {
      setMessage('[data-open-call-message]', getErrorMessage(error, 'Erro ao abrir chamado.'), 'error');
    }
  });
}

function setupCallFilters() {
  document.querySelectorAll('[data-call-filter]').forEach((button) => {
    button.addEventListener('click', async () => {
      document.querySelectorAll('[data-call-filter]').forEach((item) => {
        item.classList.toggle('mobile-filter-tabs__button--active', item === button);
      });
      try {
        await loadInfraData(button.dataset.callFilter || 'aberto');
      } catch (error) {
        setListState('chamados', getErrorMessage(error, 'Erro ao carregar chamados.'), 'error');
      }
    });
  });
}

async function openCallDetail(call) {
  selectedCall = call;
  const detail = document.querySelector('[data-call-detail]');

  if (!detail) {
    return;
  }

  detail.hidden = false;
  setText('[data-call-title]', call.titulo);
  setText('[data-call-description]', call.descricao);
  setText('[data-call-retreat]', call.retiro_nome || 'Retiro não informado');
  setText('[data-call-requester]', call.solicitante_nome || 'Solicitante não informado');
  setText('[data-call-created-at]', formatDateTime(call.criado_em));

  const priorityChip = detail.querySelector('[data-call-priority]');
  if (priorityChip) {
    priorityChip.className = `mobile-chip mobile-chip--${call.prioridade || 'baixa'}`;
    priorityChip.textContent = `Prioridade ${formatLabel(call.prioridade || 'baixa')}`;
  }

  const statusChip = detail.querySelector('[data-call-status]');
  if (statusChip) {
    statusChip.className = 'mobile-chip';
    statusChip.textContent = formatLabel(call.status_chamado);
  }

  const statusSelect = detail.querySelector('[name="status_chamado"]');
  const prioritySelect = detail.querySelector('[name="prioridade"]');
  if (statusSelect) statusSelect.value = call.status_chamado === 'fechado' ? 'fechado' : 'em_andamento';
  if (prioritySelect) prioritySelect.value = call.prioridade || 'media';
  setMessage('[data-call-message]', '');

  const attachments = detail.querySelector('[data-call-attachments]');
  if (attachments) {
    const anexos = call.anexos || [];
    attachments.innerHTML = anexos.length
      ? anexos.map(callAttachmentHtml).join('')
      : '<p>Nenhum anexo enviado neste chamado.</p>';
  }

  try {
    const response = await apiFetch(`${ENDPOINTS.chamados}/${call.id}?usuario_id=${encodeURIComponent(user.id)}`);
    const freshCall = response.dados;
    selectedCall = freshCall;

    setText('[data-call-title]', freshCall.titulo);
    setText('[data-call-description]', freshCall.descricao);
    setText('[data-call-retreat]', freshCall.retiro_nome || 'Retiro não informado');
    setText('[data-call-requester]', freshCall.solicitante_nome || 'Solicitante não informado');
    setText('[data-call-created-at]', formatDateTime(freshCall.criado_em));

    if (priorityChip) {
      priorityChip.className = `mobile-chip mobile-chip--${freshCall.prioridade || 'baixa'}`;
      priorityChip.textContent = `Prioridade ${formatLabel(freshCall.prioridade || 'baixa')}`;
    }

    if (statusChip) {
      statusChip.className = 'mobile-chip';
      statusChip.textContent = formatLabel(freshCall.status_chamado);
    }

    if (statusSelect) statusSelect.value = freshCall.status_chamado === 'fechado' ? 'fechado' : 'em_andamento';
    if (prioritySelect) prioritySelect.value = freshCall.prioridade || 'media';

    if (attachments) {
      const anexos = freshCall.anexos || [];
      attachments.innerHTML = anexos.length
        ? anexos.map(callAttachmentHtml).join('')
        : '<p>Nenhum anexo enviado neste chamado.</p>';
    }
  } catch (error) {
    if (attachments) {
      attachments.innerHTML += `<p class="mobile-form-message mobile-form-message--error">${escapeHtml(getErrorMessage(error, 'Não foi possível atualizar os anexos.'))}</p>`;
    }
  }
}

async function submitCallUpdate(form) {
  if (!selectedCall || !user) {
    return;
  }

  const data = getFormDataAsObject(form);
  const updates = [];

  // Os contratos PATCH sao independentes (prioridade e status); enviamos
  // somente o que de fato mudou para reduzir escrita e risco de conflito.
  if (data.prioridade !== selectedCall.prioridade) {
    updates.push(apiMutation(`${ENDPOINTS.chamados}/${selectedCall.id}/prioridade`, {
      method: 'PATCH',
      body: { usuario_id: user.id, prioridade: data.prioridade },
    }));
  }

  if (data.status_chamado !== selectedCall.status_chamado) {
    updates.push(apiMutation(`${ENDPOINTS.chamados}/${selectedCall.id}/status`, {
      method: 'PATCH',
      body: { usuario_id: user.id, status_chamado: data.status_chamado },
    }));
  }

  if (updates.length === 0) {
    setMessage('[data-call-message]', 'Nada para atualizar: o chamado já está assim.');
    return;
  }

  setMessage('[data-call-message]', 'Atualizando chamado...');
  const responses = await Promise.all(updates);
  const savedOffline = responses.some((response) => response?.offline === true);
  setMessage(
    '[data-call-message]',
    savedOffline
      ? 'Atualização guardada. Será enviada quando a conexão voltar.'
      : 'Chamado atualizado.',
    'success',
  );

  if (savedOffline) {
    updateNotificationCenter();
    return;
  }

  const activeFilter = document.querySelector('.mobile-filter-tabs__button--active')?.dataset.callFilter || 'aberto';
  await loadInfraData(activeFilter);
}

function setupCallDetail() {
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const button = target.closest('[data-open-call]');
    if (button) {
      const call = callsState.find((item) => item.id === button.dataset.openCall);
      if (call) {
        openCallDetail(call);
      }
      return;
    }

    if (target.closest('[data-close-call-detail]')) {
      const detail = document.querySelector('[data-call-detail]');
      if (detail) {
        detail.hidden = true;
      }
    }
  });

  document.querySelector('[data-call-update-form]')?.addEventListener('submit', async (event) => {
    event.preventDefault();

    try {
      await submitCallUpdate(event.currentTarget);
    } catch (error) {
      setMessage('[data-call-message]', getErrorMessage(error, 'Erro ao atualizar chamado.'), 'error');
    }
  });
}

/* ========================================================================== */
/* Inicialização                                                              */
/* ========================================================================== */

document.querySelectorAll('[data-logout]').forEach((button) => {
  button.addEventListener('click', logout);
});

window.addEventListener('online', () => {
  setOnlineState(true);
  syncOnlineState().catch(() => {});
});
window.addEventListener('offline', () => {
  syncOnlineState().catch(() => {});
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    syncOnlineState().catch(() => {});
  }
});
window.setInterval(() => {
  syncOnlineState().catch(() => {});
}, 20000);
window.addEventListener('pecsync:sync-complete', async () => {
  syncErrorMessage = null;
  setPendingSyncCount(0);
  await syncOnlineState().catch(() => {
    setOnlineState(false);
  });
  updateSyncStatus();
  updateNotificationCenter();
  if (isOnline) {
    refreshCurrentMobileData().catch((error) => {
      console.warn('[PWA] Não foi possível recarregar dados após sincronizar:', error);
    });
  }
});
window.addEventListener('pecsync:connection-status', (event) => {
  if (!event.detail?.online) {
    setOnlineState(false);
    return;
  }

  setOnlineState(true);
});
window.addEventListener('pecsync:sync-error', (event) => {
  syncErrorMessage = event.detail?.message || 'Não foi possível sincronizar agora.';
  updateSyncStatus(isOnline ? 'online' : 'offline');
});
window.addEventListener('pecsync:queue-status', (event) => {
  const previous = getPendingSyncCount();
  const pendentes = Number(event.detail?.pendentes ?? 0);
  const next = Number.isFinite(pendentes) ? pendentes : 0;

  setPendingSyncCount(next);
  if (next === 0) {
    syncErrorMessage = null;
  }
  updateSyncStatus();
  updateNotificationCenter();

  if (previous > 0 && next === 0 && isOnline) {
    refreshCurrentMobileData().catch((error) => {
      console.warn('[PWA] Não foi possível recarregar dados após esvaziar fila:', error);
    });
  }
});

updateUserHeader();
updateProfileDetails();
updateNetworkStatus();
syncOnlineState().catch(() => {});
updateNotificationCenter();
setupTopbarPanels();
setupProfilePhoto();
setupTaskActions();
setupTaskDetail();
setupCallFilters();
setupRecordTypeChoices();
setupSpeechTranscription();
setupRecordForm();
setupRecordDetail();
setupOpenCallForm();
setupCallDetail();

if (role === 'infra') {
  loadInfraData(activePage === 'perfil' ? '' : 'aberto').catch((error) => {
    const message = getErrorMessage(error, 'Erro ao carregar chamados.');
    setListState('chamados-home', message, 'error');
    setListState('chamados', message, 'error');
  });
} else {
  loadCapatazData().catch((error) => {
    setListState('tarefas-home', getErrorMessage(error, 'Erro ao carregar tarefas.'), 'error');
    setListState('tarefas', getErrorMessage(error, 'Erro ao carregar tarefas.'), 'error');
    setListState('registros', getErrorMessage(error, 'Erro ao carregar registros.'), 'error');
  });
}
