/**
 * Interface desktop da PecSync — supervisor e gerente.
 *
 * Orquestra carregamento de dados, renderização de painéis e interações
 * do painel de gestão. Cada perfil (supervisor / gerente) recebe subconjuntos
 * diferentes de painéis; o código verifica `dashboardMode` antes de renderizar
 * elementos exclusivos de cada papel.
 *
 * Qualidade ISO/IEC 25010 atendida neste módulo:
 *   - Manutenibilidade: funções pequenas, com responsabilidade única, agrupadas
 *     por domínio e precedidas de cabeçalhos de seção.
 *   - Confiabilidade: cada bloco de carregamento de dados tem try/catch
 *     independente para que a falha de um endpoint não quebre os demais.
 *   - Usabilidade: mensagens de erro e estados vazios em português.
 *   - Segurança: conteúdo textual interpolado em HTML é tratado com
 *     `escapeHtml` nos pontos de renderização dinâmica.
 */

import { apiFetch } from './api.js';
import { logout, requireAuth } from './session.js';

// ─── Módulo: estado e contexto ────────────────────────────────────────────────

const app = document.querySelector('.desktop-app');
const activePage = app?.dataset.activePage || 'dashboard';
const dashboardMode = document.querySelector('[data-dashboard-mode]')?.dataset.dashboardMode || 'supervisor';
const user = requireAuth(['gerente', 'supervisor']);

/**
 * Estado atual exibido na tela (pode estar filtrado por busca/escopo).
 * `dashboardSourceState` preserva os dados originais da API para que os
 * filtros client-side possam ser revertidos sem nova requisição.
 */
let dashboardState = { tasks: [], records: [], calls: [], users: [] };
let dashboardSourceState = { tasks: [], records: [], calls: [], users: [] };

/** Foto salva localmente por dispositivo, independente da sessão. */
const profilePhotoStorageKey = `pecsync:profile-photo:${user?.id || 'anonimo'}`;

// ─── Constantes de domínio ────────────────────────────────────────────────────

/** Número de itens exibidos nos painéis de resumo do dashboard. */
const DASHBOARD_PREVIEW_LIMIT = 5;

/** Ordem canônica de tipos de registro zootécnico. */
const RECORD_TYPE_ORDER = ['nascimento', 'obito', 'transferencia'];

/** Mapa de tipo de registro → modificador de cor CSS. */
const RECORD_TYPE_THEME = { nascimento: 'birth', obito: 'death', transferencia: 'transfer' };

// ─── Utilitários de DOM e formatação ─────────────────────────────────────────

/**
 * Define o textContent de todos os elementos que casam com o seletor.
 * @param {string} selector
 * @param {string} text
 */
function setText(selector, text) {
  document.querySelectorAll(selector).forEach((element) => {
    element.textContent = text;
  });
}

/**
 * Escapa caracteres especiais HTML para evitar XSS ao usar innerHTML.
 * @param {unknown} value
 * @returns {string}
 */
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  })[character]);
}

/**
 * Formata uma data ISO ou timestamp para o padrão dd/mm/aaaa (pt-BR).
 * @param {string|null|undefined} value
 * @returns {string}
 */
function formatDate(value) {
  if (!value) {
    return 'Sem data';
  }

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value));
}

/**
 * Converte um identificador snake_case em texto capitalizado legível.
 * Ex.: "em_andamento" → "Em Andamento".
 * @param {string|null|undefined} value
 * @returns {string}
 */
