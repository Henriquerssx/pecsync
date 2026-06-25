import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import {
  AtualizarRegistroPayload,
  CriarRegistroPayload,
  ExportarRegistrosQuery,
} from '../models/registro.model.js';
import { RegistrosController } from '../controllers/registros.controller.js';
import { RegistrosService } from '../services/registros.service.js';
import { autenticarJwt, exigirPerfis } from '../middlewares/autenticacao.middleware.js';

// Reutilizados em criarRegistroSchema, atualizarRegistroSchema e syncRoutes
export const categoriaAnimalEnum = [
  'bezerro 0 a 7 meses', 'garrote 8 a 12 meses', 'garrote 13 a 24 meses',
  'boi 25 a 36 meses', 'touro 25 a 36 meses', 'boi acima 36 meses',
  'touro acima 36 meses', 'bezerra 0 a 7 meses', 'novilha 8 a 12 meses',
  'novilha 13 a 24 meses', 'novilha 25 a 36 meses', 'vaca acima 36 meses',
];

export const tipoTransferenciaEnum = [
  'TRANSF. SAÍDA INTERNA', 'TRANSF. ENTRADA INTERNA', 'VENDA',
  'ABATE INTERNO', 'TRANSF. ENTRADA EXTERNA', 'TRANSF. SAÍDA EXTERNA',
  'EVOLUÇÃO', 'AJUSTE DE INVENTÁRIO', 'COMPRAS',
];

// Campos comuns aos 3 ramos do oneOf em criarRegistroSchema e syncRoutes
export const registroBaseProperties = {
  retiro_id:      { type: 'string', format: 'uuid' },
  capataz_id:     { type: 'string', format: 'uuid' },
  quantidade:     { type: 'integer' },
  data_registro:  { type: 'string' },
  observacoes:    { type: 'string' },
  sincronizado:   { type: 'boolean' },
  client_uuid:    { type: 'string', format: 'uuid' },
  anexo_audio: {
    description: 'Relato em áudio gravado em campo, complementar ao texto transcrito/observações.',
    type: 'object',
    required: ['tipo_midia', 'caminho_arquivo', 'nome_original'],
    properties: {
      tipo_midia: { type: 'string', enum: ['audio'] },
      caminho_arquivo: { type: 'string', minLength: 1 },
      nome_original: { type: 'string', minLength: 1 },
    },
  },
};

const erroSchema = {
  type: 'object',
  properties: { erro: { type: 'string' } },
};

const bearerAuthSecurity = [{ bearerAuth: [] }];

const registroZootecnicoSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    retiro_id: { type: 'string', format: 'uuid' },
    capataz_id: { type: 'string', format: 'uuid' },
    animal_id: { type: ['string', 'null'], format: 'uuid' },
    tipo: { type: 'string', enum: ['nascimento', 'obito', 'transferencia'] },
    quantidade: { type: 'integer' },
    data_registro: { type: 'string' },
    observacoes: { type: ['string', 'null'] },
    sincronizado: { type: 'boolean' },
  },
};

const registroCompletoSchema = {
  type: 'object',
  properties: {
    mensagem: { type: 'string' },
    dados: {
      type: 'object',
      properties: {
        registro: {
          type: 'object',
          properties: {
            id:             { type: 'string' },
            retiro_id:      { type: 'string' },
            capataz_id:     { type: 'string' },
            tipo:           { type: 'string' },
            quantidade:     { type: 'integer' },
            data_registro:  { type: 'string' },
            observacoes:    { type: ['string', 'null'] },
            sincronizado:   { type: 'boolean' },
            client_uuid:    { type: ['string', 'null'] },
          },
        },
        detalhe: { type: 'object', additionalProperties: true },
      },
    },
  },
};

// GET /api/registros

const listarRegistrosSchema = {
  description:
    'Lista registros zootécnicos com filtros opcionais por animal e período.\n\n' +
    '**Requisitos Funcionais:** RF021\n\n' +
    '**Casos de Uso:** UC04',
  tags: ['Registros'],
  security: bearerAuthSecurity,
  querystring: {
    type: 'object',
    properties: {
      animal_id: {
        type: 'string',
        format: 'uuid',
        description: 'Filtra registros vinculados a um animal especifico.',
      },
      data_inicio: {
        type: 'string',
        description: 'Filtra registros com data_registro maior ou igual ao valor informado.',
      },
      data_fim: {
        type: 'string',
        description: 'Filtra registros com data_registro menor ou igual ao valor informado.',
      },
    },
  },
  response: {
    200: {
      description: 'Registros listados com sucesso',
      type: 'object',
      properties: {
        mensagem: { type: 'string' },
        dados: {
          type: 'array',
          items: registroZootecnicoSchema,
        },
      },
    },
    400: { description: 'Erro ao listar registros', ...erroSchema },
  },
};

// GET /api/registros/:id

