import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import {
  AtualizarPrioridadeChamadoPayload,
  AtualizarStatusChamadoPayload,
  BuscarChamadoParams,
  BuscarChamadoQuery,
  CriarAnexoChamadoPayload,
  CriarChamadoPayload,
  ListarChamadosQuery,
} from '../models/chamado.model.js';
import { ChamadosController } from '../controllers/chamados.controller.js';
import { ChamadosService } from '../services/chamados.service.js';
import { autenticarJwt, exigirPerfis } from '../middlewares/autenticacao.middleware.js';

const prioridadesPermitidas = ['baixa', 'media', 'alta'];
const statusChamadoPermitidos = ['aberto', 'em_andamento', 'concluido'];
const tiposMidiaPermitidos = ['imagem', 'video'];

const erroSchema = {
  type: 'object',
  properties: { erro: { type: 'string' } },
};

const bearerAuthSecurity = [{ bearerAuth: [] }];

const chamadoSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    aberto_por_id: { type: 'string', format: 'uuid' },
    retiro_id: { type: 'string', format: 'uuid' },
    titulo: { type: 'string' },
    descricao: { type: 'string' },
    prioridade: { type: 'string', enum: prioridadesPermitidas },
    status_chamado: { type: 'string', enum: statusChamadoPermitidos },
    criado_em: { type: 'string' },
  },
};

const respostaChamadoSchema = {
  type: 'object',
  properties: {
    mensagem: { type: 'string' },
    dados: chamadoSchema,
  },
};

const criarChamadoSchema = {
  description:
    'Abre um chamado de manutenção direcionado ao Time de Infraestrutura. Pode ser aberto por Supervisor, Gerente, membro do Time de Infraestrutura ou Capataz. Título e descrição são obrigatórios.\n\n' +
    '**Requisitos Funcionais:** RF015\n\n' +
    '**Regras de Negócio:** RN09\n\n' +
    '**Casos de Uso:** UC06',
  tags: ['Chamados'],
  security: bearerAuthSecurity,
  body: {
    type: 'object',
    required: ['aberto_por_id', 'retiro_id', 'titulo', 'descricao'],
    properties: {
      aberto_por_id: { type: 'string', format: 'uuid' },
      retiro_id: { type: 'string', format: 'uuid' },
      titulo: { type: 'string', minLength: 1 },
      descricao: { type: 'string', minLength: 1 },
      prioridade: { type: 'string', enum: prioridadesPermitidas },
    },
  },
  response: {
    201: { description: 'Chamado criado com sucesso', ...respostaChamadoSchema },
    400: { description: 'Dados inválidos ou violação de regra de negócio', ...erroSchema },
  },
};

const criarAnexoChamadoSchema = {
  description:
    'Vincula um arquivo complementar (imagem ou vídeo) a um chamado existente. O arquivo deve respeitar os formatos de mídia aceitos pela plataforma.\n\n' +
    '**Requisitos Funcionais:** RF016\n\n' +
    '**Regras de Negócio:** RN18\n\n' +
    '**Casos de Uso:** UC06',
  tags: ['Chamados'],
  security: bearerAuthSecurity,
  body: {
    type: 'object',
    required: ['chamado_id', 'tipo_midia', 'caminho_arquivo', 'nome_original'],
    properties: {
      chamado_id: { type: 'string', format: 'uuid' },
      tipo_midia: { type: 'string', enum: tiposMidiaPermitidos },
      caminho_arquivo: { type: 'string', minLength: 1 },
      nome_original: { type: 'string', minLength: 1 },
    },
  },
  response: {
    201: {
      description: 'Anexo criado com sucesso',
      type: 'object',
      properties: {
        mensagem: { type: 'string' },
        dados: { type: 'object', additionalProperties: true },
      },
    },
    400: { description: 'Dados inválidos ou violação de regra de negócio', ...erroSchema },
  },
};

const listarChamadosSchema = {
  description:
    'Lista chamados de manutenção. Infraestrutura visualiza a fila geral; solicitantes podem consultar apenas os chamados que abriram usando aberto_por_id igual ao usuario_id. Suporta filtro por status e ordenação por prioridade (maior urgência no topo).\n\n' +
    '**Requisitos Funcionais:** RF017, RF023\n\n' +
    '**Regras de Negócio:** RN10\n\n' +
    '**Casos de Uso:** UC07',
  tags: ['Chamados'],
  security: bearerAuthSecurity,
  querystring: {
    type: 'object',
    required: ['usuario_id'],
    properties: {
      usuario_id: { type: 'string', format: 'uuid' },
      status_chamado: { type: 'string', enum: statusChamadoPermitidos },
      aberto_por_id: { type: 'string', format: 'uuid' },
      ordenar: { type: 'string', enum: ['prioridade'] },
    },
  },
  response: {
    200: {
      description: 'Chamados listados com sucesso',
      type: 'object',
      properties: {
        mensagem: { type: 'string' },
        dados: {
          type: 'array',
          items: { type: 'object', additionalProperties: true },
        },
      },
    },
    400: { description: 'Erro ao listar chamados', ...erroSchema },
  },
};