function formatLabel(value) {
  if (!value) {
    return 'Não informado';
  }

  return String(value)
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/**
 * Normaliza uma string para comparação de busca:
 * remove acentos, converte para minúsculas.
 * @param {unknown} value
 * @returns {string}
 */
function normalizeSearch(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

/**
 * Retorna true se pelo menos um dos valores contém a query normalizada.
 * Query vazia retorna true (sem filtro ativo).
 * @param {unknown[]} values
 * @param {string} query
 * @returns {boolean}
 */
function matchesSearch(values, query) {
  const normalizedQuery = normalizeSearch(query);

  if (!normalizedQuery) {
    return true;
  }

  return values.some((value) => normalizeSearch(value).includes(normalizedQuery));
}

/**
 * Formata um número com notação compacta em pt-BR (ex.: 1200 → "1,2 mil").
 * @param {number} value
 * @returns {string}
 */
function compactNumber(value) {
  return new Intl.NumberFormat('pt-BR', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

/**
 * Renderiza uma mensagem de estado em um container de lista identificado
 * por `data-desktop-list`.
 * @param {string} name - Valor do atributo data-desktop-list.
 * @param {string} message
 * @param {'empty'|'error'} [type]
 */
function setListState(name, message, type = 'empty') {
  const list = document.querySelector(`[data-desktop-list="${name}"]`);

  if (!list) {
    return;
  }

  list.innerHTML = `<div class="desktop-${type}">${escapeHtml(message)}</div>`;
}

/**
 * Conta itens de um array agrupados pelo valor de uma propriedade.
 * @template T
 * @param {T[]} items
 * @param {keyof T} property
 * @returns {Record<string, number>}
 */
function countBy(items, property) {
  return items.reduce((accumulator, item) => {
    const key = item[property] || 'nao_informado';
    accumulator[key] = (accumulator[key] || 0) + 1;
    return accumulator;
  }, {});
}

/**
 * Calcula percentual arredondado. Retorna 0 se o total for zero.
 * @param {number} value
 * @param {number} total
 * @returns {number}
 */
function getPercentage(value, total) {
  if (!total) {
    return 0;
  }

  return Math.round((value / total) * 100);
}

/**
 * @param {string|null|undefined} value
 * @param {Date} [reference]
 * @returns {boolean}
 */
function isSameDay(value, reference = new Date()) {
  if (!value) {
    return false;
  }

  const date = new Date(value);
  return date.getFullYear() === reference.getFullYear()
    && date.getMonth() === reference.getMonth()
    && date.getDate() === reference.getDate();
}

/**
 * @param {string|null|undefined} value
 * @param {Date} [reference]
 * @returns {boolean}
 */
function isSameMonth(value, reference = new Date()) {
  if (!value) {
    return false;
  }

  const date = new Date(value);
  return date.getFullYear() === reference.getFullYear()
    && date.getMonth() === reference.getMonth();
}

/**
 * Soma a quantidade de registros de um tipo específico.
 * @param {object[]} records
 * @param {string} type
 * @returns {number}
 */
function sumRecords(records, type) {
  return records
    .filter((record) => record.tipo === type)
    .reduce((total, record) => total + Number(record.quantidade || 0), 0);
}

/**
 * Retorna a classe CSS de chip correspondente à prioridade de uma tarefa.
 * @param {string} priority
 * @returns {string}
 */
function getPriorityClass(priority) {
  if (priority === 'alta') {
    return 'desktop-chip--danger';
  }

  if (priority === 'media') {
    return 'desktop-chip--warning';
  }

  return '';
}

/**
 * Retorna a classe CSS de linha correspondente ao status de um item
 * (tarefas, chamados ou registros) no painel de insights.
 * @param {string} status
 * @returns {string}
 */
function getStatusClass(status) {
  if (['alta', 'aberto', 'obito', 'pendente'].includes(status)) {
    return 'desktop-insight-row--danger';
  }

  if (['media', 'em_andamento', 'transferencia'].includes(status)) {
    return 'desktop-insight-row--warning';
  }

  if (['concluida', 'fechado', 'nascimento'].includes(status)) {
    return 'desktop-insight-row--success';
  }

  return '';
}

/**
 * Gera as iniciais (até 2 letras) de um nome completo.
 * @param {string|null|undefined} name
 * @returns {string}
 */
function getInitials(name) {
  return String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

// ─── Helpers de dados: tarefas ────────────────────────────────────────────────

/**
 * Encontra o capataz responsável por uma tarefa via `retiro_id`.
 * Consulta `dashboardSourceState` primeiro (dados não filtrados) para
 * garantir que o vínculo seja encontrado mesmo com filtros ativos.
 * @param {object} task
 * @returns {object|null}
 */
function findTaskResponsible(task) {
  if (!task?.retiro_id) {
    return null;
  }

  const users = dashboardSourceState.users.length ? dashboardSourceState.users : dashboardState.users;

  return users.find((person) => (
    person.nivel === 'capataz'
    && person.retiro?.id
    && person.retiro.id === task.retiro_id
  )) || null;
}

// ─── Helpers de dados: registros ─────────────────────────────────────────────

/**
 * Retorna o nome do retiro de um registro.
 * O endpoint `/api/registros` retorna apenas IDs; o campo `retiro` com nome
 * só existe quando vindo do endpoint de exportação. Para o dashboard,
 * fazemos lookup nos usuários carregados.
 * @param {object} record
 * @returns {string|null}
 */
function getRecordRetiro(record) {
  if (record.retiro) return record.retiro;
  const users = dashboardSourceState.users.length ? dashboardSourceState.users : dashboardState.users;
  const match = users.find((u) => u.id === record.capataz_id);
  return match?.retiro?.nome || null;
}

/**
 * Retorna o nome do capataz de um registro, com mesmo fallback que
 * `getRecordRetiro`.
 * @param {object} record
 * @returns {string|null}
 */
function getRecordCapataz(record) {
  if (record.capataz) return record.capataz;
  const users = dashboardSourceState.users.length ? dashboardSourceState.users : dashboardState.users;
  const match = users.find((u) => u.id === record.capataz_id);
  return match?.nome || null;
}

// ─── Render: grupos de insight ────────────────────────────────────────────────

/**
 * Gera o HTML de um grupo de linhas de insight com barras de progresso.
 * @param {string} title
 * @param {Record<string, number>} counts
 * @param {number} total
 * @param {string[]} [order]
 * @returns {string}
 */
function renderInsightGroup(title, counts, total, order = Object.keys(counts)) {
  const rows = order
    .filter((key) => counts[key])
    .map((key) => {
      const value = counts[key];
      const percentage = getPercentage(value, total);

      return `
        <div class="desktop-insight-row ${getStatusClass(key)}">
          <div class="desktop-insight-row__meta">
            <span>${escapeHtml(formatLabel(key))}</span>
            <strong>${escapeHtml(compactNumber(value))} · ${percentage}%</strong>
          </div>
          <div class="desktop-insight-bar" aria-hidden="true">
            <span style="--progress-value: ${percentage}%"></span>
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <section class="desktop-insight-group">
      <h3 class="desktop-insight-group__title">${escapeHtml(title)}</h3>
      ${rows || '<div class="desktop-empty">Sem dados para exibir.</div>'}
    </section>
  `;
}

// ─── Render: lista de tarefas ─────────────────────────────────────────────────

/**
 * Gera o HTML de um card de tarefa.
 * No dashboard é clicável (abre drawer de detalhes); na página de tarefas
 * exibe botões de editar e excluir.
 * @param {object} task
 * @param {number} index - Índice no array de estado para referência no drawer.
 * @param {boolean} isTaskPage
 * @returns {string}
 */
function renderTaskCard(task, index, isTaskPage) {
  const responsible = findTaskResponsible(task);
  const recurrenceLabel = task.recorrencia && task.recorrencia !== 'unica' ? formatLabel(task.recorrencia) : null;

  return `
    <article class="desktop-item ${isTaskPage ? '' : 'desktop-item--button'}" ${isTaskPage ? '' : `data-detail-card="task:${index}" tabindex="0"`}>
      <div class="desktop-item__top">
        <div class="desktop-item__title-group">
          <h3>${escapeHtml(task.titulo)}</h3>
          ${responsible ? `<span class="desktop-item__sub">${escapeHtml(responsible.nome)}${responsible.retiro?.nome ? ` · ${escapeHtml(responsible.retiro.nome)}` : ''}</span>` : ''}
        </div>
        <div class="desktop-item__badges">
          <span class="desktop-chip ${getPriorityClass(task.prioridade)}">${escapeHtml(formatLabel(task.prioridade))}</span>
          <span class="desktop-chip desktop-chip--status-${task.status_tarefa}">${escapeHtml(formatLabel(task.status_tarefa))}</span>
        </div>
      </div>
      <div class="desktop-meta">
        <span class="desktop-chip">${escapeHtml(formatDate(task.data_tarefa))}</span>
        ${recurrenceLabel ? `<span class="desktop-chip desktop-chip--muted">${escapeHtml(recurrenceLabel)}</span>` : ''}
      </div>
      ${isTaskPage ? `
      <div class="desktop-item__actions">
        <button type="button" class="desktop-item__action-btn" data-edit-task="${escapeHtml(task.id)}" data-task-index="${index}">Editar</button>
        <button type="button" class="desktop-item__action-btn desktop-item__action-btn--danger" data-delete-task="${escapeHtml(task.id)}" data-task-title="${escapeHtml(task.titulo)}">Excluir</button>
      </div>` : ''}
    </article>
  `;
}

/**
 * Renderiza a lista de tarefas em todos os containers `[data-desktop-list="tarefas"]`.
 * No dashboard exibe apenas os primeiros `DASHBOARD_PREVIEW_LIMIT` itens.
 * Na página de tarefas, separa ativas de concluídas com um divisor visual.
 * @param {object[]} tasks
 */
function renderTasks(tasks) {
  const lists = document.querySelectorAll('[data-desktop-list="tarefas"]');

  lists.forEach((list) => {
    if (!tasks.length) {
      list.innerHTML = '<div class="desktop-empty">Nenhuma tarefa encontrada para os filtros atuais.</div>';
      return;
    }

    const isTaskPage = activePage === 'tarefas';

    if (!isTaskPage) {
      list.innerHTML = tasks.slice(0, DASHBOARD_PREVIEW_LIMIT).map((task, i) => renderTaskCard(task, i, false)).join('');
      return;
    }

    const active = tasks.filter((t) => t.status_tarefa !== 'concluida');
    const archived = tasks.filter((t) => t.status_tarefa === 'concluida');

    const activeHtml = active.length
      ? active.map((task, i) => renderTaskCard(task, tasks.indexOf(task), true)).join('')
      : '<div class="desktop-empty">Nenhuma tarefa ativa.</div>';

    const archivedHtml = archived.length
      ? archived.map((task) => renderTaskCard(task, tasks.indexOf(task), true)).join('')
      : '';

    list.innerHTML = activeHtml + (archived.length ? `
      <div class="desktop-tasks-archive-card">
        <span class="desktop-tasks-archive-card__icon" aria-hidden="true"></span>
        <span class="desktop-tasks-archive-card__label">Concluídas</span>
        <span class="desktop-tasks-archive-card__count">${archived.length} ${archived.length === 1 ? 'tarefa' : 'tarefas'}</span>
      </div>
      <div class="desktop-tasks-archived-list">
        ${archivedHtml}
      </div>
    ` : '');
  });
}

// ─── Render: lista de registros ───────────────────────────────────────────────

/**
 * Renderiza registros zootécnicos em todos os containers de registros.
 * No dashboard: preview plano com os 5 mais recentes.
 * Nas páginas dedicadas: agrupado por tipo → retiro, com totais por grupo.
 * @param {object[]} records
 */
function renderRecords(records) {
  const lists = document.querySelectorAll('[data-desktop-list="registros"]');

  lists.forEach((list) => {
    if (!records.length) {
      list.innerHTML = '<div class="desktop-empty">Nenhum registro zootécnico encontrado.</div>';
      return;
    }

    if (activePage === 'dashboard') {
      list.innerHTML = records.slice(0, DASHBOARD_PREVIEW_LIMIT).map((item, index) => {
        const retiro = getRecordRetiro(item);
        const capataz = getRecordCapataz(item);
        return `
          <article class="desktop-item desktop-item--button" data-detail-card="record:${index}" tabindex="0">
            <div class="desktop-item__top">
              <div class="desktop-item__title-group">
                <h3>${escapeHtml(formatLabel(item.tipo))}</h3>
                ${retiro ? `<span class="desktop-item__sub">${escapeHtml(retiro)}${capataz ? ` · ${escapeHtml(capataz)}` : ''}</span>` : ''}
              </div>
              <span class="desktop-chip">${escapeHtml(String(item.quantidade))} ${Number(item.quantidade) === 1 ? 'animal' : 'animais'}</span>
            </div>
            <div class="desktop-meta">
              <span class="desktop-chip">${escapeHtml(formatDate(item.data_registro))}</span>
              <span class="desktop-chip desktop-sync-status ${item.sincronizado ? 'desktop-sync-status--ok' : 'desktop-sync-status--pending'}">${item.sincronizado ? 'Sincronizado' : 'Pendente'}</span>
            </div>
          </article>
        `;
      }).join('');
      return;
    }

    const sections = RECORD_TYPE_ORDER
      .map((tipo) => {
        const group = records.filter((r) => r.tipo === tipo);
        if (!group.length) return '';

        const total = group.reduce((s, r) => s + (Number(r.quantidade) || 0), 0);

        const byRetiro = group.reduce((acc, r) => {
          const key = getRecordRetiro(r) || 'Retiro não identificado';
          if (!acc[key]) acc[key] = [];
          acc[key].push(r);
          return acc;
        }, {});

        const retiroRows = Object.entries(byRetiro).map(([retiroName, recs]) => {
          const capatazName = getRecordCapataz(recs[0]);
          const subTotal = recs.reduce((s, r) => s + (Number(r.quantidade) || 0), 0);

          return `
            <article class="desktop-record-row desktop-item--button" data-detail-card="record-group:${tipo}:${retiroName}" tabindex="0">
              <div class="desktop-record-row__left">
                <span class="desktop-record-row__retiro">${escapeHtml(retiroName)}</span>
                ${capatazName ? `<span class="desktop-record-row__capataz">${escapeHtml(capatazName)}</span>` : ''}
              </div>
              <div class="desktop-record-row__right">
                <strong>${subTotal}</strong>
                <span>${subTotal === 1 ? 'animal' : 'animais'}</span>
                <span class="desktop-chip desktop-chip--muted">${recs.length} ${recs.length === 1 ? 'registro' : 'registros'}</span>
              </div>
            </article>
          `;
        }).join('');

        return `
          <div class="desktop-record-section">
            <div class="desktop-record-section__header desktop-record-section__header--${RECORD_TYPE_THEME[tipo]}">
              <span class="desktop-record-section__tipo">${escapeHtml(formatLabel(tipo))}</span>
              <span class="desktop-record-section__total">${total} ${total === 1 ? 'animal' : 'animais'} · ${group.length} ${group.length === 1 ? 'registro' : 'registros'}</span>
            </div>
            ${retiroRows}
          </div>
        `;
      }).join('');

    list.innerHTML = sections || '<div class="desktop-empty">Nenhum registro encontrado.</div>';
  });
}

/**
 * Atualiza os contadores de métricas de registros no DOM
 * (total, pendentes de sync, contagem por tipo).
 * @param {object[]} records
 */
function updateRecordMetrics(records) {
  setText('[data-metric="registros-total"]', String(records.length));
  const pendingRecords = records.filter((record) => !record.sincronizado).length;
  const pendingLabel = pendingRecords
    ? `${pendingRecords} pendente${pendingRecords === 1 ? '' : 's'} de sincronização`
    : 'Todos os eventos sincronizados';

  setText('[data-metric-detail="registros-pendentes"]', pendingLabel);

  ['nascimento', 'obito', 'transferencia'].forEach((type) => {
    setText(`[data-report-count="${type}"]`, String(records.filter((record) => record.tipo === type).length));
  });
}

/**
 * Popula o select de filtro por retiro com os retiros presentes nos registros.
 * O filtro é aplicado client-side para não exigir endpoint dedicado.
 * Preserva a seleção atual ao atualizar as opções.
 * @param {object[]} records
 */
function populateRetiroFilter(records) {
  const select = document.querySelector('[data-retiro-select]');
  if (!select) return;
  const current = select.value;
  const retiros = [...new Set(records.map((r) => getRecordRetiro(r)).filter(Boolean))].sort();
  select.innerHTML = '<option value="">Todos</option>' + retiros.map((r) => `<option value="${escapeHtml(r)}"${current === r ? ' selected' : ''}>${escapeHtml(r)}</option>`).join('');
}

// ─── Render: lista de chamados ────────────────────────────────────────────────

/**
 * Renderiza chamados de infraestrutura ordenados por prioridade e status.
 * No dashboard exibe apenas os primeiros `DASHBOARD_PREVIEW_LIMIT` itens.
 * @param {object[]} calls
 */
function renderCalls(calls) {
  const list = document.querySelector('[data-desktop-list="chamados"]');

  if (!list) {
    return;
  }

  if (!calls.length) {
    list.innerHTML = '<div class="desktop-empty">Nenhum chamado encontrado para acompanhamento.</div>';
    return;
  }

  const sorted = [...calls].sort((a, b) => {
    const pri = { alta: 0, media: 1, baixa: 2 };
    const sta = { aberto: 0, em_andamento: 1, fechado: 2 };
    return (pri[a.prioridade] ?? 1) - (pri[b.prioridade] ?? 1)
      || (sta[a.status_chamado] ?? 0) - (sta[b.status_chamado] ?? 0);
  });

  list.innerHTML = sorted.slice(0, activePage === 'dashboard' ? DASHBOARD_PREVIEW_LIMIT : sorted.length).map((call, index) => {
    const statusClass = call.status_chamado === 'fechado' ? 'desktop-chip--status-concluida'
      : call.status_chamado === 'em_andamento' ? 'desktop-chip--status-em_andamento'
      : 'desktop-chip--status-pendente';
    return `
    <article class="desktop-item desktop-item--button" data-detail-card="call:${index}" tabindex="0">
      <div class="desktop-item__top">
        <div>
          <h3>${escapeHtml(call.titulo)}</h3>
          <p>${escapeHtml(call.retiro_nome || 'Retiro não identificado')} · ${escapeHtml(call.solicitante_nome || 'Solicitante')}</p>
        </div>
        <span class="desktop-chip ${getPriorityClass(call.prioridade)}">${escapeHtml(formatLabel(call.prioridade))}</span>
      </div>
      <div class="desktop-meta">
        <span class="desktop-chip ${statusClass}">${escapeHtml(formatLabel(call.status_chamado))}</span>
        <span class="desktop-chip">${escapeHtml(formatDate(call.criado_em))}</span>
      </div>
    </article>`;
  }).join('');
}

// ─── Render: painel executivo (gerente) ───────────────────────────────────────

/**
 * Renderiza os cartões de KPI do painel executivo e aciona os gráficos.
 * Exclusivo do perfil gerente.
 * @param {{ records: object[], calls: object[] }} param0
 */
function renderExecutiveSummary({ records = [], calls = [] }) {
  const target = document.querySelector('[data-dashboard-executive]');

  if (!target) {
    return;
  }

  const births = sumRecords(records, 'nascimento');
  const deaths = sumRecords(records, 'obito');
  const transfers = sumRecords(records, 'transferencia');
  const criticalCalls = calls.filter((call) => call.prioridade === 'alta' && call.status_chamado !== 'fechado').length;
  const balance = births - deaths;
  const balanceClass = balance >= 0 ? '' : 'desktop-executive__item--danger';

  target.innerHTML = `
    <article class="desktop-executive__item desktop-executive__item--button" data-detail-card="executive:nascimentos" tabindex="0">
      <span>Nascimentos</span>
      <strong>${escapeHtml(compactNumber(births))}</strong>
      <small>Entrada biológica registrada</small>
    </article>
    <article class="desktop-executive__item desktop-executive__item--button desktop-executive__item--danger" data-detail-card="executive:obitos" tabindex="0">
      <span>Óbitos</span>
      <strong>${escapeHtml(compactNumber(deaths))}</strong>
      <small>Perdas exigem auditoria</small>
    </article>
    <article class="desktop-executive__item desktop-executive__item--button" data-detail-card="executive:transferencias" tabindex="0">
      <span>Transferências</span>
      <strong>${escapeHtml(compactNumber(transfers))}</strong>
      <small>Movimentação entre retiros</small>
    </article>
    <article class="desktop-executive__item desktop-executive__item--button ${balanceClass}" data-detail-card="executive:infra" tabindex="0">
      <span>Saldo biológico</span>
      <strong>${balance >= 0 ? '+' : ''}${escapeHtml(compactNumber(balance))}</strong>
      <small>${criticalCalls} chamados críticos ativos</small>
    </article>
  `;

  renderExecutiveChart(records);
}

/**
 * Renderiza o gráfico SVG de barras agrupadas com movimentações dos
 * últimos 6 meses (nascimentos, óbitos, transferências).
 * @param {object[]} records
 */
function renderExecutiveChart(records) {
  const container = document.querySelector('[data-dashboard-chart]');
  if (!container) return;

  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return { year: d.getFullYear(), month: d.getMonth(), label: d.toLocaleDateString('pt-BR', { month: 'short' }) };
  });

  const counts = months.map(({ year, month, label }) => {
    const inMonth = (r) => {
      const d = new Date(r.data_registro);
      return d.getFullYear() === year && d.getMonth() === month;
    };
    return {
      label,
      birth: records.filter((r) => r.tipo === 'nascimento' && inMonth(r)).reduce((s, r) => s + (r.quantidade || 0), 0),
      death: records.filter((r) => r.tipo === 'obito' && inMonth(r)).reduce((s, r) => s + (r.quantidade || 0), 0),
      transfer: records.filter((r) => r.tipo === 'transferencia' && inMonth(r)).reduce((s, r) => s + (r.quantidade || 0), 0),
    };
  });

  const maxVal = Math.max(1, ...counts.flatMap((c) => [c.birth, c.death, c.transfer]));
  const W = 480; const H = 140; const PL = 30; const PB = 24; const PT = 10;
  const chartW = W - PL; const chartH = H - PB - PT;
  const barGroup = chartW / months.length;
  const barW = Math.floor(barGroup / 4);

  const scaleY = (v) => PT + chartH - Math.round((v / maxVal) * chartH);

  const yLabels = [0, Math.ceil(maxVal / 2), maxVal].map((v) => `
    <text x="${PL - 6}" y="${scaleY(v) + 4}" fill="#9aab9e" font-size="10" text-anchor="end">${v}</text>
    <line x1="${PL}" y1="${scaleY(v)}" x2="${W}" y2="${scaleY(v)}" stroke="#e8f0ea" stroke-width="1"/>
  `).join('');

  const bars = counts.map((c, i) => {
    const x = PL + i * barGroup + barGroup / 2;
    const bx = x - barW * 1.5;
    const birthH = Math.max(2, Math.round((c.birth / maxVal) * chartH));
    const deathH = Math.max(2, Math.round((c.death / maxVal) * chartH));
    const trH = Math.max(2, Math.round((c.transfer / maxVal) * chartH));
    return `
      <rect x="${bx}" y="${PT + chartH - birthH}" width="${barW}" height="${birthH}" fill="#34b93c" rx="2"/>
      <rect x="${bx + barW + 2}" y="${PT + chartH - deathH}" width="${barW}" height="${deathH}" fill="#e85b5b" rx="2"/>
      <rect x="${bx + barW * 2 + 4}" y="${PT + chartH - trH}" width="${barW}" height="${trH}" fill="#3b82f6" rx="2"/>
      <text x="${x}" y="${H - 6}" fill="#9aab9e" font-size="10" text-anchor="middle">${escapeHtml(c.label)}</text>
    `;
  }).join('');

  container.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" class="desktop-chart-svg" role="img" aria-label="Gráfico de movimentações mensais">
      ${yLabels}
      ${bars}
      <line x1="${PL}" y1="${PT}" x2="${PL}" y2="${PT + chartH}" stroke="#d4e6d9" stroke-width="1"/>
      <line x1="${PL}" y1="${PT + chartH}" x2="${W}" y2="${PT + chartH}" stroke="#d4e6d9" stroke-width="1"/>
    </svg>
  `;
}

/**
 * Renderiza o gráfico de rosca (donut) com distribuição de tipos de registro.
 * Renderiza em todos os containers `[data-dashboard-donut]` da página —
 * o gerente tem um no painel do dashboard e outro no histórico de registros.
 * @param {object[]} records
 */
function renderDonutChart(records) {
  const containers = document.querySelectorAll('[data-dashboard-donut]');
  if (!containers.length) return;

  const births = records.filter((r) => r.tipo === 'nascimento').reduce((s, r) => s + (r.quantidade || 0), 0);
  const deaths = records.filter((r) => r.tipo === 'obito').reduce((s, r) => s + (r.quantidade || 0), 0);
  const transfers = records.filter((r) => r.tipo === 'transferencia').reduce((s, r) => s + (r.quantidade || 0), 0);
  const total = births + deaths + transfers;

  const emptyHtml = '<div class="desktop-empty" style="padding:var(--space-4)">Sem registros no período.</div>';

  if (!total) {
    containers.forEach((c) => { c.innerHTML = emptyHtml; });
    return;
  }

  const slices = [
    { value: births, color: '#34b93c', label: 'Nascimentos' },
    { value: deaths, color: '#e85b5b', label: 'Óbitos' },
    { value: transfers, color: '#3b82f6', label: 'Transferências' },
  ].filter((s) => s.value > 0);

  const R = 54; const cx = 70; const cy = 70; const SW = 22;
  let angle = -Math.PI / 2;

  const paths = slices.map((slice) => {
    const a = (slice.value / total) * 2 * Math.PI;
    const x1 = cx + R * Math.cos(angle);
    const y1 = cy + R * Math.sin(angle);
    const x2 = cx + R * Math.cos(angle + a);
    const y2 = cy + R * Math.sin(angle + a);
    const large = a > Math.PI ? 1 : 0;
    const path = `M ${x1} ${y1} A ${R} ${R} 0 ${large} 1 ${x2} ${y2}`;
    angle += a;
    return `<path d="${path}" fill="none" stroke="${slice.color}" stroke-width="${SW}" stroke-linecap="butt"/>`;
  }).join('');

  const pct = Math.round((births / total) * 100);

  const svg = `
    <svg viewBox="0 0 140 140" class="desktop-donut-svg" role="img" aria-label="Distribuição de registros">
      ${paths}
      <text x="${cx}" y="${cy - 6}" text-anchor="middle" fill="#1a3d2e" font-size="18" font-weight="800">${pct}%</text>
      <text x="${cx}" y="${cy + 12}" text-anchor="middle" fill="#6b8a73" font-size="10" font-weight="600">nascimentos</text>
    </svg>
  `;

  const legend = slices.map((s) => `
    <div class="desktop-donut-legend__row">
      <span class="desktop-donut-legend__label">
        <span class="desktop-donut-legend__dot" style="background:${s.color}"></span>
        ${escapeHtml(s.label)}
      </span>
      <span class="desktop-donut-legend__value">${escapeHtml(compactNumber(s.value))}</span>
    </div>
  `).join('');

  const html = svg + `<div class="desktop-donut-legend">${legend}</div>`;
  containers.forEach((c) => { c.innerHTML = html; });
}

// ─── Render: equipe de campo ──────────────────────────────────────────────────

/**
 * Renderiza o painel de equipe de campo com resumo e lista expansível.
 * Os membros ficam ocultos até o usuário clicar em "Ver equipe".
 * @param {{ users: object[] }} param0
 */
function renderActivity({ users = [] }) {
  const target = document.querySelector('[data-dashboard-activity]');

  if (!target) {
    return;
  }

  if (!users.length) {
    target.innerHTML = '<div class="desktop-empty">Nenhum capataz ou membro de infraestrutura cadastrado.</div>';
    return;
  }

  const capatazes = users.filter((p) => p.nivel === 'capataz');
  const infra = users.filter((p) => p.nivel === 'infraestrutura');
  const activeCount = users.filter((p) => p.ativo).length;
  const total = users.length;

  const renderGroupRows = (people) => people.map((person) => {
    const sourceIndex = users.indexOf(person);
    return `
      <article class="desktop-person-card desktop-person-card--button" data-detail-card="user:${sourceIndex}" tabindex="0">
        <span class="desktop-person-card__avatar" aria-hidden="true">${escapeHtml(getInitials(person.nome))}</span>
        <span class="desktop-person-card__content">
          <strong>${escapeHtml(person.nome)}</strong>
          <small>${person.retiro?.nome ? escapeHtml(person.retiro.nome) : 'Sem retiro vinculado'}</small>
        </span>
        <span class="desktop-person-card__status ${person.ativo ? 'desktop-person-card__status--active' : ''}" title="${person.ativo ? 'Ativo' : 'Inativo'}"></span>
      </article>
    `;
  }).join('');

  target.innerHTML = `
    <div class="desktop-team-summary">
      <div class="desktop-team-summary__counts">
        <span><strong>${activeCount}</strong> ativos</span>
        <span class="desktop-team-summary__sep">·</span>
        <span><strong>${capatazes.length}</strong> capataz</span>
        <span class="desktop-team-summary__sep">·</span>
        <span><strong>${infra.length}</strong> infra</span>
      </div>
      <button class="desktop-team-toggle" type="button" data-team-toggle aria-expanded="false">
        Ver equipe <span>(${total})</span>
      </button>
    </div>
    <div class="desktop-team-members" data-team-members hidden>
      ${capatazes.length ? `
        <p class="desktop-team-role-label">Capatazes</p>
        ${renderGroupRows(capatazes)}
      ` : ''}
      ${infra.length ? `
        <p class="desktop-team-role-label">Infraestrutura</p>
        ${renderGroupRows(infra)}
      ` : ''}
    </div>
  `;

  target.querySelector('[data-team-toggle]')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const members = target.querySelector('[data-team-members]');
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));
    members.hidden = expanded;
    btn.querySelector('span').textContent = expanded ? `(${total})` : '';
    btn.firstChild.textContent = expanded ? 'Ver equipe ' : 'Ocultar equipe ';
  });
}

// ─── Render: análise operacional (supervisor) ─────────────────────────────────

/**
 * Renderiza o painel de análise operacional com KPIs e distribuições.
 * Exclusivo do perfil supervisor.
 * @param {{ tasks: object[], records: object[], calls: object[] }} param0
 */
function renderDashboardInsights({ tasks = [], records = [], calls = [] }) {
  const target = document.querySelector('[data-dashboard-insights]');

  if (!target) {
    return;
  }

  const openTasks = tasks.filter((t) => t.status_tarefa !== 'concluida').length;
  const urgentTasks = tasks.filter((t) => t.prioridade === 'alta' && t.status_tarefa !== 'concluida').length;
  const overdueRisk = tasks.filter((t) => {
    if (t.status_tarefa === 'concluida') return false;
    const d = new Date(t.data_tarefa);
    return d < new Date() && !isNaN(d);
  }).length;
  const openCalls = calls.filter((c) => c.status_chamado !== 'fechado').length;
  const criticalCalls = calls.filter((c) => c.prioridade === 'alta' && c.status_chamado !== 'fechado').length;

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const recentRecords = records.filter((r) => new Date(r.data_registro) >= sevenDaysAgo).length;

  const makeKpi = (label, value, hint, mod = '') => `
    <div class="desktop-kpi-row ${mod}">
      <div class="desktop-kpi-row__label">${escapeHtml(label)}</div>
      <div class="desktop-kpi-row__right">
        <strong>${escapeHtml(String(value))}</strong>
        ${hint ? `<span>${escapeHtml(hint)}</span>` : ''}
      </div>
    </div>
  `;

  target.innerHTML = `
    <section class="desktop-insight-group">
      <h3 class="desktop-insight-group__title">Tarefas</h3>
      ${makeKpi('Pendentes / em andamento', openTasks, `de ${tasks.length} totais`)}
      ${urgentTasks ? makeKpi('Alta prioridade', urgentTasks, 'exigem ação', 'desktop-kpi-row--warn') : ''}
      ${overdueRisk ? makeKpi('Com atraso', overdueRisk, 'data vencida', 'desktop-kpi-row--danger') : ''}
      ${renderInsightGroup('Distribuição', countBy(tasks, 'status_tarefa'), tasks.length, ['pendente', 'em_andamento', 'concluida'])}
    </section>
    <section class="desktop-insight-group">
      <h3 class="desktop-insight-group__title">Infraestrutura</h3>
      ${makeKpi('Chamados abertos', openCalls, `de ${calls.length} totais`)}
      ${criticalCalls ? makeKpi('Críticos em aberto', criticalCalls, 'alta prioridade', 'desktop-kpi-row--danger') : ''}
      ${renderInsightGroup('Por status', countBy(calls, 'status_chamado'), calls.length, ['aberto', 'em_andamento', 'fechado'])}
    </section>
    <section class="desktop-insight-group">
      <h3 class="desktop-insight-group__title">Registros zootécnicos</h3>
      ${makeKpi('Últimos 7 dias', recentRecords, 'eventos registrados')}
      ${renderInsightGroup('Por tipo', countBy(records, 'tipo'), records.length, ['nascimento', 'obito', 'transferencia'])}
    </section>
  `;
}

// ─── Render: capataz no select de tarefas ────────────────────────────────────

/** Retorna apenas os usuários com nível capataz do estado atual. */
function getCapatazes() {
  const users = dashboardSourceState.users.length ? dashboardSourceState.users : dashboardState.users;
  return users.filter((person) => person.nivel === 'capataz');
}

/**
 * Popula o select de capataz no formulário de criação/edição de tarefas.
 * Opções sem retiro vinculado ficam desabilitadas pois retiro_id é
 * obrigatório para criar uma tarefa.
 */
function renderTaskCapatazOptions() {
  const select = document.querySelector('[data-task-capataz-select]');
  const help = document.querySelector('[data-task-capataz-help]');

  if (!select) {
    return;
  }

  const capatazes = getCapatazes();

  if (!capatazes.length) {
    select.innerHTML = '<option value="">Nenhum capataz cadastrado</option>';
    select.disabled = true;
    if (help) {
      help.textContent = 'Cadastre um capataz com retiro antes de designar tarefas.';
    }
    return;
  }

  select.disabled = false;
  select.innerHTML = [
    '<option value="">Selecione um capataz</option>',
    ...capatazes.map((person) => `
      <option
        value="${escapeHtml(person.id)}"
        data-retiro-id="${escapeHtml(person.retiro?.id || '')}"
        ${person.retiro?.id ? '' : 'disabled'}
      >
        ${escapeHtml(person.nome)}${person.retiro?.nome ? ` · ${escapeHtml(person.retiro.nome)}` : ' · sem retiro'}
      </option>
    `),
  ].join('');

  if (help) {
    help.textContent = 'A tarefa será criada no retiro vinculado ao capataz selecionado.';
  }
}

// ─── Drawer de detalhe ────────────────────────────────────────────────────────

/**
 * Gera uma lista de itens de detalhe em HTML.
 * @param {{ title: string, text?: string, meta?: string[] }[]} items
 * @param {string} [emptyMessage]
 * @returns {string}
 */
function detailList(items, emptyMessage = 'Sem itens para exibir.') {
  if (!items.length) {
    return `<div class="desktop-empty">${escapeHtml(emptyMessage)}</div>`;
  }

  return `
    <div class="desktop-detail-list">
      ${items.map((item) => `
        <article class="desktop-detail-list__item">
          <strong>${escapeHtml(item.title)}</strong>
          ${item.text ? `<p>${escapeHtml(item.text)}</p>` : ''}
          ${item.meta?.length ? `
            <div class="desktop-meta">
              ${item.meta.map((meta) => `<span class="desktop-chip">${escapeHtml(meta)}</span>`).join('')}
            </div>
          ` : ''}
        </article>
      `).join('')}
    </div>
  `;
}

/** @param {object} task @returns {{ title: string, text: string, meta: string[] }} */
function taskToDetail(task) {
  const responsible = findTaskResponsible(task);

  return {
    title: task.titulo || 'Tarefa sem título',
    text: responsible
      ? `${task.descricao || 'Sem descrição registrada.'} Responsável provável: ${responsible.nome}.`
      : task.descricao || 'Sem descrição registrada.',
    meta: [
      formatDate(task.data_tarefa),
      formatLabel(task.prioridade),
      formatLabel(task.status_tarefa),
      formatLabel(task.recorrencia),
      responsible ? `Capataz: ${responsible.nome}` : '',
      responsible?.retiro?.nome ? `Retiro: ${responsible.retiro.nome}` : '',
    ].filter(Boolean),
  };
}

/** @param {object} record @returns {{ title: string, text: string, meta: string[] }} */
function recordToDetail(record) {
  return {
    title: formatLabel(record.tipo),
    text: record.observacoes || 'Sem observações registradas.',
    meta: [
      `${record.quantidade} ${Number(record.quantidade) === 1 ? 'animal' : 'animais'}`,
      formatDate(record.data_registro),
      record.sincronizado ? 'Sincronizado' : 'Pendente',
    ],
  };
}

/** @param {object} call @returns {{ title: string, text: string, meta: string[] }} */
function callToDetail(call) {
  return {
    title: call.titulo || 'Chamado sem título',
    text: `${call.retiro_nome || 'Retiro não identificado'} · ${call.solicitante_nome || 'Solicitante não identificado'}`,
    meta: [
      formatLabel(call.prioridade),
      formatLabel(call.status_chamado),
      formatDate(call.criado_em),
    ],
  };
}

/** @param {object} person @returns {{ title: string, text: string, meta: string[] }} */
function userToDetail(person) {
  return {
    title: person.nome || 'Usuário sem nome',
    text: person.retiro?.nome ? `Vinculado ao ${person.retiro.nome}` : 'Sem retiro vinculado.',
    meta: [
      formatLabel(person.nivel),
      person.ativo ? 'Ativo' : 'Inativo',
    ],
  };
}

/**
 * Resolve o conteúdo do drawer de detalhe a partir de uma chave composta.
 * Formato das chaves: `tipo:índice` ou `tipo:subtipo:identificador`.
 * @param {string} key
 * @returns {{ kicker: string, title: string, content: string }|null}
 */
function getDashboardDetail(key) {
  const { tasks, records, calls, users } = dashboardState;
  const births = records.filter((record) => record.tipo === 'nascimento');
  const deaths = records.filter((record) => record.tipo === 'obito');
  const transfers = records.filter((record) => record.tipo === 'transferencia');
  const criticalCalls = calls.filter((call) => call.prioridade === 'alta' && call.status_chamado !== 'fechado');
  const openCalls = calls.filter((call) => call.status_chamado === 'aberto');
  const todayTasks = tasks.filter((task) => isSameDay(task.data_tarefa));
  const monthDeaths = deaths.filter((record) => isSameMonth(record.data_registro));
  const retreats = [...new Set(users.map((person) => person.retiro?.nome).filter(Boolean))];

  if (key === 'operacao-principal') {
    return dashboardMode === 'gerente'
      ? {
          kicker: 'Dashboard gerente',
          title: 'Movimentações consolidadas',
          content: detailList(records.map(recordToDetail), 'Nenhuma movimentação registrada.'),
        }
      : {
          kicker: 'Dashboard supervisor',
          title: 'Saldo do rebanho',
          content: `
            <p class="desktop-detail-text">Saldo calculado pelos registros disponíveis: nascimentos menos óbitos. Transferências aparecem como movimentação operacional, sem alterar esse saldo biológico.</p>
            ${detailList([...births, ...deaths].map(recordToDetail), 'Sem nascimentos ou óbitos registrados.')}
          `,
        };
  }

  if (key === 'operacao-secundaria') {
    return dashboardMode === 'gerente'
      ? {
          kicker: 'Infraestrutura',
          title: 'Chamados críticos',
          content: detailList(criticalCalls.map(callToDetail), 'Nenhum chamado crítico ativo.'),
        }
      : {
          kicker: 'Rotina do dia',
          title: 'Tarefas de hoje',
          content: detailList(todayTasks.map(taskToDetail), 'Nenhuma tarefa para hoje.'),
        };
  }

  if (key === 'operacao-terciaria') {
    return dashboardMode === 'gerente'
      ? {
          kicker: 'Retiros',
          title: 'Retiros ativos',
          content: detailList(retreats.map((name) => ({ title: name, text: 'Retiro com registros ou chamados recentes.' })), 'Nenhum retiro identificado nos registros.'),
        }
      : {
          kicker: 'Atenção zootécnica',
          title: 'Mortes no mês',
          content: detailList(monthDeaths.map(recordToDetail), 'Nenhum óbito registrado neste mês.'),
        };
  }

  if (key === 'operacao-quaternaria') {
    return dashboardMode === 'gerente'
      ? {
          kicker: 'Retiros',
          title: 'Retiros com equipe cadastrada',
          content: detailList(retreats.map((name) => ({ title: name, text: 'Retiro vinculado a usuário operacional.' })), 'Nenhum retiro identificado nos cadastros.'),
        }
      : {
          kicker: 'Infraestrutura',
          title: 'Chamados abertos',
          content: detailList(openCalls.map(callToDetail), 'Nenhum chamado aberto.'),
        };
  }

  if (key.startsWith('executive:')) {
    const type = key.split(':')[1];
    const map = {
      nascimentos: ['Nascimentos', births.map(recordToDetail)],
      obitos: ['Óbitos', deaths.map(recordToDetail)],
      transferencias: ['Transferências', transfers.map(recordToDetail)],
      infra: ['Infra crítica', criticalCalls.map(callToDetail)],
    };
    const [title, items] = map[type] || ['Detalhes', []];
    return { kicker: 'Leitura gerencial', title, content: detailList(items, 'Sem dados nesta categoria.') };
  }

  if (key.startsWith('task:')) {
    const task = tasks[Number(key.split(':')[1])];
    return { kicker: 'Tarefa', title: task?.titulo || 'Detalhe da tarefa', content: detailList(task ? [taskToDetail(task)] : []) };
  }

  if (key.startsWith('record:')) {
    const record = records[Number(key.split(':')[1])];
    return { kicker: 'Registro', title: record ? formatLabel(record.tipo) : 'Detalhe do registro', content: detailList(record ? [recordToDetail(record)] : []) };
  }

  if (key.startsWith('record-group:')) {
    const parts = key.split(':');
    const tipo = parts[1];
    const retiroName = parts.slice(2).join(':');
    const groupRecords = records.filter((r) => r.tipo === tipo && (getRecordRetiro(r) || 'Retiro não identificado') === retiroName);
    const capataz = getRecordCapataz(groupRecords[0]);
    const total = groupRecords.reduce((s, r) => s + (Number(r.quantidade) || 0), 0);
    const title = `${formatLabel(tipo)} · ${retiroName}`;
    const items = [
      {
        title: `${total} ${total === 1 ? 'animal' : 'animais'} — ${groupRecords.length} ${groupRecords.length === 1 ? 'registro' : 'registros'}`,
        text: capataz ? `Registrado por ${capataz}` : '',
        meta: [],
      },
      ...groupRecords.map((r) => ({
        title: formatDate(r.data_registro),
        text: r.observacoes || '',
        meta: [
          `${r.quantidade} ${Number(r.quantidade) === 1 ? 'animal' : 'animais'}`,
          r.sincronizado ? 'Sincronizado' : 'Pendente',
          ...(r.retiro_origem ? [`De: ${r.retiro_origem}`] : []),
          ...(r.retiro_destino ? [`Para: ${r.retiro_destino}`] : []),
          ...(r.motivo ? [r.motivo] : []),
        ].filter(Boolean),
      })),
    ];
    return { kicker: formatLabel(tipo), title, content: detailList(items) };
  }

  if (key.startsWith('call:')) {
    const call = calls[Number(key.split(':')[1])];
    return { kicker: 'Chamado', title: call?.titulo || 'Detalhe do chamado', content: detailList(call ? [callToDetail(call)] : []) };
  }

  if (key.startsWith('user:')) {
    const person = users[Number(key.split(':')[1])];
    return { kicker: 'Operação ativa', title: person?.nome || 'Detalhe da pessoa', content: detailList(person ? [userToDetail(person)] : []) };
  }

  return null;
}

/** @param {string} key */
function openDetail(key) {
  const detail = getDashboardDetail(key);
  const drawer = document.querySelector('[data-detail-drawer]');

  if (!detail || !drawer) {
    return;
  }

  setText('[data-detail-kicker]', detail.kicker);
  setText('[data-detail-title]', detail.title);
  const content = drawer.querySelector('[data-detail-content]');
  if (content) {
    content.innerHTML = detail.content;
  }
  drawer.hidden = false;
}

function closeDetail() {
  const drawer = document.querySelector('[data-detail-drawer]');
  if (drawer) {
    drawer.hidden = true;
  }
}

// ─── Métricas e filtros do dashboard ─────────────────────────────────────────

/**
 * Atualiza todos os cartões de métricas, painéis e gráficos conforme o
 * estado atual do dashboard. Chamado após cada carregamento ou filtro.
 * @param {{ tasks: object[], records: object[], calls: object[], users: object[] }} state
 */
function updateMetrics({ tasks = [], records = [], calls = [], users = [] }) {
  const openTasks = tasks.filter((task) => task.status_tarefa !== 'concluida').length;
  const tasksInProgress = tasks.filter((task) => task.status_tarefa === 'em_andamento').length;
  const tasksToday = tasks.filter((task) => isSameDay(task.data_tarefa)).length;
  const deathsThisMonth = records
    .filter((record) => record.tipo === 'obito' && isSameMonth(record.data_registro))
    .reduce((total, record) => total + Number(record.quantidade || 0), 0);
  const movementTotal = records.reduce((total, record) => total + Number(record.quantidade || 0), 0);
  const biologicalBalance = sumRecords(records, 'nascimento') - sumRecords(records, 'obito');
  const criticalCalls = calls.filter((call) => call.prioridade === 'alta' && call.status_chamado !== 'fechado').length;
  const activeCalls = calls.filter((call) => call.status_chamado !== 'fechado').length;
  const openCalls = calls.filter((call) => call.status_chamado === 'aberto').length;
  const activeRetreats = new Set(users.map((person) => person.retiro?.nome).filter(Boolean)).size;

  if (dashboardMode === 'gerente') {
    setText('[data-metric="operacao-principal"]', compactNumber(movementTotal));
    setText('[data-metric="operacao-secundaria"]', String(criticalCalls));
    setText('[data-metric="operacao-terciaria"]', String(activeRetreats));
    setText('[data-metric-detail="operacao-principal"]', 'Nascimentos, óbitos e transferências');
    setText('[data-metric-detail="operacao-secundaria"]', `${activeCalls} chamados ainda ativos`);
    setText('[data-metric-detail="operacao-terciaria"]', 'Retiros com registros recentes');
  } else {
    setText('[data-metric="operacao-principal"]', compactNumber(biologicalBalance));
    setText('[data-metric="operacao-secundaria"]', String(tasksToday));
    setText('[data-metric="operacao-terciaria"]', compactNumber(deathsThisMonth));
    setText('[data-metric="operacao-quaternaria"]', String(openCalls));
    setText('[data-metric-detail="operacao-principal"]', 'Nascimentos menos óbitos registrados');
    setText('[data-metric-detail="operacao-secundaria"]', `${openTasks} abertas · ${tasksInProgress} em andamento`);
    setText('[data-metric-detail="operacao-terciaria"]', 'Somatório de animais no mês');
    setText('[data-metric-detail="operacao-quaternaria"]', `${activeCalls} chamados ativos no total`);
  }

  updateRecordMetrics(records);
  renderExecutiveSummary({ records, calls });
  renderDonutChart(records);
  renderActivity({ users });
  renderDashboardInsights({ tasks, records, calls });
}

/**
 * Filtra os dados do `dashboardSourceState` conforme busca e escopo ativos.
 * @returns {{ tasks: object[], records: object[], calls: object[], users: object[] }}
 */
function filterDashboardData() {
  const query = document.querySelector('[data-dashboard-search]')?.value || '';
  const scope = document.querySelector('[data-dashboard-scope]')?.value || 'todos';

  const tasks = dashboardSourceState.tasks.filter((task) => matchesSearch([
    task.titulo,
    task.descricao,
    task.status_tarefa,
    task.prioridade,
    findTaskResponsible(task)?.nome,
  ], query));

  const records = dashboardSourceState.records.filter((record) => matchesSearch([
    record.tipo,
    record.observacoes,
    record.quantidade,
    record.sincronizado ? 'sincronizado' : 'pendente',
  ], query));

  const calls = dashboardSourceState.calls.filter((call) => matchesSearch([
    call.titulo,
    call.retiro_nome,
    call.solicitante_nome,
    call.status_chamado,
    call.prioridade,
  ], query));

  const users = dashboardSourceState.users.filter((person) => matchesSearch([
    person.nome,
    person.nivel,
    person.retiro?.nome,
    person.ativo ? 'ativo' : 'inativo',
  ], query));

  return {
    tasks: scope === 'todos' || scope === 'tarefas' ? tasks : [],
    records: scope === 'todos' || scope === 'registros' ? records : [],
    calls: scope === 'todos' || scope === 'chamados' ? calls : [],
    users: scope === 'todos' || scope === 'equipe' ? users : [],
  };
}

/** Aplica os filtros ativos e re-renderiza o dashboard. Noop fora do dashboard. */
function applyDashboardFilters() {
  if (activePage !== 'dashboard') {
    return;
  }

  dashboardState = filterDashboardData();
  renderTasks(dashboardState.tasks);
  renderRecords(dashboardState.records);
  renderCalls(dashboardState.calls);
  updateMetrics(dashboardState);
}

// ─── Perfil do usuário ────────────────────────────────────────────────────────

/**
 * Lê a foto de perfil salva localmente.
 * A foto é armazenada por dispositivo no localStorage para persistir entre
 * sessões, independente do perfil logado.
 * @returns {string|null}
 */
function getProfilePhoto() {
  return localStorage.getItem(profilePhotoStorageKey) || user?.foto_url || null;
}

/** Atualiza nome, papel, avatar e metadados do usuário no cabeçalho. */
function updateUserHeader() {
  if (!user) {
    return;
  }

  const roleLabels = { supervisor: 'Supervisor', gerente: 'Gerente' };
  const photo = getProfilePhoto();

  setText('[data-user-name]', user.nome);
  setText('[data-user-role]', roleLabels[user.nivel] || formatLabel(user.nivel));
  setText('[data-user-status]', user.ativo === false ? 'Inativo' : 'Ativo');
  setText('[data-user-id]', user.id || 'Não informado');

  document.querySelectorAll('[data-user-avatar]').forEach((avatar) => {
    if (photo) {
      avatar.textContent = '';
      avatar.style.backgroundImage = `url("${photo}")`;
      avatar.classList.add('desktop-avatar--photo');
      return;
    }

    avatar.style.backgroundImage = '';
    avatar.classList.remove('desktop-avatar--photo');
    avatar.textContent = getInitials(user.nome);
  });
}

/** Conecta o input de foto de perfil ao localStorage de forma síncrona. */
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
        window.alert('Não foi possível salvar a foto neste aparelho.');
        return;
      }
      updateUserHeader();
    };
    reader.readAsDataURL(file);
  });
}

// ─── Carregadores de API ──────────────────────────────────────────────────────

/** @param {URLSearchParams} [params] @returns {Promise<object[]>} */
async function loadTasks(params = new URLSearchParams()) {
  const query = params.toString();
  const response = await apiFetch(`/api/tarefas${query ? `?${query}` : ''}`);
  return response.dados || [];
}

/** @param {URLSearchParams} [params] @returns {Promise<object[]>} */
async function loadRecords(params = new URLSearchParams()) {
  const query = params.toString();
  const response = await apiFetch(`/api/registros${query ? `?${query}` : ''}`);
  return response.dados || [];
}

/** @returns {Promise<object[]>} */
async function loadCalls() {
  if (!user?.id) {
    return [];
  }

  const response = await apiFetch(`/api/chamados?usuario_id=${encodeURIComponent(user.id)}&ordenar=prioridade`);
  return response.dados || [];
}

/** @returns {Promise<object[]>} */
async function loadUsers() {
  const response = await apiFetch('/api/usuarios');
  return response.dados || [];
}

// ─── CRUD de tarefas ──────────────────────────────────────────────────────────

/** @param {object} payload @returns {Promise<object>} */
async function createTask(payload) {
  const response = await apiFetch('/api/tarefas', { method: 'POST', body: payload });
  return response.dados;
}

/** @param {string} id @param {object} payload @returns {Promise<object>} */
async function updateTask(id, payload) {
  const response = await apiFetch(`/api/tarefas/${encodeURIComponent(id)}`, { method: 'PUT', body: payload });
  return response.dados;
}

/** @param {string} id @returns {Promise<void>} */
async function deleteTask(id) {
  await apiFetch(`/api/tarefas/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

// ─── Orquestração de dados ────────────────────────────────────────────────────

/**
 * Carrega todos os dados necessários para a página atual de forma
 * resiliente: cada bloco tem seu próprio try/catch para que a falha de
 * um endpoint não impeça os demais de renderizar.
 */
async function loadDesktopData() {
  const state = { tasks: [], records: [], calls: [], users: [] };

  try {
    if (['dashboard', 'tarefas'].includes(activePage)) {
      state.tasks = await loadTasks();
      renderTasks(state.tasks);
    }
  } catch (error) {
    setListState('tarefas', error instanceof Error ? error.message : 'Erro ao carregar tarefas.', 'error');
  }

  try {
    if (['dashboard', 'registros', 'relatorios'].includes(activePage)) {
      state.records = await loadRecords();
      renderRecords(state.records);
      if (activePage === 'registros') {
        populateRetiroFilter(state.records);
        renderDonutChart(state.records);
      }
    }
  } catch (error) {
    setListState('registros', error instanceof Error ? error.message : 'Erro ao carregar registros.', 'error');
  }

  try {
    if (['dashboard', 'chamados'].includes(activePage)) {
      state.calls = await loadCalls();
      renderCalls(state.calls);
    }
  } catch (error) {
    setListState('chamados', error instanceof Error ? error.message : 'Listagem disponível para o time de infraestrutura.', 'error');
  }

  try {
    if (['dashboard', 'tarefas'].includes(activePage)) {
      state.users = await loadUsers();
      if (activePage === 'dashboard') {
        renderActivity({ users: state.users });
      }
      if (activePage === 'tarefas') {
        dashboardSourceState = state;
        dashboardState = state;
        renderTasks(state.tasks);
        renderTaskCapatazOptions();
      }
    }
  } catch {
    if (activePage === 'tarefas') {
      renderTaskCapatazOptions();
    }
    renderActivity({ users: [] });
  }

  dashboardSourceState = state;
  dashboardState = state;

  if (activePage === 'dashboard') {
    applyDashboardFilters();
    return;
  }

  updateMetrics(state);
}

// ─── Setup: navegação lateral ─────────────────────────────────────────────────

/** Inicializa o comportamento de acordeão dos grupos de navegação lateral. */
function setupSidebarGroups() {
  document.querySelectorAll('[data-nav-group]').forEach((group) => {
    const trigger = group.querySelector('[data-nav-group-trigger]');
    const items = group.querySelector('[data-nav-group-items]');

    trigger?.addEventListener('click', () => {
      const isOpen = group.classList.toggle('desktop-nav-group--open');
      trigger.setAttribute('aria-expanded', String(isOpen));
      if (items) {
        items.hidden = !isOpen;
      }
    });
  });
}

// ─── Setup: drawer de detalhe ─────────────────────────────────────────────────

/**
 * Conecta cliques e teclas nos cards clicáveis ao drawer de detalhe.
 * Usa delegação de eventos para suportar cards adicionados dinamicamente.
 */
function setupDetailCards() {
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }

    const card = event.target.closest('[data-detail-card]');
    if (card) {
      openDetail(card.dataset.detailCard);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeDetail();
      return;
    }

    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }

    if (!(event.target instanceof Element)) {
      return;
    }

    const card = event.target.closest('[data-detail-card]');
    if (card) {
      event.preventDefault();
      openDetail(card.dataset.detailCard);
    }
  });

  document.querySelector('[data-close-detail]')?.addEventListener('click', closeDetail);
}

// ─── Setup: filtros ───────────────────────────────────────────────────────────

/**
 * Conecta os formulários de filtro de tarefas e registros.
 * O filtro de retiro é aplicado client-side para não exigir novo endpoint.
 * Status e prioridade de tarefas também são filtrados localmente para
 * combinar com busca por texto sem roundtrip adicional.
 */
function setupFilters() {
  const taskFilters = document.querySelector('[data-task-filters]');
  const recordFilters = document.querySelector('[data-record-filters]');

  taskFilters?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const params = new URLSearchParams(new FormData(taskFilters));
    const localSearch = params.get('busca') || '';
    const localStatus = params.get('status_tarefa') || '';
    const localPriority = params.get('prioridade') || '';
    params.delete('busca');
    params.delete('status_tarefa');
    params.delete('prioridade');
    [...params.entries()].forEach(([key, value]) => {
      if (!value) params.delete(key);
    });
    const tasks = (await loadTasks(params)).filter((task) => (
      (!localStatus || task.status_tarefa === localStatus)
      && (!localPriority || task.prioridade === localPriority)
      && matchesSearch([
        task.titulo,
        task.descricao,
        task.prioridade,
        task.status_tarefa,
        findTaskResponsible(task)?.nome,
      ], localSearch)
    ));
    dashboardState = { ...dashboardState, tasks };
    renderTasks(tasks);
  });

  taskFilters?.addEventListener('reset', () => {
    window.setTimeout(async () => {
      const tasks = await loadTasks();
      dashboardState = { ...dashboardState, tasks };
      renderTasks(tasks);
    }, 0);
  });

  recordFilters?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const params = new URLSearchParams(new FormData(recordFilters));
    const retiroFilter = params.get('retiro') || '';
    params.delete('retiro');
    [...params.entries()].forEach(([key, value]) => {
      if (!value) params.delete(key);
    });
    let records = await loadRecords(params);
    if (retiroFilter) {
      records = records.filter((r) => (getRecordRetiro(r) || '') === retiroFilter);
    }
    dashboardState = { ...dashboardState, records };
    renderRecords(records);
    updateRecordMetrics(records);
    renderDonutChart(records);
  });

  recordFilters?.addEventListener('reset', () => {
    window.setTimeout(async () => {
      const records = await loadRecords();
      dashboardState = { ...dashboardState, records };
      renderRecords(records);
      updateRecordMetrics(records);
      populateRetiroFilter(records);
      renderDonutChart(records);
    }, 0);
  });
}

