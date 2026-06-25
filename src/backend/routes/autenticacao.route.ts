// Rotas de Autenticação - endpoints login e cadastro
import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { AutenticacaoController } from '../controllers/autenticacao.controller.js';
import { AutenticacaoService } from '../services/autenticacao.service.js';
import { autenticarJwt, exigirPerfis } from '../middlewares/autenticacao.middleware.js';

const bearerAuthSecurity = [{ bearerAuth: [] }];

// Schema Swagger para endpoint de login
const loginSchema = {
  description:
    'Autentica um usuário por credencial/senha (Gerente, Supervisor, Time de Infraestrutura) ou por nome/retiro (Capataz), sem etapa de auto cadastro.\n\n' +
    '**Requisitos Funcionais:** RF001, RF002, RF003\n\n' +
    '**Regras de Negócio:** RN01, RN02\n\n' +
    '**Casos de Uso:** UC01',
  tags: ['Autenticacao'],
  body: {
    type: 'object',
    properties: {
      credencial: { type: 'string' },
      senha: { type: 'string' },
      nome: { type: 'string' },
    },
  },
  response: {
    200: {
      description: 'Autenticacao bem-sucedida',
      type: 'object',
      properties: {
        message: { type: 'string' },
        token: { type: 'string' },
        accessToken: { type: 'string' },
        usuario: { type: 'object', additionalProperties: true },
        permissoes: { type: 'object', additionalProperties: { type: 'boolean' } },
      },
    },
    401: { description: 'Credenciais inválidas', type: 'object', properties: { erro: { type: 'string' } } },
  },
};

const refreshSchema = {
  description: 'Valida o refresh token armazenado em cookie HttpOnly e emite um novo access token para um usuario ainda ativo.',
  tags: ['Autenticacao'],
  response: {
    200: {
      description: 'Access token renovado com sucesso',
      type: 'object',
      properties: {
        message: { type: 'string' },
        token: { type: 'string' },
        accessToken: { type: 'string' },
      },
    },
    401: {
      description: 'Refresh token invalido, expirado ou pertencente a usuario inativo',
      type: 'object',
      properties: { erro: { type: 'string' } },
    },
  },
};

const logoutSchema = {
  description: 'Encerra a sessao removendo o cookie HttpOnly de refresh token.',
  tags: ['Autenticacao'],
  response: {
    204: { description: 'Sessao encerrada com sucesso', type: 'null' },
  },
};

// Schema Swagger para endpoint de cadastro
const cadastroSchema = {
  description:
    'Cadastra um novo usuário no sistema (pré-cadastro administrativo). Não é permitido cadastrar dois usuários com o mesmo nome de usuário.\n\n' +
    '**Requisitos Funcionais:** RF001\n\n' +
    '**Regras de Negócio:** RN01, RN02, RN03\n\n' +
    '**Casos de Uso:** UC01',
  tags: ['Autenticacao'],
  body: {
    type: 'object',
    required: ['nome', 'nivel'],
    properties: {
      nome: { type: 'string' },
      nivel: { type: 'string' },
      credencial: { type: 'string' },
      senha: { type: 'string' },
      retiro_id: { type: 'string', format: 'uuid' },
    },
  },
  response: {
    201: { description: 'Usuario cadastrado com sucesso', type: 'object', properties: { message: { type: 'string' }, usuario: { type: 'object', additionalProperties: true } } },
    400: { description: 'Erro de validação', type: 'object', properties: { erro: { type: 'string' } } },
  },
};

const listarUsuariosSchema = {
  description:
    'Lista usuários operacionais cadastrados para visualização gerencial/supervisora da operação ativa. Retorna dados sanitizados, sem credenciais ou senhas.\n\n' +
    '**Requisitos Funcionais:** RF003, RF012\n\n' +
    '**Casos de Uso:** US06, US14',
  tags: ['Autenticacao'],
  security: bearerAuthSecurity,
  querystring: {
    type: 'object',
    properties: {
      nivel: { type: 'string', enum: ['capataz', 'infraestrutura', 'supervisor', 'gerente'] },
    },
  },
  response: {
    200: {
      description: 'Usuarios listados com sucesso',
      type: 'object',
      properties: {
        mensagem: { type: 'string' },
        dados: {
          type: 'array',
          items: { type: 'object', additionalProperties: true },
        },
      },
    },
    400: { description: 'Erro ao listar usuários', type: 'object', properties: { erro: { type: 'string' } } },
  },
};

const listarRetirosSchema = {
  description:
    'Lista retiros ativos para preenchimento de fluxos operacionais, como transferência interna entre retiros.\n\n' +
    '**Casos de Uso:** UC03',
  tags: ['Autenticacao'],
  response: {
    200: {
      description: 'Retiros listados com sucesso',
      type: 'object',
      properties: {
        mensagem: { type: 'string' },
        dados: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              nome: { type: 'string' },
              descricao: { type: ['string', 'null'] },
              ativo: { type: 'boolean' },
            },
          },
        },
      },
    },
    400: { description: 'Erro ao listar retiros', type: 'object', properties: { erro: { type: 'string' } } },
  },
};

export function autenticacaoRoutes(service: AutenticacaoService): FastifyPluginAsync {
  return async (fastify: FastifyInstance) => {
    const controller = new AutenticacaoController(service);
    fastify.post('/api/login', { schema: loginSchema }, controller.login);
    fastify.post('/api/refresh', { schema: refreshSchema }, controller.refresh);
    fastify.post('/api/logout', { schema: logoutSchema }, controller.logout);
    fastify.post('/api/cadastro', { schema: cadastroSchema }, controller.cadastro);
    fastify.get<{ Querystring: { nivel?: string } }>(
      '/api/usuarios',
      { schema: listarUsuariosSchema, preHandler: [autenticarJwt, exigirPerfis('gerente', 'supervisor')] },
      controller.listarUsuarios,
    );
    fastify.get('/api/retiros', { schema: listarRetirosSchema, preHandler: [autenticarJwt] }, controller.listarRetiros);
  };
}
