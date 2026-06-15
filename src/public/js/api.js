/**
 * Camada de transporte HTTP da aplicação.
 *
 * Todas as chamadas à API passam por `apiFetch`, que normaliza headers,
 * serializa JSON automaticamente e lança erros com mensagem legível.
 * Isso centraliza o tratamento de erros e evita boilerplate em cada módulo.
 */

const JSON_CONTENT_TYPE = 'application/json';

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
  const headers = new Headers(options.headers || {});
  const requestOptions = { ...options, headers };

  if (isPlainObject(options.body)) {
    headers.set('content-type', JSON_CONTENT_TYPE);
    requestOptions.body = JSON.stringify(options.body);
  }

  const response = await fetch(url, requestOptions);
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
