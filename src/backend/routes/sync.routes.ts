import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { SyncController } from '../controllers/sync.controller.js';
import { EventoSync, SyncService } from '../services/sync.service.js';
import { autenticarJwt } from '../middlewares/autenticacao.middleware.js';
import {
  registroBaseProperties,
  categoriaAnimalEnum,
  tipoTransferenciaEnum,
} from './registros.routes.js';

const erroSchema = {
  type: 'object',
  properties: { erro: { type: 'string' } },
};

const bearerAuthSecurity = [{ bearerAuth: [] }];

// A sincronização pode carregar vários registros de uma vez.
// O limite fica só nesta rota para não mexer no comportamento do resto da API.
const SYNC_BODY_LIMIT = 5 * 1024 * 1024;

// Schema de cada evento do lote — espelha o oneOf de criarRegistroSchema
// (POST /api/registros), exigindo também `client_uuid` para idempotência.
const eventoItemSchema = {
  type: 'object',
  oneOf: [
    {
      title: 'Nascimento',
      required: ['tipo', 'retiro_id', 'capataz_id', 'quantidade', 'categoria', 'client_uuid'],
      properties: {
        ...registroBaseProperties,
        tipo:      { type: 'string', enum: ['nascimento'] },
        categoria: { type: 'string', enum: ['bezerro', 'bezerra'] },
      },
    },
    {
      title: 'Morte',
      description: 'RN06: campo `observacao` e anexo são obrigatórios para registros de morte.',
      required: ['tipo', 'retiro_id', 'capataz_id', 'quantidade', 'categoria', 'motivo', 'observacao', 'anexo', 'client_uuid'],
      properties: {
        ...registroBaseProperties,
        tipo:       { type: 'string', enum: ['obito'] },
        categoria:  { type: 'string', enum: categoriaAnimalEnum },
        motivo:     { type: 'string', minLength: 1 },
        observacao: { type: 'string', minLength: 1 },
        anexo: {
          type: 'object',
          required: ['tipo_midia', 'caminho_arquivo', 'nome_original'],
          properties: {
            tipo_midia: { type: 'string', enum: ['imagem', 'video'] },
            caminho_arquivo: { type: 'string', minLength: 1 },
            nome_original: { type: 'string', minLength: 1 },
          },
        },
      },
    },
    {
      title: 'Transferência',
      description: 'RN08: `retiro_origem_id` e `retiro_destino_id` devem ser diferentes.',
      required: ['tipo', 'retiro_id', 'capataz_id', 'quantidade', 'tipo_transferencia', 'retiro_origem_id', 'categoria', 'transporte', 'client_uuid'],
      properties: {
        ...registroBaseProperties,
        tipo:               { type: 'string', enum: ['transferencia'] },
        tipo_transferencia: { type: 'string', enum: tipoTransferenciaEnum },
        retiro_origem_id:   { type: 'string', format: 'uuid' },
        retiro_destino_id:  { type: 'string', format: 'uuid' },
        categoria:          { type: 'string', enum: categoriaAnimalEnum },
        transporte:         { type: 'string', enum: ['Rodoviário', 'Estrada/Comitiva'] },
      },
    },
  ],
};

// POST /api/sync/deltas

const processarDeltasSchema = {
  description:
    'Recebe um lote de registros zootécnicos criados offline e os persiste de forma idempotente. ' +
    'Cada evento deve conter um `client_uuid` único gerado pelo cliente. ' +
    'Eventos com `client_uuid` já existente no banco são ignorados (skipped) sem erro.\n\n' +
    '**Requisitos Funcionais:** RF024\n\n' +
    '**Regras de Negócio:** RNF002',
  tags: ['Sync'],
  security: bearerAuthSecurity,
  body: {
    type: 'object',
    required: ['eventos'],
    properties: {
      eventos: {
        type: 'array',
        minItems: 1,
        items: eventoItemSchema,
      },
    },
  },
  response: {
    200: {
      description: 'Lote processado com sucesso',
      type: 'object',
      properties: {
        accepted:       { type: 'integer', description: 'Registros inseridos nesta sincronização' },
        skipped:        { type: 'integer', description: 'Registros ignorados por client_uuid duplicado' },
        accepted_uuids: { type: 'array', items: { type: 'string' }, description: 'client_uuids dos registros aceitos' },
      },
    },
    400: { description: 'Payload inválido ou violação de regra de negócio', ...erroSchema },
  },
};

// Registro de rotas

export function syncRoutes(service: SyncService): FastifyPluginAsync {
  return async (fastify: FastifyInstance) => {
    const controller = new SyncController(service);

    fastify.post<{ Body: { eventos: EventoSync[] } }>(
      '/api/sync/deltas',
      { schema: processarDeltasSchema, bodyLimit: SYNC_BODY_LIMIT, preHandler: [autenticarJwt] },
      controller.processarDeltasController,
    );
  };
}
