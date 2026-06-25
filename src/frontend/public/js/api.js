/**
 * Camada de transporte HTTP da aplicação.
 *
 * Todas as chamadas à API passam por `apiFetch`, que normaliza headers,
 * serializa JSON automaticamente e lança erros com mensagem legível.
 * Isso centraliza o tratamento de erros e evita boilerplate em cada módulo.
 */

import {
  clearSession,
  getAccessToken,
  storeAccessToken,
} from './session.js';

const JSON_CONTENT_TYPE = 'application/json';
const REFRESH_ENDPOINT = '/api/refresh';
let refreshPromise = null;

function redirectToLogin() {
  clearSession();

  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
}

async function notificarAccessTokenAtualizado(accessTokenAnterior, accessTokenAtual) {
  if (!('serviceWorker' in navigator)) {
    return;
  }

  const registro = await navigator.serviceWorker.getRegistration('/');
  const worker = navigator.serviceWorker.controller || registro?.active;

  if (!worker) {
    return;
  }

  await new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    const timeout = window.setTimeout(() => {
      reject(new Error('Service Worker nao confirmou a atualizacao do token.'));
    }, 2000);

    channel.port1.onmessage = (event) => {
      window.clearTimeout(timeout);
      if (event.data?.ok === false) {
        reject(new Error('Nao foi possivel atualizar o token da fila offline.'));
        return;
      }
      resolve();
    };

    worker.postMessage({
      type: 'AUTH_TOKEN_UPDATED',
      previousAuthorization: accessTokenAnterior ? `Bearer ${accessTokenAnterior}` : null,
      authorization: `Bearer ${accessTokenAtual}`,
    }, [channel.port2]);
  });
}

async function solicitarNovoAccessToken() {
  const accessTokenAnterior = getAccessToken();
  const response = await fetch(REFRESH_ENDPOINT, {
    method: 'POST',
    credentials: 'same-origin',
  });
  const data = await parseResponseBody(response);

  if (!response.ok) {
    redirectToLogin();
    throw new Error(resolveErrorMessage(data, 'Sessao expirada. Entre novamente.'));
  }

  const accessToken = data?.accessToken || data?.token;
  if (!accessToken) {
    redirectToLogin();
    throw new Error('Resposta de renovacao de sessao invalida.');
  }

  storeAccessToken(accessToken);
  await notificarAccessTokenAtualizado(accessTokenAnterior, accessToken);
  return accessToken;
}

export function renovarAccessToken() {
  if (!refreshPromise) {
    refreshPromise = solicitarNovoAccessToken()
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

/**
 * Retorna true para objetos simples que devem ser serializados como JSON.
 * FormData é excluído para que o browser defina o Content-Type correto
 * (multipart/form-data com boundary).
 * @param {unknown} value
 * @returns {boolean}
 */
function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !(value instanceof FormData);
}

/**
 * Desserializa o corpo da resposta conforme o Content-Type retornado.
 * Retorna null em respostas 204 (sem conteúdo).
 * @param {Response} response
 * @returns {Promise<unknown>}
 */
async function parseResponseBody(response) {
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';

  if (contentType.includes(JSON_CONTENT_TYPE)) {
    return response.json();
  }

  return response.text();
}

/**
 * Extrai uma mensagem de erro legível do corpo da resposta.
 * A API usa o campo `erro`; `error` e `message` cobrem variações externas.
 * @param {unknown} data
 * @param {string} fallbackMessage
 * @returns {string}
 */
function resolveErrorMessage(data, fallbackMessage) {
  if (!data) {
    return fallbackMessage;
  }

  if (typeof data === 'string') {
    return data || fallbackMessage;
  }

  return data.erro || data.error || data.message || fallbackMessage;
}

/**
 * Realiza uma requisição HTTP com tratamento de erros centralizado.
 * Serializa automaticamente objetos como JSON e lança um Error descritivo
 * em caso de resposta não-ok.
 * @param {string} url
 * @param {RequestInit & { body?: unknown }} [options]
 * @returns {Promise<unknown>}
 */
export async function apiFetch(url, options = {}) {
  const baseHeaders = new Headers(options.headers || {});
  const hasExplicitAuthorization = baseHeaders.has('authorization');
  const requestOptions = { ...options };

  if (isPlainObject(options.body)) {
    baseHeaders.set('content-type', JSON_CONTENT_TYPE);
    requestOptions.body = JSON.stringify(options.body);
  }

  const executarRequisicao = (accessToken = getAccessToken()) => {
    const headers = new Headers(baseHeaders);

    if (accessToken && !hasExplicitAuthorization) {
      headers.set('Authorization', `Bearer ${accessToken}`);
    }

    return fetch(url, { ...requestOptions, headers });
  };

  let response = await executarRequisicao();
  const pathname = new URL(url, window.location.origin).pathname;
  const podeRenovar =
    response.status === 401 &&
    !hasExplicitAuthorization &&
    pathname !== '/api/login' &&
    pathname !== REFRESH_ENDPOINT;

  if (podeRenovar) {
    const accessToken = await renovarAccessToken();
    response = await executarRequisicao(accessToken);
  }

  const data = await parseResponseBody(response);

  if (!response.ok) {
    throw new Error(resolveErrorMessage(data, `Erro HTTP ${response.status}`));
  }

  return data;
}

/**
 * Converte os campos de um formulário HTML em um objeto simples.
 * Útil para construir payloads de API a partir de `<form>`.
 * @param {HTMLFormElement} form
 * @returns {Record<string, FormDataEntryValue>}
 */
export function getFormDataAsObject(form) {
  return Object.fromEntries(new FormData(form).entries());
}