// ─── Setup: ferramentas do dashboard ─────────────────────────────────────────

/** Conecta busca e escopo do dashboard para filtrar em tempo real. */
function setupDashboardTools() {
  const tools = document.querySelector('[data-dashboard-tools]');

  tools?.addEventListener('input', applyDashboardFilters);
  tools?.addEventListener('change', applyDashboardFilters);
  tools?.addEventListener('submit', (event) => {
    event.preventDefault();
    applyDashboardFilters();
  });
}

// ─── Setup: exportação ────────────────────────────────────────────────────────

/**
 * Dispara o download de registros em CSV ou Excel.
 * Usa `fetch` direto (não `apiFetch`) pois a resposta é binária (Blob),
 * não JSON — o wrapper de apiFetch não suporta este caso.
 * @param {'csv'|'excel'} format
 */
async function exportRecords(format) {
  const form = document.querySelector('[data-record-filters]');
  const dataInicio = form?.querySelector('[name="data_inicio"]')?.value || '';
  const dataFim = form?.querySelector('[name="data_fim"]')?.value || '';

  const params = new URLSearchParams({ formato: format });
  if (dataInicio) params.set('data_inicio', dataInicio);
  if (dataFim) params.set('data_fim', dataFim);

  const response = await fetch(`/api/registros/exportacao?${params}`, {
    headers: { 'x-usuario-id': user?.id || '' },
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.erro || `Erro ao exportar (HTTP ${response.status}).`);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const cd = response.headers.get('Content-Disposition') || '';
  const match = cd.match(/filename="([^"]+)"/);
  anchor.href = url;
  anchor.download = match ? match[1] : `pecsync-registros.${format === 'excel' ? 'xlsx' : 'csv'}`;
  anchor.click();
  URL.revokeObjectURL(url);
}

