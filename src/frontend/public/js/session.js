/**
 * Gerenciamento de sessão do usuário autenticado.
 *
 * Usa sessionStorage como fonte principal da aba atual e localStorage como
 * fallback persistente para o PWA continuar abrindo quando o aparelho estiver
 * offline depois de fechar/reabrir o navegador.
 */

const STORAGE_USER_KEY = 'pecsync:user';
const STORAGE_PERMISSIONS_KEY = 'pecsync:permissions';
const STORAGE_ACCESS_TOKEN_KEY = 'pecsync:access-token';
const STORAGE_REFRESH_TOKEN_KEY = 'pecsync:refresh-token';

/** @type {Record<string, string>} */
const redirectsByRole = {
  gerente: '/app/desktop/gerente',
  supervisor: '/app/desktop/supervisor',
  capataz: '/app/mobile/capataz',
  infraestrutura: '/app/mobile/infra',
};

/**
 * Lê e desserializa um valor JSON do Web Storage informado.
 * Remove a chave se o valor estiver corrompido.
 * @param {Storage} storage
 * @param {string} key
 * @returns {unknown|null}
 */
function readStorage(storage, key) {
  const rawValue = storage.getItem(key);

  if (!rawValue) {
    return null;
  }

  try {
    return JSON.parse(rawValue);
  } catch {
    storage.removeItem(key);
    return null;
  }
}

function writeBothStorages(key, value) {
  const serialized = JSON.stringify(value);
  sessionStorage.setItem(key, serialized);
  localStorage.setItem(key, serialized);
}

function clearBothStorages(key) {
  sessionStorage.removeItem(key);
  localStorage.removeItem(key);
}

function readSessionWithPersistentFallback(key) {
  const sessionValue = readStorage(sessionStorage, key);
  if (sessionValue) {
    return sessionValue;
  }

  const persistentValue = readStorage(localStorage, key);
  if (persistentValue) {
    sessionStorage.setItem(key, JSON.stringify(persistentValue));
  }

  return persistentValue;
}

/** @returns {import('./types').Usuario|null} */
export function getCurrentUser() {
  return readSessionWithPersistentFallback(STORAGE_USER_KEY);
}

/** @returns {Record<string, boolean>} */
export function getCurrentPermissions() {
  return readSessionWithPersistentFallback(STORAGE_PERMISSIONS_KEY) || {};
}

/** @returns {string|null} */
export function getAccessToken() {
  return readSessionWithPersistentFallback(STORAGE_ACCESS_TOKEN_KEY);
}

/** @param {string} accessToken */
export function storeAccessToken(accessToken) {
  writeBothStorages(STORAGE_ACCESS_TOKEN_KEY, accessToken);
}

/** @returns {boolean} */
export function isAuthenticated() {
  return Boolean(getCurrentUser());
}

/**
 * Retorna o caminho de redirecionamento para um nível de acesso.
 * @param {string} role
 * @returns {string}
 */
export function getRedirectPath(role) {
  return redirectsByRole[role] || '/login';
}

/**
 * Persiste os dados retornados pelo endpoint de login.
 * @param {{ usuario: object, permissoes: object, token?: string, accessToken?: string }} loginResponse
 */
export function storeSession(loginResponse) {
  writeBothStorages(STORAGE_USER_KEY, loginResponse.usuario);
  writeBothStorages(STORAGE_PERMISSIONS_KEY, loginResponse.permissoes);

  const accessToken = loginResponse.accessToken || loginResponse.token;
  if (accessToken) {
    writeBothStorages(STORAGE_ACCESS_TOKEN_KEY, accessToken);
  }

  clearBothStorages(STORAGE_REFRESH_TOKEN_KEY);
}

/** Remove a sessão da aba atual e o fallback persistente do PWA. */
export function clearSession() {
  clearBothStorages(STORAGE_USER_KEY);
  clearBothStorages(STORAGE_PERMISSIONS_KEY);
  clearBothStorages(STORAGE_ACCESS_TOKEN_KEY);
  clearBothStorages(STORAGE_REFRESH_TOKEN_KEY);
}

/** Encerra a sessão e redireciona para a página de login. */
export function logout() {
  fetch('/api/logout', {
    method: 'POST',
    credentials: 'same-origin',
    keepalive: true,
  }).catch(() => {});
  clearSession();
  window.location.href = '/login';
}

/**
 * Verifica autenticação e nível de acesso.
 * Redireciona automaticamente se a sessão estiver ausente ou o perfil
 * não corresponder a nenhum dos papéis permitidos.
 * @param {string[]} allowedRoles - Lista de níveis aceitos nesta página.
 * @returns {import('./types').Usuario|null}
 */
export function requireAuth(allowedRoles = []) {
  const user = getCurrentUser();

  if (!user) {
    window.location.href = '/login';
    return null;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.nivel)) {
    window.location.href = getRedirectPath(user.nivel);
    return null;
  }

  return user;
}
