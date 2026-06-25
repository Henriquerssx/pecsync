// Configuração Principal da Aplicação
import Fastify from 'fastify';
import path from 'path';
import ejs from 'ejs';
import fastifyFormbody from '@fastify/formbody';
import fastifyCookie from '@fastify/cookie';
import fastifyJwt from '@fastify/jwt';
import fastifyStatic from '@fastify/static';
import fastifyView from '@fastify/view';
import { autenticacaoRoutes } from './routes/autenticacao.route.js';
import { UsuarioRepository } from './repositories/usuario.repository.js';
import { AutenticacaoService } from './services/autenticacao.service.js';
import { registrosRoutes } from './routes/registros.routes.js';
import { RegistrosRepository } from './repositories/registros.repository.js';
import { RegistrosService } from './services/registros.service.js';
import { tarefasRoutes } from './routes/tarefas.routes.js';
import { TarefasRepository } from './repositories/tarefas.repository.js';
import { TarefasService } from './services/tarefas.service.js';
import { chamadosRoutes } from './routes/chamados.route.js';
import { ChamadosRepository } from './repositories/chamados.repository.js';
import { ChamadosService } from './services/chamados.service.js';
import { syncRoutes } from './routes/sync.routes.js';
import { SyncService } from './services/sync.service.js';
import { anexosRoutes } from './routes/anexos.route.js';
import { AnexosService } from './services/anexos.service.js';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import { frontendRoutes } from './routes/frontend.routes.js';
import { jwtConfig } from './config/auth.js';

// Códigos de erro do pg e do Node.js que indicam falha de conexão com o banco
const CODIGOS_CONEXAO_BANCO = new Set([
  '08000', '08001', '08003', '08004', '08006', // pg: connection errors
  '53300',                                      // pg: too_many_connections
  '57P01',                                      // pg: admin_shutdown
  'ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND',    // Node.js: system errors
]);

function isErroConexaoBanco(error: unknown): boolean {
  return typeof (error as any)?.code === 'string' &&
    CODIGOS_CONEXAO_BANCO.has((error as any).code);
}

