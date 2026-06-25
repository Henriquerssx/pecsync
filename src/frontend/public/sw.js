// PecSync Service Worker
// Responsabilidades:
//   1. Cachear os shells mobile e login operacional para carregamento offline
//   2. Interceptar mutações mobile offline → enfileirar no IndexedDB
//   3. Sincronizar a fila quando houver conexão

const CACHE_PREFIX = 'pecsync-';
const CACHE_NAME = 'pecsync-v55';

// Assets do shell do capataz — carregados no install para funcionar offline.
// Falhas individuais (arquivo ainda não existente) são ignoradas via allSettled.
const SHELL_ASSETS = [
  '/login',
  '/app/mobile/capataz',
  '/app/mobile/capataz/manejo',
  '/app/mobile/capataz/tarefas',
  '/app/mobile/capataz/perfil',
  '/app/mobile/infra',
  '/app/mobile/infra/chamados',
  '/app/mobile/infra/perfil',
  '/login/capataz',
  '/login/capataz?perfil=capataz',
  '/login/capataz?perfil=infraestrutura',
  '/manifest.json',
  '/css/tokens.css',
  '/css/base.css',
  '/css/components.css',
  '/css/mobile.css',
  '/js/mobile-app.js',
  '/js/pwa-capataz.js',
  '/js/api.js',
  '/js/auth.js',
  '/js/session.js',
  '/js/mobile-media.js',
  '/img/pecsync-logo-mark.png',
  '/img/pecsync-logo-mark-dark.png',
  '/img/auth-farm-background.jpg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

// ─── IndexedDB ────────────────────────────────────────────────────────────────

const DB_NAME    = 'pecsync-sync';
const DB_VERSION = 1;
const STORE      = 'fila_registros';
let clientReportsOffline = false;

const QUEUED_MUTATIONS = [
  { method: 'POST', pattern: /^\/api\/registros$/, resource: 'registros' },
  { method: 'POST', pattern: /^\/api\/chamados$/, resource: 'chamados' },
  { method: 'PATCH', pattern: /^\/api\/chamados\/[^/]+\/status$/, resource: 'chamados' },
  { method: 'PATCH', pattern: /^\/api\/chamados\/[^/]+\/prioridade$/, resource: 'chamados' },
  { method: 'PUT', pattern: /^\/api\/tarefas\/[^/]+$/, resource: 'tarefas' },
];

function isShellAsset(pathname) {
  return SHELL_ASSETS.some((asset) => {
    const assetUrl = new URL(asset, self.location.origin);
    return assetUrl.pathname === pathname;
  });
}

function resolveNavigationFallback(pathname) {
  if (pathname.startsWith('/app/mobile/infra')) return '/app/mobile/infra';
  if (pathname.startsWith('/app/mobile/capataz')) return '/app/mobile/capataz';
  if (pathname.startsWith('/login/capataz')) return '/login/capataz';
  if (pathname === '/' || pathname.startsWith('/login')) return '/login';
  return '/app/mobile/capataz';
}

function getQueuedMutation(request, pathname) {
  return QUEUED_MUTATIONS.find((route) => (
    route.method === request.method && route.pattern.test(pathname)
  ));
}

function isCacheableApiGet(pathname) {
  return (
    pathname === '/api/tarefas' ||
    pathname === '/api/registros' ||
    pathname === '/api/chamados' ||
    pathname === '/api/retiros' ||
    /^\/api\/chamados\/[^/]+$/.test(pathname)
  );
}

function isApiCollectionGet(pathname) {
  return (
    pathname === '/api/tarefas' ||
    pathname === '/api/registros' ||
    pathname === '/api/chamados' ||
    pathname === '/api/retiros'
  );
}

async function cacheShellAssets(cache) {
  await Promise.allSettled(
    SHELL_ASSETS.map(async (url) => {
      const request = new Request(new URL(url, self.location.origin), { cache: 'reload' });
      const response = await fetch(request);

      if (response.ok && !response.redirected) {
        await cache.put(url, response.clone());
      }
    })
  );
}

function isMobileNavigation(pathname) {
  return pathname.startsWith('/app/mobile/capataz') || pathname.startsWith('/app/mobile/infra');
}

function shouldNotifyOffline(error) {
  return error?.name !== 'AbortError';
}

async function matchCachedShell(request, url) {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;

  if (request.mode === 'navigate') {
    return caches.match(resolveNavigationFallback(url.pathname), { ignoreSearch: true });
  }

  return null;
}

function abrirDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      // client_uuid é a chave — garante que o mesmo registro não entre duas vezes na fila
      req.result.createObjectStore(STORE, { keyPath: 'client_uuid' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror   = () => reject(req.error);
  });
}

async function enfileirar(payload) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(payload);
    tx.oncomplete = resolve;
    tx.onerror    = () => reject(tx.error);
  });
}

async function listarFila() {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror   = () => reject(req.error);
  });
}

function isRegistroQueueItem(item) {
  return item.resource === 'registros' || (!item.resource && item.tipo);
}