/** Conecta os botões de exportação CSV/Excel. */
function setupExports() {
  document.querySelectorAll('[data-export-format]').forEach((button) => {
    button.addEventListener('click', async () => {
      const originalContent = button.innerHTML;
      button.disabled = true;
      button.textContent = 'Exportando...';
      const msgEl = button.closest('[data-export-strip-wrap]')?.querySelector('[data-export-message]');
      if (msgEl) msgEl.textContent = '';

      try {
        await exportRecords(button.dataset.exportFormat);
      } catch (error) {
        if (msgEl) {
          msgEl.textContent = error instanceof Error ? error.message : 'Erro ao exportar.';
        }
      } finally {
        button.disabled = false;
        button.innerHTML = originalContent;
      }
    });
  });
}

// ─── Setup: formulário de tarefa ──────────────────────────────────────────────

/** @param {string} message @param {'info'|'error'|'success'} [type] */
function setTaskFormMessage(message, type = 'info') {
  const target = document.querySelector('[data-task-form-message]');

  if (!target) {
    return;
  }

  target.hidden = false;
  target.textContent = message;
  target.dataset.type = type;
}

function clearTaskFormMessage() {
  const target = document.querySelector('[data-task-form-message]');

  if (!target) {
    return;
  }

  target.hidden = true;
  target.textContent = '';
  delete target.dataset.type;
}