export function buildApp() {

  const app = Fastify({ logger: true });

  // Configuracao base para autenticacao JWT via Bearer token
  app.register(fastifyJwt, {
    secret: jwtConfig.secret,
    sign: {
      expiresIn: jwtConfig.expiresIn,
    },
  });
  app.register(fastifyCookie);

  // Configuração do frontend: formulários, arquivos estáticos e templates EJS
  app.register(fastifyFormbody);

  app.register(fastifyStatic, {
    root: path.join(process.cwd(), 'frontend', 'public'),
    prefix: '/',
  });

  app.register(fastifyView, {
    engine: {
      ejs,
    },
    root: path.join(process.cwd(), 'frontend', 'views'),
  });

  // Converte erros para o formato padrão { erro }
  app.setErrorHandler((error: any, _request, reply) => {
    if (error.validation) {
      return reply.status(400).send({ erro: error.message });
    }

    if (isErroConexaoBanco(error)) {
      return reply.status(503).send({ erro: 'Serviço temporariamente indisponível. Tente novamente mais tarde.' });
    }

    const status = error.statusCode ?? 500;
    const mensagem = error.message || 'Erro interno do servidor.';

    return reply.status(status).send({ erro: mensagem });
    
  });

  // Registra plugin Swagger para documentação
  app.register(fastifySwagger, {
    openapi: {
      openapi: '3.0.0',
      info: {
        title: 'Sistema PecSync - API Documentation',
        description: 'API do sistema de gestão da BrPec - PecSync.',
        version: '1.0.0',
      },
      servers: [
        { url: 'http://localhost:3000', description: 'Local development' },
      ],
      tags: [
        { name: 'Sistema', description: 'Informações gerais da aplicação e descoberta da API' },
        { name: 'Autenticacao', description: 'Operações de autenticação' },
        { name: 'Registros', description: 'Operações sobre registros zootécnicos' },
        { name: 'Tarefas', description: 'Operações sobre tarefas' },
        { name: 'Chamados', description: 'Operações sobre chamados de manutenção' },
        { name: 'Sync', description: 'Sincronização de registros criados offline (PWA)' },
        { name: 'Anexos', description: 'Operações de upload e vínculo de mídias' },
      ],
      components: {
        securitySchemes: {
          bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        },
        schemas: {
          Error: {
            type: 'object',
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
              details: { type: 'object', additionalProperties: true },
            },
            example: { code: 'INVALID_CREDENTIALS', message: 'Credencial ou senha incorretas', details: {} },
          },
          Usuario: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              nome: { type: 'string' },
              credencial: { type: ['string', 'null'] },
              nivel: { type: 'string' },
              ativo: { type: 'boolean' },
              retiro: { type: ['object', 'null'], additionalProperties: true },
              retiro_id: { type: ['string', 'null'], format: 'uuid' },
            },
            example: { id: 'a1b2c3d4-0000-0000-0000-000000000000', nome: 'João Silva', credencial: 'joao.s', nivel: 'supervisor', ativo: true, retiro: null, retiro_id: null },
          },
          Permissoes: {
            type: 'object',
            additionalProperties: { type: 'boolean' },
            example: { criar_tarefas: true, exportar_relatorios: false },
          },
          LoginRequest: {
            type: 'object',
            properties: {
              credencial: { type: 'string' },
              senha: { type: 'string' },
              nome: { type: 'string' },
            },
            example: { credencial: 'joao.s', senha: 'senhaSegura123' },
          },
          LoginResponse: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              token: { type: 'string' },
              accessToken: { type: 'string' },
              usuario: { $ref: '#/components/schemas/Usuario' },
              permissoes: { $ref: '#/components/schemas/Permissoes' },
            },
          },
          RefreshRequest: {
            type: 'object',
            description: 'Sem corpo no fluxo web. O refresh token e enviado automaticamente pelo cookie HttpOnly pecsync_refresh_token.',
            properties: {},
          },
          RefreshResponse: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              token: { type: 'string' },
              accessToken: { type: 'string' },
            },
          },
          CadastroRequest: {
            type: 'object',
            required: ['nome', 'nivel'],
            properties: {
              nome: { type: 'string' },
              nivel: { type: 'string' },
              credencial: { type: 'string' },
              senha: { type: 'string' },
              retiro_id: { type: 'string', format: 'uuid' },
            },
            example: { nome: 'Maria Pereira', nivel: 'gerente', credencial: 'maria.p', senha: 'senhaForte!23', retiro_id: null },
          },
          CadastroResponse: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              usuario: { $ref: '#/components/schemas/Usuario' },
            },
          },
        },
      },
    },
  });

  // Registra Swagger UI na rota /docs
  app.register(fastifySwaggerUi, {
    routePrefix: '/docs',
  });

  // Registra rotas iniciais do frontend
  app.register(frontendRoutes);

  // Injeção de dependências — autenticação
  const usuarioRepository = new UsuarioRepository();
  const autenticacaoService = new AutenticacaoService(usuarioRepository);

  // Injeção de dependências — registros
  const registrosRepository = new RegistrosRepository();
  const registrosService = new RegistrosService(registrosRepository);
  const chamadosRepository = new ChamadosRepository();
  const chamadosService = new ChamadosService(chamadosRepository);

  // Injeção de dependências — tarefas
  const tarefasRepository = new TarefasRepository();
  const tarefasService = new TarefasService(tarefasRepository);

  // Injeção de dependências — anexos (upload de evidências)
  const anexosService = new AnexosService();
  const syncService = new SyncService(registrosService, anexosService);

  // Registra rotas de autenticação
  app.register(autenticacaoRoutes(autenticacaoService));

  // Registra rotas de registros zootécnicos
  app.register(registrosRoutes(registrosService));
  app.register(syncRoutes(syncService));
  app.register(chamadosRoutes(chamadosService));

  // Registra rotas de tarefas
  app.register(tarefasRoutes(tarefasService));

  // Registra rota de upload de anexos
  app.register(anexosRoutes(anexosService));

  return app;
}