function toRegistroPayload(item) {
  return item.body ?? item;
}

async function removerDaFila(uuids) {
  if (!uuids.length) return;
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx    = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    uuids.forEach(uuid => store.delete(uuid));
    tx.oncomplete = resolve;
    tx.onerror    = () => reject(tx.error);
  });
}

async function atualizarAutorizacaoFila(previousAuthorization, authorization) {
  if (!authorization) {
    return;
  }

  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    const request = store.getAll();

    request.onsuccess = () => {
      request.result
        .filter((item) => (
          previousAuthorization
            ? item.authorization === previousAuthorization || !item.authorization
            : !item.authorization
        ))
        .forEach((item) => store.put({ ...item, authorization }));
    };
    request.onerror = () => reject(request.error);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

// ─── Notificação para a página ────────────────────────────────────────────────

async function notificarClientes() {
  const fila    = await listarFila();
  const clients = await self.clients.matchAll({ type: 'window' });
  const msg     = { type: 'SYNC_STATUS', pendentes: fila.length };
  clients.forEach(c => c.postMessage(msg));
}

async function notificarConexao(online) {
  const clients = await self.clients.matchAll({ type: 'window' });
  clients.forEach(c => c.postMessage({ type: 'CONNECTION_STATUS', online }));
}

async function notificarErroSync(message) {
  const clients = await self.clients.matchAll({ type: 'window' });
  clients.forEach(c => c.postMessage({ type: 'SYNC_ERROR', message }));
}

async function verificarConexao() {
  try {
    const response = await fetch(`/api/health?__pwa_probe=${Date.now()}`, {
      method: 'HEAD',
      cache: 'no-store',
    });
    const online = response.ok;
    if (online) {
      clientReportsOffline = false;
    }
    await notificarConexao(online);
    return true;
  } catch {
    await notificarConexao(false);
    return false;
  }
}

async function getErroResposta(response) {
  try {
    const data = await response.clone().json();
    return data.erro || data.error || data.message || `Erro HTTP ${response.status}`;
  } catch {
    return `Erro HTTP ${response.status}`;
  }
}

function getReplayBody(item) {
  const body = { ...(item.body || {}) };
  delete body.client_uuid;
  return body;
}

function getReplayHeaders(authorization) {
  const headers = { 'Content-Type': 'application/json' };

  if (authorization) {
    headers.Authorization = authorization;
  }

  return headers;
}

function agruparPorAutorizacao(items) {
  const grupos = new Map();

  items.forEach((item) => {
    const authorization = item.authorization || '';
    const grupo = grupos.get(authorization) || [];
    grupo.push(item);
    grupos.set(authorization, grupo);
  });

  return grupos;
}

// ─── Sincronização com o backend ──────────────────────────────────────────────

async function sincronizar() {
  const fila = await listarFila();
  if (!fila.length) {
    await notificarClientes();
    return true;
  }

  try {
    const registros = fila.filter(isRegistroQueueItem);
    const outrasMutacoes = fila.filter(item => !isRegistroQueueItem(item));
    const removidos = [];

    for (const [authorization, registrosDoUsuario] of agruparPorAutorizacao(registros)) {
      const res = await fetch('/api/sync/deltas', {
        method: 'POST',
        headers: getReplayHeaders(authorization),
        body: JSON.stringify({ eventos: registrosDoUsuario.map(toRegistroPayload) }),
      });

      if (!res.ok) {
        await notificarErroSync(await getErroResposta(res));
        return false;
      }

      // 200 = servidor processou tudo (accepted + skipped estão no servidor)
      removidos.push(...registrosDoUsuario.map(e => e.client_uuid));
    }

    for (const item of outrasMutacoes) {
      const res = await fetch(item.url, {
        method: item.method,
        headers: getReplayHeaders(item.authorization),
        body: JSON.stringify(getReplayBody(item)),
      });

      if (!res.ok) {
        await notificarErroSync(await getErroResposta(res));
        return false;
      }
      removidos.push(item.client_uuid);
    }

    await removerDaFila(removidos);
    await notificarConexao(true);
    await notificarClientes();
    return true;
  } catch (error) {
    // Ainda offline — a fila persiste para a próxima tentativa
    if (shouldNotifyOffline(error)) {
      await notificarConexao(false);
    }
    await notificarErroSync('Sem conexão com o servidor. Tente novamente quando estiver online.');
    return false;
  }
}

async function enfileirarMutacaoOffline(request, route, url) {
  const payload = await request.json();
  if (!payload.client_uuid) {
    payload.client_uuid = crypto.randomUUID();
  }
  if (route.resource === 'registros') {
    payload.sincronizado = false;
  }

  await enfileirar({
    client_uuid: payload.client_uuid,
    resource: route.resource,
    method: request.method,
    url: url.pathname,
    body: payload,
    authorization: request.headers.get('Authorization'),
    created_at: new Date().toISOString(),
  });
  await notificarClientes();

  const isRegistro = url.pathname === '/api/registros';
  const isTarefa = route.resource === 'tarefas';

  return new Response(
    JSON.stringify({
      offline:   true,
      mensagem:  isRegistro
        ? 'Registro salvo localmente. Será enviado quando você sincronizar.'
        : isTarefa
          ? 'Tarefa atualizada localmente. Será enviada quando você sincronizar.'
          : 'Chamado salvo localmente. Será enviado quando você sincronizar.',
      client_uuid: payload.client_uuid,
    }),
    { status: 202, headers: { 'Content-Type': 'application/json' } }
  );
}

// ─── Ciclo de vida do SW ──────────────────────────────────────────────────────

self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      self.skipWaiting(),
      caches.open(CACHE_NAME).then(cache => cacheShellAssets(cache)),
    ])
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      // Remove caches PecSync antigos e preserva caches de outros escopos.
      caches.keys().then(keys =>
        Promise.all(keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map(k => caches.delete(k)))
      ),
    ])
  );
});

