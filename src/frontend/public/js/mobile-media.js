/*
 * PecSync — Utilitários de mídia da interface mobile.
 *
 * - Conversão de arquivos para base64 e upload via POST /api/anexos/upload;
 *
 * O upload é separado da criação do recurso (registro/chamado) de propósito:
 * o PWA poderá enfileirar blobs no IndexedDB e sincronizá-los depois,
 * reutilizando exatamente o mesmo contrato.
 */
import { apiFetch } from './api.js';

const UPLOAD_ENDPOINT = '/api/anexos/upload';

export function inferTipoMidia(mimeType) {
  if (typeof mimeType === 'string') {
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
  }
  return 'imagem';
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(`Não foi possível ler o arquivo "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

// Envia um File/Blob nomeado para o storage e devolve os metadados
// no formato esperado pelos campos `anexo` da API.
export async function uploadAnexo(file) {
  const tipoMidia = inferTipoMidia(file.type);
  const conteudoBase64 = await fileToBase64(file);

  const resposta = await apiFetch(UPLOAD_ENDPOINT, {
    method: 'POST',
    body: {
      tipo_midia: tipoMidia,
      nome_original: file.name,
      conteudo_base64: conteudoBase64,
    },
  });

  return resposta.dados;
}