const buscarChamadoSchema = {
  description:
    'Exibe os detalhes de um chamado específico, incluindo título, descrição, retiro, solicitante, data de abertura e anexos. Somente membros do Time de Infraestrutura podem acessar este endpoint.\n\n' +
    '**Requisitos Funcionais:** RF018\n\n' +
    '**Regras de Negócio:** RN10\n\n' +
    '**Casos de Uso:** UC07',
  tags: ['Chamados'],
  security: bearerAuthSecurity,
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'string', format: 'uuid' },
    },
  },
  querystring: {
    type: 'object',
    required: ['usuario_id'],
    properties: {
      usuario_id: { type: 'string', format: 'uuid' },
    },
  },
  response: {
    200: {
      description: 'Chamado encontrado com sucesso',
      type: 'object',
      properties: {
        mensagem: { type: 'string' },
        dados: { type: 'object', additionalProperties: true },
      },
    },
    400: { description: 'Erro ao buscar chamado', ...erroSchema },
  },
};

const atualizarStatusSchema = {
  description:
    'Altera o status de um chamado para "aberto", "em_andamento" ou "concluido". Somente membros do Time de Infraestrutura podem alterar o status; o solicitante pode apenas acompanhar o andamento.\n\n' +
    '**Requisitos Funcionais:** RF019\n\n' +
    '**Regras de Negócio:** RN10\n\n' +
    '**Casos de Uso:** UC07',
  tags: ['Chamados'],
  security: bearerAuthSecurity,
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'string', format: 'uuid' },
    },
  },
  body: {
    type: 'object',
    required: ['usuario_id', 'status_chamado'],
    properties: {
      usuario_id: { type: 'string', format: 'uuid' },
      status_chamado: { type: 'string', enum: statusChamadoPermitidos },
    },
  },
  response: {
    200: { description: 'Status atualizado com sucesso', ...respostaChamadoSchema },
    400: { description: 'Erro ao atualizar status', ...erroSchema },
  },
};

const atualizarPrioridadeSchema = {
  description:
    'Atribui um nível de prioridade (baixa, media ou alta) a um chamado recebido. Somente membros do Time de Infraestrutura podem definir prioridade em chamados.\n\n' +
    '**Requisitos Funcionais:** RF022\n\n' +
    '**Regras de Negócio:** RN10\n\n' +
    '**Casos de Uso:** UC07',
  tags: ['Chamados'],
  security: bearerAuthSecurity,
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'string', format: 'uuid' },
    },
  },
  body: {
    type: 'object',
    required: ['usuario_id', 'prioridade'],
    properties: {
      usuario_id: { type: 'string', format: 'uuid' },
      prioridade: { type: 'string', enum: prioridadesPermitidas },
    },
  },
  response: {
    200: { description: 'Prioridade atualizada com sucesso', ...respostaChamadoSchema },
    400: { description: 'Erro ao atualizar prioridade', ...erroSchema },
  },
};

export function chamadosRoutes(service: ChamadosService): FastifyPluginAsync {
  return async (fastify: FastifyInstance) => {
    const controller = new ChamadosController(service);

    fastify.post<{ Body: CriarChamadoPayload }>(
      '/api/chamados',
      { schema: criarChamadoSchema, preHandler: [autenticarJwt, exigirPerfis('supervisor', 'gerente', 'infraestrutura', 'capataz')] },
      controller.criarChamadoController,
    );

    fastify.post<{ Body: CriarAnexoChamadoPayload }>(
      '/api/chamados/anexos',
      { schema: criarAnexoChamadoSchema, preHandler: [autenticarJwt] },
      controller.criarAnexoChamadoController,
    );

    fastify.get<{ Querystring: ListarChamadosQuery }>(
      '/api/chamados',
      { schema: listarChamadosSchema, preHandler: [autenticarJwt] },
      controller.listarChamadosController,
    );

    fastify.get<{ Params: BuscarChamadoParams; Querystring: BuscarChamadoQuery }>(
      '/api/chamados/:id',
      { schema: buscarChamadoSchema, preHandler: [autenticarJwt, exigirPerfis('infraestrutura')] },
      controller.buscarChamadoController,
    );

    fastify.patch<{ Params: BuscarChamadoParams; Body: AtualizarStatusChamadoPayload }>(
      '/api/chamados/:id/status',
      { schema: atualizarStatusSchema, preHandler: [autenticarJwt, exigirPerfis('infraestrutura')] },
      controller.atualizarStatusController,
    );

    fastify.patch<{ Params: BuscarChamadoParams; Body: AtualizarPrioridadeChamadoPayload }>(
      '/api/chamados/:id/prioridade',
      { schema: atualizarPrioridadeSchema, preHandler: [autenticarJwt, exigirPerfis('infraestrutura')] },
      controller.atualizarPrioridadeController,
    );

    fastify.delete<{ Params: BuscarChamadoParams; Querystring: { usuario_id: string } }>(
      '/api/chamados/:id',
      { preHandler: [autenticarJwt] },
      controller.deletarChamadoController,
    );
  };
}
