// Tipos do fluxo de upload de anexos (evidências de registros e chamados).

export type TipoMidiaAnexo = 'imagem' | 'audio' | 'video';

// Payload recebido em POST /api/anexos/upload.
// O conteúdo chega em base64 para dispensar dependência de multipart nesta fase;
// o fluxo PWA reutilizará o mesmo contrato ao sincronizar blobs guardados offline.
export interface UploadAnexoPayload {
  tipo_midia: TipoMidiaAnexo;
  nome_original: string;
  conteudo_base64: string;
}

// Metadados devolvidos após a gravação do arquivo — exatamente o formato
// esperado pelo campo `anexo` de POST /api/registros e POST /api/chamados/anexos.
export interface AnexoSalvo {
  tipo_midia: TipoMidiaAnexo;
  caminho_arquivo: string;
  nome_original: string;
  tamanho_bytes: number;
}
