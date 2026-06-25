import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { AtualizarTarefaPayload, CriarTarefaPayload, FiltrosTarefa } from '../models/tarefa.model.js';
import { TarefasController } from '../controllers/tarefas.controller.js';
import { TarefasService } from '../services/tarefas.service.js';
import { autenticarJwt, exigirPerfis } from '../middlewares/autenticacao.middleware.js';

const erroSchema = {
  type: 'object',
  properties: { erro: { type: 'string' } },
};

const bearerAuthSecurity = [{ bearerAuth: [] }];

const tarefaObjectSchema = {
  type: 'object',
  properties: {
    id:            { type: 'string' },
    criado_por:    { type: 'string' },
    retiro_id:     { type: 'string' },
    titulo:        { type: 'string' },
    descricao:     { type: ['string', 'null'] },
    data_tarefa:   { type: 'string' },
    prioridade:    { type: 'string' },
    recorrencia:   { type: 'string' },
    status_tarefa: { type: 'string' },
    criado_em:     { type: 'string' },
  },
};

const tarefaUnicaSchema = {
  type: 'object',
  properties: {
    mensagem: { type: 'string' },
    dados: tarefaObjectSchema,
  },
};

const tarefaListaSchema = {
  type: 'object',
  properties: {
    mensagem: { type: 'string' },
    dados: { type: 'array', items: tarefaObjectSchema },
  },
};

// POST /api/tarefas

const criarTarefaSchema = {
  description:
    'Cria uma tarefa com título, descrição, data, recorrência, nível de prioridade e retiro atribuído. No fluxo administrativo do PecSync, somente o Supervisor designa tarefas para capatazes.\n\n' +
    '**Requisitos Funcionais:** RF004\n\n' +
    '**Regras de Negócio:** RN04, RN05\n\n' +
    '**Casos de Uso:** UC02',
  tags: ['Tarefas'],
  security: bearerAuthSecurity,
  body: {
    type: 'object',
    required: ['criado_por', 'retiro_id', 'titulo', 'data_tarefa'],
    properties: {
      criado_por:    { type: 'string', format: 'uuid' },
      retiro_id:     { type: 'string', format: 'uuid' },
      titulo:        { type: 'string', minLength: 1, maxLength: 200 },
      descricao:     { type: 'string' },
      data_tarefa:   { type: 'string' },
      prioridade:    { type: 'string', enum: ['baixa', 'media', 'alta'] },
      recorrencia:   { type: 'string', enum: ['unica', 'diaria', 'semanal', 'mensal'] },
      status_tarefa: { type: 'string', enum: ['pendente', 'em_andamento', 'concluida'] },
    },
  },
  response: {
    201: { description: 'Tarefa criada com sucesso', ...tarefaUnicaSchema },
    400: { description: 'Dados inválidos ou violação de regra de negócio', ...erroSchema },
  },
};

// GET /api/tarefas

const listarTarefasSchema = {
  description:
    'Lista todas as tarefas atribuídas. Suporta filtros opcionais por retiro_id e/ou data_tarefa. O Capataz visualiza as tarefas do dia; Supervisor e Gerente visualizam todas e podem filtrar por retiro ou data.\n\n' +
    '**Requisitos Funcionais:** RF005, RF009, RF011\n\n' +
    '**Regras de Negócio:** RN05\n\n' +
    '**Casos de Uso:** UC02',
  tags: ['Tarefas'],
  security: bearerAuthSecurity,
  querystring: {
    type: 'object',
    properties: {
      retiro_id:   { type: 'string', format: 'uuid' },
      data_tarefa: { type: 'string' },
    },
  },
  response: {
    200: { description: 'Lista de tarefas retornada com sucesso', ...tarefaListaSchema },
    400: { description: 'Erro ao listar tarefas', ...erroSchema },
  },
};

// PUT /api/tarefas/:id

const atualizarTarefaSchema = {
  description:
    'Atualiza parcialmente uma tarefa. Apenas os campos enviados são modificados. No fluxo administrativo do PecSync, o Supervisor acompanha e ajusta tarefas designadas.\n\n' +
    '**Requisitos Funcionais:** RF004\n\n' +
    '**Regras de Negócio:** RN04, RN05\n\n' +
    '**Casos de Uso:** UC02',
  tags: ['Tarefas'],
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
    properties: {
      retiro_id:     { type: 'string', format: 'uuid' },
      titulo:        { type: 'string', minLength: 1, maxLength: 200 },
      descricao:     { type: 'string' },
      data_tarefa:   { type: 'string' },
      prioridade:    { type: 'string', enum: ['baixa', 'media', 'alta'] },
      recorrencia:   { type: 'string', enum: ['unica', 'diaria', 'semanal', 'mensal'] },
      status_tarefa: { type: 'string', enum: ['pendente', 'em_andamento', 'concluida'] },
    },
  },
  response: {
    200: { description: 'Tarefa atualizada com sucesso', ...tarefaUnicaSchema },
    400: { description: 'Dados inválidos ou violação de regra de negócio', ...erroSchema },
  },
};

// DELETE /api/tarefas/:id

const deletarTarefaSchema = {
  description:
    'Remove permanentemente uma tarefa pelo seu ID. No fluxo administrativo do PecSync, a exclusão de tarefas fica concentrada no Supervisor.\n\n' +
    '**Requisitos Funcionais:** RF004\n\n' +
    '**Regras de Negócio:** RN05\n\n' +
    '**Casos de Uso:** UC02',
  tags: ['Tarefas'],
  security: bearerAuthSecurity,
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'string', format: 'uuid' },
    },
  },
  response: {
    204: { description: 'Tarefa removida com sucesso', type: 'null' },
    400: { description: 'Erro ao deletar a tarefa', ...erroSchema },
  },
};

// Registro de rotas

export function tarefasRoutes(service: TarefasService): FastifyPluginAsync {
  return async (fastify: FastifyInstance) => {
    const controller = new TarefasController(service);

    fastify.post<{ Body: CriarTarefaPayload }>(
      '/api/tarefas',
      { schema: criarTarefaSchema, preHandler: [autenticarJwt, exigirPerfis('supervisor')] },
      controller.criarTarefaController,
    );

    fastify.get<{ Querystring: FiltrosTarefa }>(
      '/api/tarefas',
      { schema: listarTarefasSchema, preHandler: [autenticarJwt] },
      controller.listarTarefasController,
    );

    fastify.put<{ Params: { id: string }; Body: AtualizarTarefaPayload }>(
      '/api/tarefas/:id',
      { schema: atualizarTarefaSchema, preHandler: [autenticarJwt, exigirPerfis('supervisor', 'capataz')] },
      controller.atualizarTarefaController,
    );

    fastify.delete<{ Params: { id: string } }>(
      '/api/tarefas/:id',
      { schema: deletarTarefaSchema, preHandler: [autenticarJwt, exigirPerfis('supervisor')] },
      controller.deletarTarefaController,
    );
  };
}
