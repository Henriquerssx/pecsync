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
import { getAccessToken, logout, requireAuth } from './session.js';
import { inferTipoMidia, uploadAnexo } from './mobile-media.js';

/* ========================================================================== */
/* Constantes e estado                                                        */
/* ========================================================================== */

const ENDPOINTS = {
  tarefas: '/api/tarefas',
  registros: '/api/registros',
  chamados: '/api/chamados',
  retiros: '/api/retiros',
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
let callsSummaryState = [];
let recordsState = [];
let retreatsState = [];
let selectedCall = null;
let pendingRecordClientUuids = new Set();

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
  if (resource === 'registros') {
    payload.sincronizado = false;
  }

  const db = await openOfflineQueue();
  const accessToken = getAccessToken();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(OFFLINE_STORE, 'readwrite');
    tx.objectStore(OFFLINE_STORE).put({
      client_uuid: payload.client_uuid,
      resource,
      method: options.method || 'POST',
      url: path,
      body: payload,
      authorization: accessToken ? `Bearer ${accessToken}` : null,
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

async function listOfflineQueueItems() {
  try {
    const db = await openOfflineQueue();
    const items = await new Promise((resolve, reject) => {
      const tx = db.transaction(OFFLINE_STORE, 'readonly');
      const request = tx.objectStore(OFFLINE_STORE).getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
    db.close();
    return items;
  } catch {
    return [];
  }
}

async function getPendingOfflineRecords() {
  const items = await listOfflineQueueItems();
  return items
    .map((item) => item.body || item)
    .filter((payload) => payload?.tipo && payload?.client_uuid)
    .map((payload) => buildOptimisticRecord({ ...payload, sincronizado: false }));
}

function mergePendingRecords(records, pendingRecords) {
  pendingRecordClientUuids = new Set(pendingRecords.map((record) => record.client_uuid || record.id).filter(Boolean));

  const merged = new Map();
  [...pendingRecords, ...records].forEach((record) => {
    const key = record.client_uuid || record.id;
    if (!key || merged.has(key)) {
      return;
    }
    merged.set(key, pendingRecordClientUuids.has(key) ? { ...record, sincronizado: false } : record);
  });

  return [...merged.values()];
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

  if (value === 'concluido') {
    return 'Concluído';
  }

  return String(value)
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function normalizeSearchText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function normalizeCallStatusForApi(status) {
  if (status === 'resolvido' || status === 'concluido' || status === 'concluído' || status === 'fechado') {
    return 'concluido';
  }

  return status === 'aberto' ? 'aberto' : 'em_andamento';
}

function isCallConcluded(call) {
  return normalizeCallStatusForApi(call?.status_chamado) === 'concluido';
}

function getInitialCallFilter() {
  const status = new URLSearchParams(window.location.search).get('status');
  return ['aberto', 'em_andamento', 'concluido'].includes(status) ? status : 'aberto';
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

function showMobileToast(message, type = 'success') {
  document.querySelector('[data-mobile-toast]')?.remove();

  const toast = document.createElement('div');
  toast.className = `mobile-toast mobile-toast--${type}`;
  toast.dataset.mobileToast = '';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.textContent = message;

  document.body.appendChild(toast);

  window.setTimeout(() => {
    toast.classList.add('mobile-toast--leaving');
    window.setTimeout(() => toast.remove(), 220);
  }, 3200);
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
        <path d="M12 3v16M8 7h8M5 19h14"/>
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
  obito: { icon: 'loss', modifier: 'obito', label: 'Morte' },
  transferencia: { icon: 'move', modifier: 'transferencia', label: 'Transferência' },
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
let connectivityPollId = null;
let syncErrorMessage = null;

// navigator.onLine só indica se existe uma interface de rede ativa, não se o
// servidor é alcançável (ex.: wifi conectado sem internet). Por isso, quando
// o navegador diz "online", confirmamos com uma sondagem real ao backend.
async function probeServerReachable() {
  try {
    const response = await fetch(`/api/health?__pwa_probe=${Date.now()}`, {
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
    scheduleConnectivityPolling();
    return;
  }

  isOnline = online;
  updateNetworkStatus();
  scheduleConnectivityPolling();
}

function scheduleConnectivityPolling() {
  if (connectivityPollId) {
    window.clearTimeout(connectivityPollId);
  }

  const delay = isOnline ? 20000 : 3000;
  connectivityPollId = window.setTimeout(() => {
    syncOnlineState().catch(() => {
      setOnlineState(false);
    });
  }, delay);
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
    const shouldHideAction = offline || totalPending === 0;
    actionButton.hidden = shouldHideAction;
    actionButton.toggleAttribute('hidden', shouldHideAction);
    actionButton.style.display = shouldHideAction ? 'none' : '';
    actionButton.setAttribute('aria-hidden', String(shouldHideAction));
    actionButton.disabled = offline;
  }

  function getFriendlySyncErrorMessage(errorMessage) {
    const normalized = String(errorMessage || '').toLowerCase();

    if (
      normalized.includes('request body is too large') ||
      normalized.includes('payload too large') ||
      normalized.includes('too large')
    ) {
      return 'Muitos dados para salvar no banco de dados. Tente enviar em partes.';
    }

    return errorMessage || 'Nao foi possivel sincronizar agora.';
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
      ? getFriendlySyncErrorMessage(syncErrorMessage)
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
    const source = callsSummaryState.length ? callsSummaryState : callsState;
    const openOnlyCalls = source.filter((call) => call.status_chamado === 'aberto');
    const openCalls = openOnlyCalls.length;
    const urgentCalls = openOnlyCalls.filter((call) => call.prioridade === 'alta').length;

    if (urgentCalls > 0) {
      items.push({
        text: `${urgentCalls} chamado${urgentCalls === 1 ? '' : 's'} de prioridade alta.`,
        href: '/app/mobile/infra/chamados?status=aberto',
      });
    }
    if (openCalls > 0) {
      items.push({
        text: `${openCalls} chamado${openCalls === 1 ? '' : 's'} ainda em aberto.`,
        href: '/app/mobile/infra/chamados?status=aberto',
      });
    }
  } else {
    const pendingTasks = tasksState.filter((task) => task.status_tarefa !== 'concluida').length;
    const pendingSync = getPendingSyncCount();

    if (pendingTasks > 0) {
      items.push({ text: `${pendingTasks} tarefa${pendingTasks === 1 ? '' : 's'} para concluir hoje.` });
    }
    if (pendingSync > 0) {
      items.push({ text: `${pendingSync} registro${pendingSync === 1 ? '' : 's'} aguardando sincronização.` });
    }
  }

  count.textContent = String(items.length);
  count.hidden = items.length === 0;
  list.innerHTML = items.length
    ? items.map((item) => (
      item.href
        ? `<a class="mobile-notification-link" href="${escapeHtml(item.href)}">${escapeHtml(item.text)}</a>`
        : `<p>${escapeHtml(item.text)}</p>`
    )).join('')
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
      <div class="mobile-item__foot">
        <small>${escapeHtml(formatDate(task.data_tarefa))} · Prioridade ${escapeHtml(formatLabel(task.prioridade || 'baixa'))}</small>
        ${
          done
            ? `<button class="mobile-task-status-button mobile-task-status-button--done" type="button" data-undo-task="${escapeHtml(task.id)}" data-pwa-action="reopen-task" data-pwa-resource="tarefas" data-pwa-endpoint="${ENDPOINTS.tarefas}/${escapeHtml(task.id)}" data-pwa-method="PUT">Reabrir</button>`
            : `<button class="mobile-task-status-button" type="button" data-complete-task="${escapeHtml(task.id)}" data-pwa-action="complete-task" data-pwa-resource="tarefas" data-pwa-endpoint="${ENDPOINTS.tarefas}/${escapeHtml(task.id)}" data-pwa-method="PUT">Marcar feita</button>`
        }
      </div>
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

function recordCardHtml(record) {
  const meta = recordTypeMeta[record.tipo] || recordTypeMeta.nascimento;
  const quantidade = Number(record.quantidade);
  const recordKey = record.client_uuid || record.id;
  const isSynced = record.sincronizado !== false && !pendingRecordClientUuids.has(recordKey);
  return `
    <button class="mobile-record-card mobile-record-card--${meta.modifier}" type="button" data-open-record="${escapeHtml(record.id)}">
      <span class="mobile-record-card__icon mobile-svg-icon" aria-hidden="true">${iconSvg(meta.icon)}</span>
      <div class="mobile-record-card__content">
        <h3>${escapeHtml(meta.label)}</h3>
        <p>${escapeHtml(quantidade)} ${quantidade === 1 ? 'animal' : 'animais'} registrados${record.observacoes ? ` · ${escapeHtml(record.observacoes)}` : ''}</p>
        <small>${escapeHtml(formatDate(record.data_registro))} · ${isSynced ? 'Sincronizado' : 'Pendente'}</small>
      </div>
      <span class="mobile-record-card__cta">Detalhes</span>
    </button>
  `;
}

function renderRecordsByType(tipo) {
  const list = document.querySelector(`[data-record-list="${tipo}"]`);
  if (!list) return;

  const filtered = recordsState.filter((r) => r.tipo === tipo);
  if (!filtered.length) {
    list.innerHTML = '<div class="mobile-state">Nenhum registro deste tipo.</div>';
    return;
  }
  list.innerHTML = filtered.map(recordCardHtml).join('');
}

function renderRecords(records) {
  const count = document.querySelector('[data-record-history-count]');
  if (count) {
    count.textContent = `${records.length} ${records.length === 1 ? 'registro' : 'registros'}`;
  }

  const types = ['nascimento', 'obito', 'transferencia'];
  types.forEach((tipo) => {
    const typeCount = records.filter((r) => r.tipo === tipo).length;
    const countEl = document.querySelector(`[data-accordion-count="${tipo}"]`);
    if (countEl) {
      countEl.textContent = `${typeCount} ${typeCount === 1 ? 'registro' : 'registros'}`;
    }
  });

  const openPanel = document.querySelector('[data-accordion-panel]:not([hidden])');
  if (openPanel) {
    renderRecordsByType(openPanel.dataset.accordionPanel);
  }
}

function setupRecordAccordion() {
  const accordion = document.querySelector('[data-record-accordion]');
  if (!accordion) return;

  accordion.addEventListener('click', (event) => {
    const tab = event.target.closest('[data-accordion-tab]');
    if (!tab) return;

    const tipo = tab.dataset.accordionTab;
    const panel = document.querySelector(`[data-accordion-panel="${tipo}"]`);
    const isOpen = panel && !panel.hidden;

    accordion.querySelectorAll('[data-accordion-panel]').forEach((p) => { p.hidden = true; });
    accordion.querySelectorAll('[data-accordion-tab]').forEach((t) => { t.setAttribute('aria-expanded', 'false'); });

    if (!isOpen && panel) {
      panel.hidden = false;
      tab.setAttribute('aria-expanded', 'true');
      renderRecordsByType(tipo);
    }
  });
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

function buildLocalRecordDetail(payload) {
  const registro = {
    id: payload.client_uuid,
    client_uuid: payload.client_uuid,
    tipo: payload.tipo,
    quantidade: payload.quantidade,
    observacoes: payload.observacoes,
    data_registro: payload.client_created_at || payload.data_registro || new Date().toISOString(),
    sincronizado: false,
  };

  const detalhe = payload.tipo === 'transferencia'
    ? {
      categoria: payload.categoria,
      tipo_transferencia: payload.tipo_transferencia,
      transporte: payload.transporte,
    }
    : {
      categoria: payload.categoria,
      motivo: payload.motivo,
      observacao: payload.observacao,
    };

  const anexos = [payload.anexo, payload.anexo_audio].filter(Boolean);
  return { registro, detalhe, anexos };
}

async function getPendingRecordDetail(recordId) {
  const items = await listOfflineQueueItems();
  const payload = items
    .map((queueItem) => queueItem.body || queueItem)
    .find((candidate) => (
      candidate?.tipo &&
      String(candidate.client_uuid || candidate.id) === String(recordId)
    ));

  return payload ? buildLocalRecordDetail(payload) : null;
}

function renderPendingRecordDetail(detail, title, chips, body) {
  const { registro, detalhe, anexos } = detail;
  const meta = recordTypeMeta[registro?.tipo] || recordTypeMeta.nascimento;
  const quantidade = Number(registro?.quantidade);

  title.textContent = meta.label;
  chips.innerHTML = `
    <span class="mobile-chip">${escapeHtml(quantidade)} ${quantidade === 1 ? 'animal' : 'animais'}</span>
    <span class="mobile-chip">${escapeHtml(formatDate(registro?.data_registro))}</span>
    <span class="mobile-chip mobile-chip--media">Pendente</span>
  `;

  const detailRows = [
    recordDetailRow('Categoria', detalhe?.categoria ? formatLabel(detalhe.categoria) : ''),
    recordDetailRow('Motivo', detalhe?.motivo),
    recordDetailRow('Tipo de transferência', detalhe?.tipo_transferencia),
    recordDetailRow('Transporte', detalhe?.transporte),
    recordDetailRow('Observação da morte', detalhe?.observacao),
    registro?.tipo === 'obito' ? '' : recordDetailRow('Observações', registro?.observacoes),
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
    const pendingDetail = await getPendingRecordDetail(recordId);
    if (pendingDetail) {
      renderPendingRecordDetail(pendingDetail, title, chips, body);
      return;
    }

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
      recordDetailRow('Tipo de transferência', detalhe?.tipo_transferencia),
      recordDetailRow('Transporte', detalhe?.transporte),
      recordDetailRow('Observação da morte', detalhe?.observacao),
      registro?.tipo === 'obito' ? '' : recordDetailRow('Observações', registro?.observacoes),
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
    const localRecord = recordsState.find((record) => (
      String(record.id) === String(recordId) ||
      String(record.client_uuid) === String(recordId)
    ));

    if (localRecord) {
      renderPendingRecordDetail(buildLocalRecordDetail({
        ...localRecord,
        client_uuid: localRecord.client_uuid || localRecord.id,
      }), title, chips, body);
      return;
    }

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

  list.innerHTML = calls.slice(0, compact ? HOME_LIST_LIMIT : calls.length).map((call) => {
    const isDone = isCallConcluded(call);
    return `
    <button class="mobile-item mobile-item--button mobile-item--call${isDone ? ' mobile-item--call-done mobile-item--done' : ''}" type="button" data-open-call="${escapeHtml(call.id)}">
      <span class="mobile-item__icon mobile-svg-icon mobile-item__icon--call" aria-hidden="true">${iconSvg('call')}</span>
      <div>
        <h3>${escapeHtml(call.titulo)}</h3>
        <p>${escapeHtml(call.retiro_nome || 'Retiro não informado')}</p>
      </div>
      <span class="mobile-chip mobile-chip--${escapeHtml(call.prioridade || 'baixa')}">${escapeHtml(formatLabel(call.prioridade))}</span>
      <small>${escapeHtml(formatLabel(call.status_chamado))} · ${escapeHtml(formatDate(call.criado_em))}</small>
    </button>`;
  }).join('');
}

function filterCallsBySearch(calls) {
  const searchTerm = normalizeSearchText(document.querySelector('[data-call-search]')?.value);

  if (!searchTerm) {
    return calls;
  }

  return calls.filter((call) => {
    const searchableText = [
      call.titulo,
      call.retiro_nome,
      call.solicitante_nome,
      call.prioridade,
      call.status_chamado,
      formatLabel(call.prioridade),
      formatLabel(call.status_chamado),
    ].map(normalizeSearchText).join(' ');

    return searchableText.includes(searchTerm);
  });
}

function renderFilteredCalls() {
  renderCalls('chamados', filterCallsBySearch(callsState));
}

function updateCapatazMetrics(tasks, records) {
  setText('[data-capataz-count="tarefas-pendentes"]', String(tasks.filter((task) => task.status_tarefa !== 'concluida').length));
  setText('[data-capataz-count="tarefas-concluidas"]', String(tasks.filter((task) => task.status_tarefa === 'concluida').length));
  setText('[data-capataz-count="registros"]', String(records.length));
}

function updateInfraMetrics(calls) {
  setText('[data-infra-count="abertos"]', String(calls.filter((call) => !isCallConcluded(call)).length));
  setText('[data-infra-count="fechados"]', String(calls.filter((call) => isCallConcluded(call)).length));
}

function getCallStatusSummary(call) {
  const status = normalizeCallStatusForApi(call?.status_chamado);

  if (status === 'concluido') {
    return 'Chamado concluído. Você pode reabrir se ainda houver pendência.';
  }

  if (status === 'em_andamento') {
    return 'Atendimento em andamento. Conclua quando o serviço estiver finalizado.';
  }

  return 'Chamado aberto aguardando atendimento.';
}

function updateCallFormState(detail, call) {
  const statusSelect = detail.querySelector('[name="status_chamado"]');
  const prioritySelect = detail.querySelector('[name="prioridade"]');
  const priorityField = detail.querySelector('[data-call-priority-field]');
  const hint = detail.querySelector('[data-call-update-hint]');
  const selectedStatus = normalizeCallStatusForApi(statusSelect?.value || call?.status_chamado);
  const selectedIsConcluded = selectedStatus === 'concluido';
  const callIsConcluded = isCallConcluded(call);

  if (priorityField) {
    priorityField.hidden = selectedIsConcluded && !callIsConcluded;
  }

  if (prioritySelect) {
    prioritySelect.disabled = selectedIsConcluded && !callIsConcluded;
  }

  if (hint) {
    hint.textContent = callIsConcluded
      ? 'Este chamado está concluído. Para corrigir, volte para em aberto ou em andamento.'
      : selectedIsConcluded
        ? 'Ao concluir, a prioridade deixa de ser necessária.'
        : 'Use em aberto para fila inicial ou em andamento quando o atendimento já começou.';
  }
}

/* ========================================================================== */
/* Carregamento de dados                                                      */
/* ========================================================================== */

async function loadRetreatsData() {
  if (role !== 'capataz') {
    return;
  }

  try {
    const response = await apiFetch(ENDPOINTS.retiros);
    retreatsState = response.dados || [];
  } catch {
    retreatsState = [];
  }

  toggleTransferRetreatFields();
}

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
  const serverRecords = (recordsResponse.dados || []).filter((record) => (
    !retiroId || String(record.retiro_id) === String(retiroId)
  ));
  const pendingRecords = await getPendingOfflineRecords();
  recordsState = mergePendingRecords(serverRecords, pendingRecords.filter((record) => (
    !retiroId || String(record.retiro_id) === String(retiroId)
  )));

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
  loadRetreatsData();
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

  if (status) {
    updateActiveCallFilter(status);
  }

  renderCalls('chamados-home', callsState, { compact: true });
  renderFilteredCalls();
  updateNotificationCenter();
}

async function loadInfraSummaryData() {
  if (!user) {
    return;
  }

  const params = new URLSearchParams({
    usuario_id: user.id,
    ordenar: 'prioridade',
  });

  const response = await apiFetch(`${ENDPOINTS.chamados}?${params}`);
  callsSummaryState = response.dados || [];
  updateInfraMetrics(callsSummaryState);
  updateNotificationCenter();
}

async function loadInfraHomeData() {
  await loadInfraSummaryData();
  callsState = callsSummaryState.filter((call) => call.status_chamado === 'aberto');
  renderCalls('chamados-home', callsState, { compact: true });
}

function updateActiveCallFilter(status) {
  document.querySelectorAll('[data-call-filter]').forEach((button) => {
    button.classList.toggle('mobile-filter-tabs__button--active', status !== '' && button.dataset.callFilter === status);
    button.classList.toggle('mobile-filter-toolbar__button--active', status === '' && button.dataset.callFilter === '');
  });
}

async function refreshCurrentMobileData() {
  if (role === 'infra') {
    const activeFilter = document.querySelector('.mobile-filter-tabs__button--active')?.dataset.callFilter;
    if (activePage === 'home') {
      await loadInfraHomeData();
      return;
    }
    if (activePage === 'perfil') {
      await loadInfraSummaryData();
      return;
    }
    await Promise.all([
      loadInfraSummaryData(),
      loadInfraData(activeFilter || getInitialCallFilter()),
    ]);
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

  const notes = document.querySelector('[data-record-notes]');
  if (notes) {
    notes.required = tipo === 'obito';
    notes.placeholder = tipo === 'obito'
      ? 'Descreva a morte ou use a transcrição de voz.'
      : 'Fale ou escreva um detalhe que ajude a gerência.';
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
    toggleTransferRetreatFields();
  };

  choices.forEach((choice) => {
    choice.addEventListener('click', () => applyRecordType(choice.dataset.recordChoice || null));
  });

  // Permite chegar do atalho da home ja com o tipo escolhido (ex.: ?tipo=obito).
  const preset = new URLSearchParams(window.location.search).get('tipo');
  applyRecordType(preset && recordTypeMeta[preset] ? preset : select.value || null);
}

function setupTransferRetreatFields() {
  const typeSelect = document.querySelector('[data-transfer-type-select]');

  typeSelect?.addEventListener('change', toggleTransferRetreatFields);
}

function getActiveRecordType() {
  return document.querySelector('[data-record-type-select]')?.value || '';
}

function isInternalTransferType(tipoTransferencia) {
  return tipoTransferencia === 'TRANSF. SAÍDA INTERNA' || tipoTransferencia === 'TRANSF. ENTRADA INTERNA';
}

function getCurrentRetreat() {
  const id = getRetiroId();
  if (!id) {
    return null;
  }

  return {
    id,
    nome: user?.retiro?.nome || 'Meu retiro',
    descricao: user?.retiro?.descricao || null,
    ativo: user?.retiro?.ativo !== false,
  };
}

function getAvailableRetreats() {
  const current = getCurrentRetreat();
  const retreats = current ? [current, ...retreatsState] : [...retreatsState];
  const unique = new Map();

  retreats.forEach((retreat) => {
    if (retreat?.id && !unique.has(retreat.id)) {
      unique.set(retreat.id, retreat);
    }
  });

  return [...unique.values()].sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR'));
}

function setRetreatSelectOptions(select, selectedId, { excludeCurrent = false } = {}) {
  if (!select) {
    return;
  }

  const currentId = getRetiroId();
  const retreats = getAvailableRetreats().filter((retreat) => (
    !excludeCurrent || String(retreat.id) !== String(currentId)
  ));

  select.innerHTML = [
    '<option value="">Selecione o retiro</option>',
    ...retreats.map((retreat) => (
      `<option value="${escapeHtml(retreat.id)}"${String(retreat.id) === String(selectedId) ? ' selected' : ''}>${escapeHtml(retreat.nome)}</option>`
    )),
  ].join('');

  if (selectedId) {
    select.value = selectedId;
  }
}

function toggleTransferRetreatFields() {
  const container = document.querySelector('[data-transfer-retreat-fields]');
  const typeSelect = document.querySelector('[data-transfer-type-select]');
  const originSelect = document.querySelector('[data-transfer-origin-select]');
  const destinationSelect = document.querySelector('[data-transfer-destination-select]');
  const hint = document.querySelector('[data-transfer-retreat-hint]');
  const transferType = typeSelect?.value || '';
  const isInternal = getActiveRecordType() === 'transferencia' && isInternalTransferType(transferType);
  const currentRetreatId = getRetiroId();
  const hasOtherRetreat = getAvailableRetreats().some((retreat) => String(retreat.id) !== String(currentRetreatId));

  if (!container || !originSelect || !destinationSelect) {
    return;
  }

  container.hidden = !isInternal;
  originSelect.required = false;
  destinationSelect.required = false;
  originSelect.disabled = true;
  destinationSelect.disabled = true;

  if (!isInternal) {
    originSelect.value = '';
    destinationSelect.value = '';
    if (hint) hint.hidden = true;
    return;
  }

  const isEntry = transferType === 'TRANSF. ENTRADA INTERNA';
  setRetreatSelectOptions(originSelect, isEntry ? '' : currentRetreatId, { excludeCurrent: isEntry });
  setRetreatSelectOptions(destinationSelect, isEntry ? currentRetreatId : '', { excludeCurrent: !isEntry });

  originSelect.disabled = !isEntry;
  destinationSelect.disabled = isEntry;
  originSelect.required = isEntry;
  destinationSelect.required = !isEntry;

  if (hint) {
    hint.hidden = hasOtherRetreat;
  }
}

function getActiveVoiceTarget() {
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

function updateLineRemoveButtons(group) {
  const items = group ? [...group.querySelectorAll('[data-record-line-item]')] : [];
  items.forEach((item) => {
    const button = item.querySelector('[data-remove-line-item]');
    if (button) {
      button.hidden = items.length <= 1;
    }
  });
}

function resetRecordLineItems() {
  document.querySelectorAll('[data-record-line-list]').forEach((list) => {
    const items = [...list.querySelectorAll('[data-record-line-item]')];
    items.slice(1).forEach((item) => item.remove());
    const first = list.querySelector('[data-record-line-item]');
    first?.querySelectorAll('select, input').forEach((field) => {
      field.value = '';
    });
    updateLineRemoveButtons(list);
  });
}

function getRecordLineItems(activeGroup) {
  const lines = [...(activeGroup?.querySelectorAll('[data-record-line-item]') || [])];
  const items = lines.map((line) => {
    const categoria = line.querySelector('[data-line-category]')?.value || '';
    const quantidade = Number(line.querySelector('[data-line-quantity]')?.value || 0);
    return { categoria, quantidade };
  }).filter((item) => item.categoria || item.quantidade > 0);

  if (items.length === 0) {
    throw new Error('Informe pelo menos uma categoria com quantidade.');
  }

  items.forEach((item) => {
    if (!item.categoria) {
      throw new Error('Escolha a categoria de todos os itens.');
    }

    if (!Number.isInteger(item.quantidade) || item.quantidade <= 0) {
      throw new Error('Informe uma quantidade válida para cada categoria.');
    }
  });

  const categorias = new Set(items.map((item) => item.categoria));
  if (categorias.size !== items.length) {
    throw new Error('Use uma linha por categoria, sem repetir a mesma categoria.');
  }

  return items;
}

function getLineDeathReasons(lineItem) {
  return [...(lineItem?.querySelectorAll('.mobile-death-pill--active') || [])]
    .map((pill) => pill.dataset.deathReason)
    .filter(Boolean);
}

function resetDeathPicker(lineItem) {
  const picker = lineItem?.querySelector('[data-death-picker]');
  if (!picker) return;
  picker.hidden = true;
  picker.querySelector('[data-death-picker-open]').hidden = false;
  picker.querySelector('[data-death-picker-done]').hidden = true;
  const tagsEl = picker.querySelector('[data-death-tags]');
  if (tagsEl) tagsEl.innerHTML = '';
  picker.querySelectorAll('.mobile-death-pill--active').forEach((p) => {
    p.classList.remove('mobile-death-pill--active');
    p.setAttribute('aria-pressed', 'false');
  });
  const confirmBtn = picker.querySelector('[data-confirm-death-reasons]');
  if (confirmBtn) confirmBtn.disabled = true;
}

function resetAllDeathPickers() {
  document.querySelectorAll('[data-record-line-item]').forEach(resetDeathPicker);
}

function updateObitoAddLineButton(lineList) {
  if (!lineList) return;
  const addBtn = lineList.closest('[data-record-fields="obito"]')?.querySelector('[data-add-line-item]');
  if (!addBtn) return;
  const items = [...lineList.querySelectorAll('[data-record-line-item]')];
  const last = items[items.length - 1];
  const done = last?.querySelector('[data-death-picker-done]');
  addBtn.hidden = !done || done.hidden !== false;
}

function renderDeathTags(picker, reasons) {
  const tagsEl = picker.querySelector('[data-death-tags]');
  if (!tagsEl) return;
  tagsEl.innerHTML = reasons.map((r) =>
    `<span class="mobile-death-tag">${escapeHtml(r)}<button type="button" class="mobile-death-tag__remove" data-remove-death-tag="${escapeHtml(r)}" aria-label="Remover ${escapeHtml(r)}">×</button></span>`
  ).join('');
}

function setupDeathReasonPills() {
  // Toggle pill active state and enable/disable confirm button
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const pill = event.target.closest('.mobile-death-pill');
    if (!pill) return;
    const isActive = pill.classList.toggle('mobile-death-pill--active');
    pill.setAttribute('aria-pressed', String(isActive));
    const picker = pill.closest('[data-death-picker]');
    if (picker) {
      const anyActive = picker.querySelectorAll('.mobile-death-pill--active').length > 0;
      const confirmBtn = picker.querySelector('[data-confirm-death-reasons]');
      if (confirmBtn) confirmBtn.disabled = !anyActive;
    }
  });

  // Show death picker when a category is selected in obito form
  document.addEventListener('change', (event) => {
    if (!(event.target instanceof Element)) return;
    const select = event.target.closest('[data-record-fields="obito"] [data-line-category]');
    if (!select) return;
    const lineItem = select.closest('[data-record-line-item]');
    const picker = lineItem?.querySelector('[data-death-picker]');
    if (!picker) return;
    picker.hidden = !select.value;
  });

  // Confirm motivo → switch to done/tags view
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const btn = event.target.closest('[data-confirm-death-reasons]');
    if (!btn || btn.disabled) return;
    const picker = btn.closest('[data-death-picker]');
    const lineItem = btn.closest('[data-record-line-item]');
    if (!picker || !lineItem) return;
    const reasons = getLineDeathReasons(lineItem);
    if (reasons.length === 0) return;
    renderDeathTags(picker, reasons);
    picker.querySelector('[data-death-picker-open]').hidden = true;
    picker.querySelector('[data-death-picker-done]').hidden = false;
    updateObitoAddLineButton(lineItem.closest('[data-record-line-list]'));
  });

  // Edit motivo → back to open/pills view
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const btn = event.target.closest('[data-edit-death-reasons]');
    if (!btn) return;
    const picker = btn.closest('[data-death-picker]');
    const lineItem = btn.closest('[data-record-line-item]');
    if (!picker || !lineItem) return;
    picker.querySelector('[data-death-picker-open]').hidden = false;
    picker.querySelector('[data-death-picker-done]').hidden = true;
    updateObitoAddLineButton(lineItem.closest('[data-record-line-list]'));
  });

  // Remove individual tag → deselect pill, update confirm btn
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const btn = event.target.closest('[data-remove-death-tag]');
    if (!btn) return;
    const reason = btn.dataset.removeDeathTag;
    const lineItem = btn.closest('[data-record-line-item]');
    const picker = btn.closest('[data-death-picker]');
    if (!reason || !lineItem || !picker) return;
    const pill = lineItem.querySelector(`.mobile-death-pill[data-death-reason="${CSS.escape(reason)}"]`);
    if (pill) {
      pill.classList.remove('mobile-death-pill--active');
      pill.setAttribute('aria-pressed', 'false');
    }
    btn.closest('.mobile-death-tag')?.remove();
    const tagsEl = picker.querySelector('[data-death-tags]');
    if (!tagsEl || tagsEl.children.length === 0) {
      picker.querySelector('[data-death-picker-open]').hidden = false;
      picker.querySelector('[data-death-picker-done]').hidden = true;
    }
    const confirmBtn = picker.querySelector('[data-confirm-death-reasons]');
    if (confirmBtn) {
      confirmBtn.disabled = picker.querySelectorAll('.mobile-death-pill--active').length === 0;
    }
    updateObitoAddLineButton(lineItem.closest('[data-record-line-list]'));
  });
}

function setupRecordLineItems() {
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const addButton = target.closest('[data-add-line-item]');
    if (addButton) {
      const group = addButton.closest('[data-record-fields]');
      const list = group?.querySelector('[data-record-line-list]');
      const first = list?.querySelector('[data-record-line-item]');
      const clone = first?.cloneNode(true);

      if (!list || !(clone instanceof HTMLElement)) {
        return;
      }

      clone.querySelectorAll('select, input').forEach((field) => {
        field.value = '';
      });
      resetDeathPicker(clone);
      list.appendChild(clone);
      updateLineRemoveButtons(list);
      updateObitoAddLineButton(list);
      clone.querySelector('[data-line-category]')?.focus();
      return;
    }

    const removeButton = target.closest('[data-remove-line-item]');
    if (removeButton) {
      const item = removeButton.closest('[data-record-line-item]');
      const list = item?.closest('[data-record-line-list]');
      item?.remove();
      updateLineRemoveButtons(list);
    }
  });

  document.querySelectorAll('[data-record-line-list]').forEach(updateLineRemoveButtons);
}

async function buildRecordPayloads(form) {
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

  const lineItems = getRecordLineItems(activeGroup);

  const buildBasePayload = (quantidade) => ({
    client_uuid: createClientUuid(),
    client_created_at: new Date().toISOString(),
    tipo,
    retiro_id: retiroId,
    capataz_id: user.id,
    quantidade,
    observacoes: typeof commonData.observacoes === 'string' && commonData.observacoes.trim() ? commonData.observacoes : undefined,
    // Envio direto via API com sinal: o registro ja nasce sincronizado.
    // O fluxo offline do PWA criara registros com sincronizado: false.
    sincronizado: true,
  });

  if (tipo === 'nascimento') {
    return lineItems.map((item) => ({
      ...buildBasePayload(item.quantidade),
      categoria: item.categoria,
    }));
  }

  if (tipo === 'obito') {
    const evidenceFile = form.querySelector('[data-record-attachment]')?.files?.[0];
    if (!evidenceFile) {
      throw new Error('Anexe uma foto ou vídeo do ocorrido para registrar a morte.');
    }

    const observacaoTexto = typeof commonData.observacoes === 'string' ? commonData.observacoes.trim() : '';
    if (!observacaoTexto) {
      throw new Error('Preencha a observação da morte por texto ou transcrição de fala.');
    }

    const obitoLines = [...(activeGroup?.querySelectorAll('[data-record-line-item]') || [])];
    const obitoItems = obitoLines.map((line) => {
      const categoria = line.querySelector('[data-line-category]')?.value || '';
      const quantidade = Number(line.querySelector('[data-line-quantity]')?.value || 0);
      const motivos = getLineDeathReasons(line);
      return { categoria, quantidade, motivos };
    }).filter((item) => item.categoria || item.quantidade > 0);

    if (obitoItems.length === 0) throw new Error('Informe pelo menos uma categoria com quantidade.');
    obitoItems.forEach((item) => {
      if (!item.categoria) throw new Error('Escolha a categoria de todos os itens.');
      if (!Number.isInteger(item.quantidade) || item.quantidade <= 0) throw new Error('Informe uma quantidade válida para cada categoria.');
      if (item.motivos.length === 0) throw new Error('Selecione e confirme o motivo da morte para cada categoria.');
    });
    const categorias = new Set(obitoItems.map((i) => i.categoria));
    if (categorias.size !== obitoItems.length) throw new Error('Use uma linha por categoria, sem repetir a mesma categoria.');

    const anexo = await buildAnexoPayload(evidenceFile);

    return obitoItems.map((item) => ({
      ...buildBasePayload(item.quantidade),
      categoria: item.categoria,
      motivo: item.motivos.join(', '),
      observacao: observacaoTexto,
      anexo,
    }));
  }

  const tipoTransferencia = typeData.tipo_transferencia;
  const isInternalTransfer = isInternalTransferType(tipoTransferencia);
  const originSelect = form.querySelector('[data-transfer-origin-select]');
  const destinationSelect = form.querySelector('[data-transfer-destination-select]');
  const isInternalEntry = tipoTransferencia === 'TRANSF. ENTRADA INTERNA';
  const retiroOrigemId = isInternalTransfer && isInternalEntry
    ? originSelect?.value
    : retiroId;
  const retiroDestinoId = isInternalTransfer && isInternalEntry
    ? retiroId
    : destinationSelect?.value;

  if (isInternalTransfer) {
    if (!retiroOrigemId || !retiroDestinoId) {
      throw new Error('Informe o retiro de origem e o retiro de destino da transferência interna.');
    }

    if (String(retiroOrigemId) === String(retiroDestinoId)) {
      throw new Error('O retiro de origem e o retiro de destino devem ser diferentes.');
    }
  }

  return lineItems.map((item) => ({
    ...buildBasePayload(item.quantidade),
    tipo_transferencia: tipoTransferencia,
    retiro_origem_id: retiroOrigemId,
    ...(retiroDestinoId ? { retiro_destino_id: retiroDestinoId } : {}),
    categoria: item.categoria,
    transporte: typeData.transporte,
  }));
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
      const payloads = await buildRecordPayloads(form);
      const responses = [];

      for (const payload of payloads) {
        responses.push(await apiMutation(ENDPOINTS.registros, {
          method: 'POST',
          body: payload,
        }));
      }

      const savedOffline = responses.some((response) => response?.offline === true);
      form.reset();
      resetRecordLineItems();
      resetAllDeathPickers();
      document.querySelectorAll('[data-record-fields="obito"] [data-add-line-item]').forEach((btn) => {
        btn.hidden = true;
      });
      applyRecordType(null);
      setMessage(
        '[data-record-message]',
        savedOffline
          ? 'Registros guardados para envio quando houver sinal.'
          : payloads.length > 1
            ? 'Registros salvos com sucesso.'
            : 'Registro salvo com sucesso.',
        'success',
      );
      if (savedOffline) {
        recordsState = [...payloads.map(buildOptimisticRecord), ...recordsState];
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
/* Chamados do capataz                                                        */
/* ========================================================================== */

let capatazCallsState = [];
let activeCapatazCallFilter = 'aberto';
let selectedCapatazCall = null;

function getCapatazCallStatusLabel(status) {
  if (status === 'concluido') return 'Resolvido';
  if (status === 'em_andamento') return 'Em atendimento';
  return 'Aguardando atendimento';
}

function getCapatazCallChipClass(status) {
  if (status === 'concluido') return 'mobile-chip--done';
  if (status === 'em_andamento') return 'mobile-chip mobile-chip--warning';
  return 'mobile-chip';
}

function capatazCallCardHtml(call) {
  const statusNorm = normalizeCallStatusForApi(call.status_chamado);
  const modifierMap = { aberto: 'aberto', em_andamento: 'andamento', concluido: 'concluido' };
  const modifier = modifierMap[statusNorm] || 'aberto';
  return `
    <button class="mobile-record-card mobile-record-card--call-${modifier}" type="button" data-open-capataz-call="${escapeHtml(call.id)}">
      <span class="mobile-record-card__icon mobile-svg-icon" aria-hidden="true">${iconSvg('call')}</span>
      <div class="mobile-record-card__content">
        <h3>${escapeHtml(call.titulo)}</h3>
        <p>${escapeHtml(call.descricao || 'Sem descrição.')}</p>
        <small>${escapeHtml(formatDate(call.criado_em))} · ${escapeHtml(getCapatazCallStatusLabel(statusNorm))}</small>
      </div>
      <span class="mobile-record-card__cta">Ver andamento</span>
    </button>
  `;
}

function renderCapatazCalls(calls, status) {
  const list = document.querySelector(`[data-call-list="${status}"]`);
  if (!list) return;

  list.innerHTML = calls.length
    ? calls.map(capatazCallCardHtml).join('')
    : '<div class="mobile-state">Nenhum chamado encontrado.</div>';
}

function updateCapatazCallCounts(allCalls) {
  const counts = { aberto: 0, em_andamento: 0, concluido: 0 };
  allCalls.forEach((c) => {
    const s = normalizeCallStatusForApi(c.status_chamado);
    if (s in counts) counts[s]++;
  });
  const total = allCalls.length;
  setText('[data-call-total-count]', `${total} ${total === 1 ? 'chamado' : 'chamados'}`);
  Object.entries(counts).forEach(([status, n]) => {
    const el = document.querySelector(`[data-call-accordion-count="${status}"]`);
    if (el) el.textContent = `${n} ${n === 1 ? 'chamado' : 'chamados'}`;
  });
}

async function loadCapatazCallsForStatus(status) {
  if (!user) return;
  const list = document.querySelector(`[data-call-list="${status}"]`);
  if (list) list.innerHTML = '<div class="mobile-state">Carregando…</div>';

  const params = new URLSearchParams({ usuario_id: user.id, aberto_por_id: user.id, status_chamado: status });
  try {
    const response = await apiFetch(`${ENDPOINTS.chamados}?${params}`);
    const calls = response.dados || [];
    const others = capatazCallsState.filter((c) => normalizeCallStatusForApi(c.status_chamado) !== status);
    capatazCallsState = [...others, ...calls];
    renderCapatazCalls(calls, status);
  } catch {
    if (list) list.innerHTML = '<div class="mobile-state">Erro ao carregar chamados.</div>';
  }
}

async function loadCapatazCallsData() {
  if (!user) return;
  const params = new URLSearchParams({ usuario_id: user.id, aberto_por_id: user.id });
  try {
    const response = await apiFetch(`${ENDPOINTS.chamados}?${params}`);
    capatazCallsState = response.dados || [];
    updateCapatazCallCounts(capatazCallsState);
  } catch {
    // counts stay as --
  }
}

function populateCapatazCallSheet(call) {
  const sheet = document.querySelector('[data-capataz-call-detail]');
  if (!sheet) return;

  setText('[data-capataz-call-title]', call.titulo);
  setText('[data-capataz-call-description]', call.descricao || 'Sem descrição.');
  setText('[data-capataz-call-created-at]', formatDateTime(call.criado_em));

  const statusNorm = normalizeCallStatusForApi(call.status_chamado);
  const statusEl = sheet.querySelector('[data-capataz-call-status]');
  if (statusEl) {
    statusEl.className = `mobile-chip ${getCapatazCallChipClass(statusNorm)}`.trim();
    statusEl.textContent = getCapatazCallStatusLabel(statusNorm);
  }
  setText('[data-capataz-call-summary]', getCapatazCallStatusLabel(statusNorm));

  const attachments = sheet.querySelector('[data-capataz-call-attachments]');
  if (attachments) {
    const anexos = call.anexos || [];
    attachments.innerHTML = anexos.length
      ? anexos.map(callAttachmentHtml).join('')
      : '<p>Nenhum anexo enviado neste chamado.</p>';
  }
}

async function openCapatazCallDetail(call) {
  selectedCapatazCall = call;
  const sheet = document.querySelector('[data-capataz-call-detail]');
  if (!sheet) return;

  sheet.hidden = false;
  populateCapatazCallSheet(call);

  try {
    const response = await apiFetch(`${ENDPOINTS.chamados}/${call.id}?usuario_id=${encodeURIComponent(user.id)}`);
    const fresh = response.dados;
    if (fresh && !sheet.hidden) {
      selectedCapatazCall = fresh;
      populateCapatazCallSheet(fresh);
      const idx = capatazCallsState.findIndex((c) => c.id === fresh.id);
      if (idx !== -1) capatazCallsState[idx] = fresh;
    }
  } catch {
    // keep cached data
  }
}

function setupCallAccordion() {
  const accordion = document.querySelector('[data-call-accordion]');
  if (!accordion) return;

  accordion.addEventListener('click', async (event) => {
    const tab = event.target.closest('[data-call-accordion-tab]');
    if (!tab) return;

    const status = tab.dataset.callAccordionTab;
    const panel = document.querySelector(`[data-call-accordion-panel="${status}"]`);
    const isOpen = panel && !panel.hidden;

    accordion.querySelectorAll('[data-call-accordion-panel]').forEach((p) => { p.hidden = true; });
    accordion.querySelectorAll('[data-call-accordion-tab]').forEach((t) => { t.setAttribute('aria-expanded', 'false'); });

    if (!isOpen && panel) {
      panel.hidden = false;
      tab.setAttribute('aria-expanded', 'true');
      await loadCapatazCallsForStatus(status);
    }
  });
}

function setupSheetSwipeToClose() {
  document.querySelectorAll('.mobile-sheet').forEach((sheet) => {
    const panel = sheet.querySelector('.mobile-sheet__panel');
    const grabber = sheet.querySelector('.mobile-sheet__grabber');
    if (!panel || !grabber) return;

    let startY = 0;
    let dragging = false;

    grabber.addEventListener('touchstart', (e) => {
      startY = e.touches[0].clientY;
      dragging = false;
    }, { passive: true });

    grabber.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const delta = e.touches[0].clientY - startY;
      if (delta > 4) {
        dragging = true;
        panel.style.transform = `translateY(${Math.min(delta, 260)}px)`;
        panel.style.transition = 'none';
      }
    }, { passive: false });

    grabber.addEventListener('touchend', (e) => {
      if (!dragging) {
        panel.style.transform = '';
        panel.style.transition = '';
        return;
      }
      const delta = e.changedTouches[0].clientY - startY;
      dragging = false;
      if (delta > 110) {
        panel.style.transition = 'transform 0.22s ease';
        panel.style.transform = 'translateY(110%)';
        window.setTimeout(() => {
          sheet.hidden = true;
          panel.style.transform = '';
          panel.style.transition = '';
        }, 220);
      } else {
        panel.style.transition = 'transform 0.18s ease';
        panel.style.transform = '';
        window.setTimeout(() => { panel.style.transition = ''; }, 180);
      }
    });
  });
}

function setupCapatazCallDetail() {
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;

    const opener = event.target.closest('[data-open-capataz-call]');
    if (opener) {
      const call = capatazCallsState.find((c) => c.id === opener.dataset.openCapatazCall);
      if (call) openCapatazCallDetail(call);
      return;
    }

    if (event.target.closest('[data-close-capataz-call-detail]')) {
      const sheet = document.querySelector('[data-capataz-call-detail]');
      if (sheet) sheet.hidden = true;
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
      if (activePage === 'chamados' && role === 'capataz') {
        await loadCapatazCallsData();
        const openPanel = document.querySelector('[data-call-accordion-panel]:not([hidden])');
        if (openPanel) {
          const status = openPanel.dataset.callAccordionPanel;
          await loadCapatazCallsForStatus(status);
        }
      }
    } catch (error) {
      setMessage('[data-open-call-message]', getErrorMessage(error, 'Erro ao abrir chamado.'), 'error');
    }
  });
}

function setupCallFilters() {
  if (activePage === 'chamados') {
    updateActiveCallFilter(getInitialCallFilter());
  }

  document.querySelectorAll('[data-call-filter]').forEach((button) => {
    button.addEventListener('click', async () => {
      const status = button.dataset.callFilter ?? 'aberto';
      updateActiveCallFilter(status);
      const url = new URL(window.location.href);
      if (status) {
        url.searchParams.set('status', status);
      } else {
        url.searchParams.delete('status');
      }
      window.history.replaceState({}, '', url);
      try {
        await loadInfraData(status);
      } catch (error) {
        setListState('chamados', getErrorMessage(error, 'Erro ao carregar chamados.'), 'error');
      }
    });
  });
}

function setupCallSearch() {
  const searchInput = document.querySelector('[data-call-search]');

  if (!searchInput) {
    return;
  }

  searchInput.addEventListener('input', renderFilteredCalls);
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
  setText('[data-call-summary]', getCallStatusSummary(call));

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
  if (statusSelect) statusSelect.value = normalizeCallStatusForApi(call.status_chamado);
  if (prioritySelect) prioritySelect.value = call.prioridade || 'media';
  updateCallFormState(detail, call);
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
    setText('[data-call-summary]', getCallStatusSummary(freshCall));

    if (priorityChip) {
      priorityChip.className = `mobile-chip mobile-chip--${freshCall.prioridade || 'baixa'}`;
      priorityChip.textContent = `Prioridade ${formatLabel(freshCall.prioridade || 'baixa')}`;
    }

    if (statusChip) {
      statusChip.className = 'mobile-chip';
      statusChip.textContent = formatLabel(freshCall.status_chamado);
    }

    if (statusSelect) statusSelect.value = normalizeCallStatusForApi(freshCall.status_chamado);
    if (prioritySelect) prioritySelect.value = freshCall.prioridade || 'media';
    updateCallFormState(detail, freshCall);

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
  const nextStatus = normalizeCallStatusForApi(data.status_chamado);
  const currentStatus = normalizeCallStatusForApi(selectedCall.status_chamado);
  const updates = [];

  // Os contratos PATCH sao independentes (prioridade e status); enviamos
  // somente o que de fato mudou para reduzir escrita e risco de conflito.
  if (nextStatus !== 'concluido' && data.prioridade !== selectedCall.prioridade) {
    updates.push(apiMutation(`${ENDPOINTS.chamados}/${selectedCall.id}/prioridade`, {
      method: 'PATCH',
      body: { usuario_id: user.id, prioridade: data.prioridade },
    }));
  }

  if (nextStatus !== currentStatus) {
    updates.push(apiMutation(`${ENDPOINTS.chamados}/${selectedCall.id}/status`, {
      method: 'PATCH',
      body: { usuario_id: user.id, status_chamado: nextStatus },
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

  if (nextStatus === 'concluido') {
    const detail = document.querySelector('[data-call-detail]');
    if (detail) {
      detail.hidden = true;
    }
    showMobileToast('Chamado concluído e removido da fila.', 'success');
  }

  const activeFilter = document.querySelector('.mobile-filter-tabs__button--active')?.dataset.callFilter || getInitialCallFilter();
  await Promise.all([
    loadInfraSummaryData(),
    loadInfraData(activeFilter),
  ]);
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

  document.querySelector('[data-call-update-form] [name="status_chamado"]')?.addEventListener('change', (event) => {
    const detail = document.querySelector('[data-call-detail]');
    if (detail && selectedCall) {
      updateCallFormState(detail, { ...selectedCall, status_chamado: event.currentTarget.value });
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
  syncOnlineState().catch(() => {});
});
window.addEventListener('offline', () => {
  setOnlineState(false);
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    syncOnlineState().catch(() => {});
  }
});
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
scheduleConnectivityPolling();
updateNotificationCenter();
setupTopbarPanels();
setupProfilePhoto();
setupTaskActions();
setupTaskDetail();
setupCallFilters();
setupCallSearch();
setupRecordTypeChoices();
setupTransferRetreatFields();
setupRecordLineItems();
setupSpeechTranscription();
setupSheetSwipeToClose();

document.querySelector('[data-go-perfil]')?.addEventListener('click', () => {
  window.location.href = '/app/mobile/capataz/perfil';
});
document.querySelector('[data-go-perfil]')?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    window.location.href = '/app/mobile/capataz/perfil';
  }
});

setupDeathReasonPills();
setupRecordForm();
setupRecordDetail();
setupRecordAccordion();
setupOpenCallForm();
setupCallDetail();
setupCallAccordion();
setupCapatazCallDetail();

if (role === 'infra') {
  const infraInitialLoad = activePage === 'home'
    ? loadInfraHomeData()
    : activePage === 'perfil'
      ? loadInfraSummaryData()
      : Promise.all([
        loadInfraSummaryData(),
        loadInfraData(getInitialCallFilter()),
      ]);

  infraInitialLoad.catch((error) => {
    const message = getErrorMessage(error, 'Erro ao carregar chamados.');
    setListState('chamados-home', message, 'error');
    setListState('chamados', message, 'error');
  });
} else {
  if (activePage === 'chamados') {
    loadCapatazCallsData().catch(() => {
      setText('[data-call-total-count]', '--');
    });
  } else {
    loadCapatazData().catch((error) => {
      setListState('tarefas-home', getErrorMessage(error, 'Erro ao carregar tarefas.'), 'error');
      setListState('tarefas', getErrorMessage(error, 'Erro ao carregar tarefas.'), 'error');
    });
  }
}