const buscarRegistroPorIdSchema = {
  description:
    'Busca um registro zootécnico pelo seu ID.\n\n' +
    '**Requisitos Funcionais:** RF021\n\n' +
    '**Casos de Uso:** UC04',
  tags: ['Registros'],
  security: bearerAuthSecurity,
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'string', format: 'uuid' },
    },
  },
  response: {
    200: {
      description: 'Registro encontrado com sucesso',
      type: 'object',
      properties: {
        mensagem: { type: 'string' },
        dados: registroZootecnicoSchema,
      },
    },
    400: { description: 'Erro ao buscar registro', ...erroSchema },
    404: { description: 'Registro nao encontrado', ...erroSchema },
  },
};

// POST /api/registros

const criarRegistroSchema = {
  description:
    'Cria um registro zootécnico (nascimento, morte ou transferência). O campo `tipo` determina quais campos adicionais são obrigatórios.\n\n' +
    '**Requisitos Funcionais:** RF010, RF014\n\n' +
    '**Regras de Negócio:** RN06, RN08, RN13, RN14, RN15\n\n' +
    '**Casos de Uso:** UC03',
  tags: ['Registros'],
  security: bearerAuthSecurity,
  body: {
    type: 'object',
    oneOf: [
      {
        title: 'Nascimento',
        required: ['tipo', 'retiro_id', 'capataz_id', 'quantidade', 'categoria'],
        properties: {
          ...registroBaseProperties,
          tipo:      { type: 'string', enum: ['nascimento'] },
          categoria: { type: 'string', enum: ['bezerro', 'bezerra'] },
        },
      },
      {
        title: 'Morte',
        description: 'RN06: campo `observacao` e anexo são obrigatórios para registros de morte.',
        required: ['tipo', 'retiro_id', 'capataz_id', 'quantidade', 'categoria', 'motivo', 'observacao', 'anexo'],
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
        required: ['tipo', 'retiro_id', 'capataz_id', 'quantidade', 'tipo_transferencia', 'retiro_origem_id', 'categoria', 'transporte'],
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
  },
  response: {
    201: { description: 'Registro criado com sucesso', ...registroCompletoSchema },
    400: { description: 'Dados inválidos ou violação de regra de negócio', ...erroSchema },
  },
};

// GET /api/registros/:id/detalhes

const buscarRegistroDetalhadoSchema = {
  description:
    'Busca o registro zootécnico completo: dados base, detalhe específico do tipo (nascimento, morte ou transferência) e anexos vinculados (evidências e áudios). ' +
    'Usado pela interface mobile para exibir o detalhe de um item do histórico.\n\n' +
    '**Requisitos Funcionais:** RF021\n\n' +
    '**Casos de Uso:** UC04',
  tags: ['Registros'],
  security: bearerAuthSecurity,
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'string', format: 'uuid' },
    },
  },
  response: {
    200: {
      description: 'Registro detalhado encontrado com sucesso',
      type: 'object',
      properties: {
        mensagem: { type: 'string' },
        dados: {
          type: 'object',
          properties: {
            registro: registroZootecnicoSchema,
            detalhe: { type: 'object', additionalProperties: true },
            anexos: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  tipo_midia: { type: 'string', enum: ['imagem', 'video', 'audio'] },
                  caminho_arquivo: { type: 'string' },
                  nome_original: { type: 'string' },
                },
              },
            },
          },
        },
      },
    },
    400: { description: 'Erro ao buscar registro', ...erroSchema },
    404: { description: 'Registro nao encontrado', ...erroSchema },
  },
};

// PUT /api/registros/:id

const atualizarRegistroSchema = {
  description:
    'Atualiza parcialmente um registro zootécnico. Apenas os campos enviados são modificados. Somente o Capataz que originou o registro pode editá-lo, e apenas enquanto o período de competência estiver aberto.\n\n' +
    '**Requisitos Funcionais:** RF006\n\n' +
    '**Regras de Negócio:** RN06, RN08, RN13, RN14, RN15, RN19, RN20\n\n' +
    '**Casos de Uso:** UC04',
  tags: ['Registros'],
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
    oneOf: [
      {
        title: 'Atualizar Nascimento',
        required: ['tipo'],
        properties: {
          tipo:          { type: 'string', enum: ['nascimento'] },
          categoria:     { type: 'string', enum: ['bezerro', 'bezerra'] },
          quantidade:    { type: 'integer' },
          data_registro: { type: 'string' },
          observacoes:   { type: 'string' },
          sincronizado:  { type: 'boolean' },
        },
      },
      {
        title: 'Atualizar Morte',
        required: ['tipo'],
        properties: {
          tipo:          { type: 'string', enum: ['obito'] },
          categoria:     { type: 'string', enum: categoriaAnimalEnum },
          motivo:        { type: 'string', minLength: 1 },
          observacao:    { type: 'string' },
          quantidade:    { type: 'integer' },
          data_registro: { type: 'string' },
          observacoes:   { type: 'string' },
          sincronizado:  { type: 'boolean' },
        },
      },
      {
        title: 'Atualizar Transferência',
        required: ['tipo'],
        properties: {
          tipo:               { type: 'string', enum: ['transferencia'] },
          tipo_transferencia: { type: 'string', enum: tipoTransferenciaEnum },
          retiro_origem_id:   { type: 'string', format: 'uuid' },
          retiro_destino_id:  { type: 'string', format: 'uuid' },
          categoria:          { type: 'string', enum: categoriaAnimalEnum },
          transporte:         { type: 'string', enum: ['Rodoviário', 'Estrada/Comitiva'] },
          quantidade:         { type: 'integer' },
          data_registro:      { type: 'string' },
          observacoes:        { type: 'string' },
          sincronizado:       { type: 'boolean' },
        },
      },
    ],
  },
  response: {
    200: { description: 'Registro atualizado com sucesso', ...registroCompletoSchema },
    400: { description: 'Dados inválidos ou violação de regra de negócio', ...erroSchema },
  },
};