/**
 * Abre o modal de criação/edição de tarefa.
 * Quando `taskToEdit` é passado, preenche os campos com os valores existentes.
 * @param {object|null} [taskToEdit]
 */
function openTaskForm(taskToEdit = null) {
  const modal = document.querySelector('[data-task-modal]');
  if (!modal) return;

  const form = modal.querySelector('[data-task-form]');
  const kicker = modal.querySelector('[data-task-form-kicker]');
  const title = modal.querySelector('[data-task-form-title]');
  const submitBtn = modal.querySelector('[data-task-form-submit]');

  renderTaskCapatazOptions();
  clearTaskFormMessage();
  form?.reset();

  if (taskToEdit) {
    if (kicker) kicker.textContent = 'Editar designação';
    if (title) title.textContent = 'Editar tarefa';
    if (submitBtn) submitBtn.textContent = 'Salvar alterações';
    if (form) {
      form.dataset.editId = taskToEdit.id;
      form.querySelector('[data-task-id-field]').value = taskToEdit.id;
      form.querySelector('[name="titulo"]').value = taskToEdit.titulo || '';
      form.querySelector('[name="descricao"]').value = taskToEdit.descricao || '';
      form.querySelector('[name="data_tarefa"]').value = taskToEdit.data_tarefa?.slice(0, 10) || '';
      form.querySelector('[name="prioridade"]').value = taskToEdit.prioridade || 'media';
      form.querySelector('[name="recorrencia"]').value = taskToEdit.recorrencia || 'unica';
      form.querySelector('[name="status_tarefa"]').value = taskToEdit.status_tarefa || 'pendente';

      const capatazSelect = form.querySelector('[data-task-capataz-select]');
      if (capatazSelect && taskToEdit.retiro_id) {
        const matchingOption = [...capatazSelect.options].find((o) => o.dataset.retiroId === taskToEdit.retiro_id);
        if (matchingOption) capatazSelect.value = matchingOption.value;
      }
    }
  } else {
    if (kicker) kicker.textContent = 'Designação de campo';
    if (title) title.textContent = 'Nova tarefa para capataz';
    if (submitBtn) submitBtn.textContent = 'Criar tarefa';
    if (form) {
      delete form.dataset.editId;
      const idField = form.querySelector('[data-task-id-field]');
      if (idField) idField.value = '';
    }
  }

  modal.hidden = false;
  modal.querySelector('input[name="titulo"]')?.focus();
}

