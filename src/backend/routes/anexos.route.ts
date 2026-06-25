import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { UploadAnexoPayload } from '../models/anexo.model.js';
import { AnexosController } from '../controllers/anexos.controller.js';
import { AnexosService } from '../services/anexos.service.js';
import { autenticarJwt } from '../middlewares/autenticacao.middleware.js';

const tiposMidiaPermitidos = ['imagem', 'audio', 'video'];

const erroSchema = {
  type: 'object',
  properties: { erro: { type: 'string' } },
};

const bearerAuthSecurity = [{ bearerAuth: [] }];

// O limite de corpo da rota acomoda o overhead (~33%) do base64 sobre o limite
// binário de 25 MB definido no serviço para vídeos.
const UPLOAD_BODY_LIMIT = 40 * 1024 * 1024;

const uploadAnexoSchema = {
  description:
    'Recebe o conteúdo de um arquivo (imagem, áudio ou vídeo) em base64, grava no storage da aplicação e retorna os metadados ' +
    'no formato esperado pelos campos `anexo` de POST /api/registros e POST /api/chamados/anexos.\n\n' +
    'O upload é separado da criação do recurso para permitir fila offline de mídia no PWA.\n\n' +
    '**Requisitos Funcionais:** RF014, RF016\n\n' +
    '**Regras de Negócio:** RN06, RN18',
  tags: ['Anexos'],
  security: bearerAuthSecurity,
  body: {
    type: 'object',
    required: ['tipo_midia', 'nome_original', 'conteudo_base64'],
    properties: {
      tipo_midia: { type: 'string', enum: tiposMidiaPermitidos },
      nome_original: { type: 'string', minLength: 1, maxLength: 255 },
      conteudo_base64: { type: 'string', minLength: 1 },
    },
  },
  response: {
    201: {
      description: 'Anexo salvo com sucesso',
      type: 'object',
      properties: {
        mensagem: { type: 'string' },
        dados: {
          type: 'object',
          properties: {
            tipo_midia: { type: 'string', enum: tiposMidiaPermitidos },
            caminho_arquivo: { type: 'string' },
            nome_original: { type: 'string' },
            tamanho_bytes: { type: 'integer' },
          },
        },
      },
    },
    400: { description: 'Arquivo inválido ou acima do limite permitido', ...erroSchema },
  },
};

export function anexosRoutes(service: AnexosService): FastifyPluginAsync {
  return async (fastify: FastifyInstance) => {
    const controller = new AnexosController(service);

    fastify.post<{ Body: UploadAnexoPayload }>(
      '/api/anexos/upload',
      { schema: uploadAnexoSchema, bodyLimit: UPLOAD_BODY_LIMIT, preHandler: [autenticarJwt] },
      controller.uploadAnexoController,
    );
  };
}