// ─── Interceptação de fetch ───────────────────────────────────────────────────

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  const queuedMutation = getQueuedMutation(request, url.pathname);
  if (queuedMutation) {
    event.respondWith(handleMutationOffline(request, queuedMutation, url));
    return;
  }

  // GET → cache-first para o shell, network-first para o restante
  if (request.method === 'GET') {
    event.respondWith(
      handleGet(request, url)
    );
  }
});

async function handleGet(request, url) {
  if (request.mode === 'navigate' && isMobileNavigation(url.pathname)) {
    try {
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
        await notificarConexao(true);
      }
      return response;
    } catch (error) {
      if (shouldNotifyOffline(error)) {
        await notificarConexao(false);
      }
      const cached = await matchCachedShell(request, url);
      if (cached) return cached;

      return new Response('Tela indisponível offline. Abra esta aba uma vez online para salvá-la no aparelho.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }
  }

  if (isCacheableApiGet(url.pathname)) {
    try {
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
        await notificarConexao(true);
      }
      return response;
    } catch (error) {
      if (shouldNotifyOffline(error)) {
        await notificarConexao(false);
      }
      const cached = await caches.match(request) || await caches.match(request, { ignoreSearch: true });
      if (cached) return cached;
      if (!isApiCollectionGet(url.pathname)) {
        return new Response(JSON.stringify({ erro: 'Dados indisponiveis offline.' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ mensagem: 'Dados indisponiveis offline.', dados: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  if (isShellAsset(url.pathname)) {
    try {
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
        await notificarConexao(true);
      }
      return response;
    } catch {
      const cached = await matchCachedShell(request, url);
      if (cached) return cached;
      throw new Error('Sem conexão e recurso não disponível em cache.');
    }
  }

  return fetch(request).then(res => {
    // Atualiza o cache do shell com a versão mais recente
    if (res.ok && isShellAsset(url.pathname)) {
      caches.open(CACHE_NAME).then(c => c.put(request, res.clone()));
    }
    notificarConexao(true);
    return res;
  }).catch(async () => {
    const cached = await matchCachedShell(request, url);
    if (cached) return cached;

    throw new Error('Sem conexão e recurso não disponível em cache.');
  });
}

async function handleMutationOffline(request, route, url) {
  if (clientReportsOffline) {
    await notificarConexao(false);
    return enfileirarMutacaoOffline(request, route, url);
  }

  try {
    // Tenta a rede primeiro
    const response = await fetch(request.clone());
    await notificarConexao(true);
    return response;
  } catch (error) {
    if (shouldNotifyOffline(error)) {
      await notificarConexao(false);
    }
    return enfileirarMutacaoOffline(request, route, url);
  }
}

// ─── Mensagens da página (sync manual via botão) ──────────────────────────────

self.addEventListener('message', (event) => {
  if (event.data?.type === 'AUTH_TOKEN_UPDATED') {
    event.waitUntil(
      atualizarAutorizacaoFila(
        event.data.previousAuthorization,
        event.data.authorization,
      )
        .then(() => {
          event.ports[0]?.postMessage({ type: 'AUTH_TOKEN_UPDATED', ok: true });
        })
        .catch(() => {
          event.ports[0]?.postMessage({ type: 'AUTH_TOKEN_UPDATED', ok: false });
        })
    );
  }
  if (event.data?.type === 'SYNC_NOW') {
    event.waitUntil(
      sincronizar().then(async (ok) => {
        if (!ok) {
          await notificarClientes();
          return;
        }
        const clients = await self.clients.matchAll({ type: 'window' });
        clients.forEach(c => c.postMessage({ type: 'SYNC_COMPLETE' }));
      })
    );
  }
  if (event.data?.type === 'GET_STATUS') {
    event.waitUntil(notificarClientes());
  }
  if (event.data?.type === 'CHECK_CONNECTION') {
    event.waitUntil(verificarConexao());
  }
  if (event.data?.type === 'CLIENT_CONNECTION_STATE') {
    clientReportsOffline = event.data.online === false;
    if (clientReportsOffline) {
      event.waitUntil(notificarConexao(false));
    }
  }
});