function closeTaskForm() {
  const modal = document.querySelector('[data-task-modal]');
  if (modal) modal.hidden = true;
}

/** ID da tarefa aguardando confirmação de exclusão. Nulo quando nenhuma modal está aberta. */
let pendingDeleteId = null;

/** @param {string} taskId @param {string} taskTitle */
function openDeleteConfirm(taskId, taskTitle) {
  const modal = document.querySelector('[data-delete-confirm-modal]');
  if (!modal) return;
  pendingDeleteId = taskId;
  const text = modal.querySelector('[data-delete-confirm-text]');
  if (text) text.textContent = `Excluir "${taskTitle}"? Esta ação não pode ser desfeita.`;
  modal.hidden = false;
}

function closeDeleteConfirm() {
  const modal = document.querySelector('[data-delete-confirm-modal]');
  if (modal) modal.hidden = true;
  pendingDeleteId = null;
}

/**
 * Lê o retiro_id da opção selecionada no select de capataz.
 * O retiro_id fica em `data-retiro-id` do `<option>` para evitar uma
 * requisição extra de lookup após a seleção do capataz.
 * @param {HTMLFormElement} form
 * @returns {string}
 */
function getSelectedTaskRetiroId(form) {
  const select = form.querySelector('[data-task-capataz-select]');
  const selectedOption = select?.selectedOptions?.[0];
  return selectedOption?.dataset.retiroId || '';
}

