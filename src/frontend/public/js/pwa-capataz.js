// pwa-capataz.js
// Módulo de página para o PWA do capataz.
// Responsabilidades:
//   - Registrar o Service Worker
//   - Repassar o status da fila offline (SW) para mobile-app.js via eventos
//   - Acionar sincronização manual (botão do banner)
//
// Contrato com mobile-app.js (eventos da window):
//   'pecsync:queue-status' { detail: { pendentes } } → mobile-app.js atualiza
//     o contador local e o banner [data-sync-status] a partir da fila do SW.
//
// Contrato com o HTML (já fornecido pelo colega de front, em capataz-home.ejs):
//   [data-sync-status][data-sync-state] → banner .mobile-sync-banner
//   [data-sync-action] → botão "Sincronizar agora" dentro do banner

import { renovarAccessToken } from './api.js';

const SW_URL = '/sw.js';
const MOBILE_ROUTES = [
  '/app/mobile/capataz',
  '/app/mobile/capataz/manejo',
  '/app/mobile/capataz/tarefas',
  '/app/mobile/capataz/perfil',
  '/app/mobile/infra',
  '/app/mobile/infra/chamados',
  '/app/mobile/infra/perfil',
];

// ─── Registro do Service Worker ───────────────────────────────────────────────

async function registrarSW() {
  if (!('serviceWorker' in navigator)) return null;

  try {
    const registro = await navigator.serviceWorker.register(SW_URL, {
      scope: '/',
      updateViaCache: 'none',
    });
    registro.update().catch(() => {});
    return registro;
  } catch (err) {
    console.warn('[PWA] Falha ao registrar Service Worker:', err);
    return null;
  }
}

// ─── Repasse de status para mobile-app.js ─────────────────────────────────────

function notificarFila(pendentes) {
  window.dispatchEvent(new CustomEvent('pecsync:queue-status', { detail: { pendentes } }));
}

function notificarConexao(online) {
  window.dispatchEvent(new CustomEvent('pecsync:connection-status', { detail: { online } }));
}

function notificarErroSync(message) {
  window.dispatchEvent(new CustomEvent('pecsync:sync-error', { detail: { message } }));
}

// ─── Comunicação com o Service Worker ────────────────────────────────────────

async function enviarMensagemSW(message) {
  if (!('serviceWorker' in navigator)) {
    return false;
  }

  const registro = await navigator.serviceWorker.ready;
  const worker = navigator.serviceWorker.controller || registro.active || registro.waiting || registro.installing;

  if (!worker) {
    console.warn('[PWA] Service Worker ainda não está pronto para receber mensagens.');
    return false;
  }

  worker.postMessage(message);
  return true;
}

// ─── Sincronização manual ─────────────────────────────────────────────────────

export async function sincronizarAgora() {
  if (navigator.onLine) {
    await renovarAccessToken();
  }

  const sent = await enviarMensagemSW({ type: 'SYNC_NOW' });

  if (!sent) {
    return;
  }

  window.setTimeout(() => {
    enviarMensagemSW({ type: 'GET_STATUS' });
  }, 700);
}

function verificarConexaoAgora() {
  return enviarMensagemSW({ type: 'CHECK_CONNECTION' });
}

function informarEstadoConexaoAoSW(online) {
  return enviarMensagemSW({ type: 'CLIENT_CONNECTION_STATE', online });
}

async function handleManualSync(button) {
  const originalText = button.textContent;
  button.disabled = true;
  button.textContent = 'Sincronizando...';

  try {
    await sincronizarAgora();
  } catch (error) {
    notificarErroSync(error instanceof Error ? error.message : 'Nao foi possivel renovar a sessao.');
  } finally {
    window.setTimeout(() => {
      button.disabled = false;
      button.textContent = originalText || 'Sincronizar agora';
    }, 1200);
  }
}

async function preCacheMobileRoutes() {
  if (!navigator.onLine) {
    return;
  }

  await Promise.allSettled(
    MOBILE_ROUTES.map((route) => (
      fetch(route, {
        cache: 'reload',
        credentials: 'same-origin',
      })
    ))
  );
}

// ─── Inicialização ────────────────────────────────────────────────────────────

async function inicializar() {
  const registro = await registrarSW();
  if (!registro) return;
  let recarregouAposAtualizacao = false;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (recarregouAposAtualizacao) return;
    recarregouAposAtualizacao = true;
    window.location.reload();
  });

  // Escuta mensagens do SW (status da fila offline)
  navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data?.type === 'SYNC_STATUS') {
      notificarFila(event.data.pendentes);
    }
    if (event.data?.type === 'SYNC_COMPLETE') {
      window.dispatchEvent(new CustomEvent('pecsync:sync-complete'));
    }
    if (event.data?.type === 'CONNECTION_STATUS') {
      notificarConexao(Boolean(event.data.online));
    }
    if (event.data?.type === 'SYNC_ERROR') {
      notificarErroSync(event.data.message || 'Não foi possível sincronizar agora.');
    }
  });

  // Pede o status atual da fila assim que a página carrega
  navigator.serviceWorker.ready.then(() => {
    enviarMensagemSW({ type: 'GET_STATUS' });
    verificarConexaoAgora();
    preCacheMobileRoutes().catch((error) => {
      console.warn('[PWA] Falha ao preparar telas offline:', error);
    });
  });

  // Quando a conexão volta, só prepara as telas e atualiza o status.
  // A fila permanece pendente até o usuário tocar em "Sincronizar agora".
  window.addEventListener('online', () => {
    informarEstadoConexaoAoSW(true);
    preCacheMobileRoutes().catch((error) => {
      console.warn('[PWA] Falha ao preparar telas offline ao voltar online:', error);
    });
    enviarMensagemSW({ type: 'GET_STATUS' });
    verificarConexaoAgora();
  });

  window.addEventListener('offline', () => {
    notificarConexao(false);
    informarEstadoConexaoAoSW(false);
    enviarMensagemSW({ type: 'GET_STATUS' });
  });

  window.addEventListener('pecsync:app-network-state', (event) => {
    informarEstadoConexaoAoSW(Boolean(event.detail?.online));
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      registro.update().catch(() => {});
      verificarConexaoAgora();
    }
  });

  window.setInterval(() => {
    verificarConexaoAgora();
  }, 5000);

  // Botão de sync manual dentro do banner [data-sync-status]
  document.querySelector('[data-sync-action]')?.addEventListener('click', (event) => {
    handleManualSync(event.currentTarget);
  });
}

// Auto-inicializa quando o DOM estiver pronto
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inicializar);
} else {
  inicializar();
}
