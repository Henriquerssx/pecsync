// Rotas de Autenticação - endpoints login e cadastro
import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { AutenticacaoController } from '../controllers/autenticacao.controller.js';
import { AutenticacaoService } from '../services/autenticacao.service.js';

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
        usuario: { type: 'object', additionalProperties: true },
        permissoes: { type: 'object', additionalProperties: { type: 'boolean' } },
      },
    },
    401: { description: 'Credenciais inválidas', type: 'object', properties: { erro: { type: 'string' } } },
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

export function autenticacaoRoutes(service: AutenticacaoService): FastifyPluginAsync {
  return async (fastify: FastifyInstance) => {
    const controller = new AutenticacaoController(service);
    fastify.post('/api/login', { schema: loginSchema }, controller.login);
    fastify.post('/api/cadastro', { schema: cadastroSchema }, controller.cadastro);
    fastify.get('/api/usuarios', { schema: listarUsuariosSchema }, controller.listarUsuarios);
  };
}