/** Recarrega e re-renderiza a lista de tarefas após criar ou editar. */
async function refreshTasksAfterCreate() {
  const tasks = await loadTasks();
  dashboardSourceState = { ...dashboardSourceState, tasks };
  dashboardState = { ...dashboardState, tasks };
  renderTasks(tasks);
}

/** Inicializa o modal de criação/edição e exclusão de tarefas. */
function setupTaskForm() {
  const modal = document.querySelector('[data-task-modal]');
  const form = document.querySelector('[data-task-form]');

  document.querySelector('[data-open-task-form]')?.addEventListener('click', () => openTaskForm());
  document.querySelectorAll('[data-close-task-form]').forEach((trigger) => {
    trigger.addEventListener('click', closeTaskForm);
  });

  modal?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeTaskForm();
  });

  document.querySelector('[data-delete-confirm-modal]')?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeDeleteConfirm();
  });

  document.querySelectorAll('[data-cancel-delete]').forEach((btn) => {
    btn.addEventListener('click', closeDeleteConfirm);
  });

  document.querySelector('[data-confirm-delete]')?.addEventListener('click', async () => {
    if (!pendingDeleteId) return;
    const btn = document.querySelector('[data-confirm-delete]');
    if (btn) btn.disabled = true;
    try {
      await deleteTask(pendingDeleteId);
      closeDeleteConfirm();
      await refreshTasksAfterCreate();
    } catch (error) {
      const text = document.querySelector('[data-delete-confirm-text]');
      if (text) text.textContent = error instanceof Error ? error.message : 'Erro ao excluir tarefa.';
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  // Delegação de eventos para editar/excluir — suporta lista renderizada dinamicamente.
  document.querySelector('[data-desktop-list="tarefas"]')?.addEventListener('click', (event) => {
    const editBtn = event.target.closest('[data-edit-task]');
    const deleteBtn = event.target.closest('[data-delete-task]');

    if (editBtn) {
      const taskIndex = Number(editBtn.dataset.taskIndex);
      const task = dashboardState.tasks[taskIndex] || dashboardSourceState.tasks.find((t) => t.id === editBtn.dataset.editTask);
      if (task) openTaskForm(task);
      return;
    }

    if (deleteBtn) {
      openDeleteConfirm(deleteBtn.dataset.deleteTask, deleteBtn.dataset.taskTitle || 'esta tarefa');
    }
  });

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!user?.id) {
      setTaskFormMessage('Sessão inválida. Entre novamente.', 'error');
      return;
    }

    const formData = new FormData(form);
    const editId = form.dataset.editId || '';
    const retiroId = editId ? (formData.get('retiro_id') || getSelectedTaskRetiroId(form)) : getSelectedTaskRetiroId(form);

    if (!editId && !retiroId) {
      setTaskFormMessage('Selecione um capataz com retiro vinculado.', 'error');
      return;
    }

    const titulo = String(formData.get('titulo') || '').trim();
    const descricao = String(formData.get('descricao') || '').trim();

    const payload = {
      titulo,
      descricao: descricao || undefined,
      data_tarefa: String(formData.get('data_tarefa') || ''),
      prioridade: String(formData.get('prioridade') || 'media'),
      recorrencia: String(formData.get('recorrencia') || 'unica'),
      status_tarefa: String(formData.get('status_tarefa') || 'pendente'),
    };

    if (!editId) {
      payload.criado_por = user.id;
      payload.retiro_id = retiroId;
    }

    const submitButton = form.querySelector('[data-task-form-submit]');
    submitButton?.setAttribute('disabled', 'true');
    setTaskFormMessage(editId ? 'Salvando alterações...' : 'Criando tarefa...', 'info');

    try {
      if (editId) {
        await updateTask(editId, payload);
      } else {
        await createTask(payload);
      }
      await refreshTasksAfterCreate();
      form.reset();
      setTaskFormMessage(editId ? 'Tarefa atualizada.' : 'Tarefa criada e enviada para o capataz.', 'success');
      window.setTimeout(closeTaskForm, 700);
    } catch (error) {
      setTaskFormMessage(error instanceof Error ? error.message : 'Não foi possível salvar a tarefa.', 'error');
    } finally {
      submitButton?.removeAttribute('disabled');
    }
  });
}