// DELETE /api/registros/:id

const deletarRegistroSchema = {
  description:
    'Remove permanentemente um registro zootécnico pelo seu ID. Somente o Capataz que originou o registro pode excluí-lo, e apenas enquanto o período de competência estiver aberto.\n\n' +
    '**Requisitos Funcionais:** RF006\n\n' +
    '**Regras de Negócio:** RN19, RN20\n\n' +
    '**Casos de Uso:** UC04',
  tags: ['Registros'],
  security: bearerAuthSecurity,
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'string', format: 'uuid' },
    },
  },
  response: {
    204: { description: 'Registro removido com sucesso', type: 'null' },
    400: { description: 'Erro ao deletar o registro', ...erroSchema },
  },
};

// GET /api/registros/exportacao

const exportarRegistrosSchema = {
  description:
    'Exporta os registros zootécnicos consolidados em CSV ou Excel, respeitando filtros opcionais de período, retiro e tipo.\n\n' +
    '**Requisitos Funcionais:** RF008\n\n' +
    '**Regras de Negócio:** RN11, RN12\n\n' +
    '**Casos de Uso:** UC05',
  tags: ['Registros'],
  security: bearerAuthSecurity,
  // Autenticação via JWT: usuário é obtido do token (Authorization: Bearer)
  querystring: {
    type: 'object',
    properties: {
      formato: { type: 'string', enum: ['csv', 'excel'], default: 'csv' },
      data_inicio: { type: 'string' },
      data_fim: { type: 'string' },
      retiro_id: { type: 'string', format: 'uuid' },
      tipo: { type: 'string', enum: ['nascimento', 'obito', 'transferencia'] },
    },
  },
  response: {
    200: {
      description: 'Arquivo gerado com sucesso',
      type: 'string',
    },
    400: { description: 'Filtros inválidos ou falha na exportação', ...erroSchema },
    401: { description: 'Usuário autenticado não informado ou inválido', ...erroSchema },
    403: { description: 'Usuário sem permissão para exportar', ...erroSchema },
    404: { description: 'Nenhum dado disponível para exportação', ...erroSchema },
  },
};

// Registro de rotas

export function registrosRoutes(service: RegistrosService): FastifyPluginAsync {
  return async (fastify: FastifyInstance) => {
    const controller = new RegistrosController(service);

    fastify.get<{ Querystring: ExportarRegistrosQuery }>(
      '/api/registros/exportacao',
      { schema: exportarRegistrosSchema, preHandler: [autenticarJwt, exigirPerfis('gerente', 'supervisor')] },
      controller.exportarRegistrosController,
    );
    fastify.get<{ Querystring: { animal_id?: string; data_inicio?: string; data_fim?: string } }>(
      '/api/registros',
      { schema: listarRegistrosSchema, preHandler: [autenticarJwt] },
      controller.listarRegistrosController,
    );
    fastify.get<{ Params: { id: string } }>(
      '/api/registros/:id',
      { schema: buscarRegistroPorIdSchema, preHandler: [autenticarJwt] },
      controller.buscarRegistroPorIdController,
    );
    fastify.get<{ Params: { id: string } }>(
      '/api/registros/:id/detalhes',
      { schema: buscarRegistroDetalhadoSchema, preHandler: [autenticarJwt] },
      controller.buscarRegistroDetalhadoController,
    );
    fastify.post<{ Body: CriarRegistroPayload }>(
      '/api/registros',
      { schema: criarRegistroSchema, preHandler: [autenticarJwt] },
      controller.criarRegistroController,
    );
    fastify.put<{ Params: { id: string }; Body: AtualizarRegistroPayload }>(
      '/api/registros/:id',
      { schema: atualizarRegistroSchema, preHandler: [autenticarJwt] },
      controller.atualizarRegistroController,
    );
    fastify.delete<{ Params: { id: string } }>(
      '/api/registros/:id',
      { schema: deletarRegistroSchema, preHandler: [autenticarJwt] },
      controller.deletarRegistroController,
    );
  };
}