// ─── Setup: tema ──────────────────────────────────────────────────────────────

/**
 * Aplica o tema ao documento e sincroniza os botões de seleção.
 * Tema fica no localStorage (preferência de dispositivo, não de sessão).
 * @param {'light'|'dark'} theme
 */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
  document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
    btn.classList.toggle('desktop-theme-option--active', btn.dataset.themeChoice === theme);
  });
}

/** Conecta os botões de alternância de tema via delegação de eventos. */
function setupThemeToggle() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-theme-choice]');
    if (!btn) return;
    const theme = btn.dataset.themeChoice;
    localStorage.setItem('pecsync-theme', theme);
    applyTheme(theme);
  });
}

// ─── Init ─────────────────────────────────────────────────────────────────────

applyTheme(localStorage.getItem('pecsync-theme') || 'light');
updateUserHeader();

setText('[data-desktop-clock]', new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date()));
const dateFmt = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
setText('[data-desktop-clock-full]', dateFmt.charAt(0).toUpperCase() + dateFmt.slice(1));

document.querySelectorAll('[data-logout]').forEach((button) => {
  button.addEventListener('click', logout);
});

setupSidebarGroups();
setupDetailCards();
setupFilters();
setupDashboardTools();
setupProfilePhoto();
setupExports();
setupTaskForm();
setupThemeToggle();
loadDesktopData();
