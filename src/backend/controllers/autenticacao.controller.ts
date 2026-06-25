// Controlador de Autenticaçã
import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { Usuario } from '../models/usuario.model.js';
import { AutenticacaoService } from '../services/autenticacao.service.js';
import { sessionConfig } from '../config/auth.js';
import type { UsuarioJwtPayload } from '../types/autenticacao.js';

// Interfaces para tipagem dos payloads de requisição
interface LoginBody {
  credencial?: string;
  senha?: string;
  nome?: string;
}

interface RefreshBody {
  refreshToken?: string;
}

interface CadastroBody {
  nome: string;
  nivel: string;
  credencial: string;
  senha: string;
  retiro_id: string;
}

interface ListarUsuariosQuery {
  nivel?: string;
}

const REFRESH_COOKIE_NAME = 'pecsync_refresh_token';
const REFRESH_COOKIE_PATH = '/api';

function parseExpiresInToSeconds(value: string): number {
  const match = value.match(/^(\d+)([smhd])$/i);
  if (!match) {
    return 7 * 24 * 60 * 60;
  }

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers: Record<string, number> = {
    s: 1,
    m: 60,
    h: 60 * 60,
    d: 24 * 60 * 60,
  };

  return amount * multipliers[unit];
}

// Classe AutenticacaoController
export class AutenticacaoController {

  constructor(private readonly service: AutenticacaoService) {}

  // endpoint de login
  login = async (
  req: FastifyRequest<{ Body: LoginBody }>,
  reply: FastifyReply
): Promise<void> => {
  const { credencial, senha, nome } = req.body;
  const contentType = req.headers['content-type'] ?? '';
  const isFormRequest =
    contentType.includes('application/x-www-form-urlencoded') ||
    contentType.includes('multipart/form-data');

  try {
    let usuario: Usuario;

    if (nome && !credencial) {
      usuario = await this.service.autenticarCapataz(nome);
    } else {
      usuario = await this.service.autenticar(credencial ?? '', senha ?? '');
    }

    if (isFormRequest) {
      const redirects: Record<string, string> = {
        supervisor: '/app/desktop/supervisor',
        gerente: '/app/desktop/gerente',
        infraestrutura: '/app/mobile/infra',
        capataz: '/app/mobile/capataz',
      };
      reply.redirect(redirects[usuario.nivel.nome] ?? '/login');
      return;
    }

    const tokenPayload = {
      sub: usuario.id,
      nome: usuario.nome,
      nivel: usuario.nivel.nome,
      retiro_id: usuario.retiro_id,
    };

    const accessToken = await reply.jwtSign(tokenPayload);
    const refreshToken = req.server.jwt.sign(
      { ...tokenPayload, tipo: 'refresh' },
      {
        key: sessionConfig.secret,
        expiresIn: sessionConfig.refreshExpiresIn,
      },
    );

    reply.setCookie(REFRESH_COOKIE_NAME, refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: REFRESH_COOKIE_PATH,
      maxAge: parseExpiresInToSeconds(sessionConfig.refreshExpiresIn),
    });

    reply.status(200).send({
      message: 'Autenticacao bem-sucedida',
      token: accessToken,
      accessToken,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        credencial: usuario.credencial,
        nivel: usuario.nivel.nome,
        ativo: usuario.ativo,
        retiro: usuario.retiro,
      },
      permissoes: this.obterPermissoesPorNivel(usuario.nivel.nome),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro inesperado';
    reply.status(401).send({ erro: message });
  }
};
  //  Cadastrar novo usuário no sistema
  //  endpoint de cadastro
  refresh = async (
    req: FastifyRequest<{ Body: RefreshBody }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const refreshToken = req.cookies[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
      if (!refreshToken) {
        throw new Error('Refresh token ausente');
      }

      const payload = req.server.jwt.verify<UsuarioJwtPayload>(
        refreshToken,
        { key: sessionConfig.secret },
      );

      if (payload.tipo !== 'refresh' || !payload.sub) {
        throw new Error('Refresh token invalido');
      }

      const usuario = await this.service.buscarUsuarioAtivoPorId(payload.sub);
      const accessToken = await reply.jwtSign({
        sub: usuario.id,
        nome: usuario.nome,
        nivel: usuario.nivel.nome,
        retiro_id: usuario.retiro_id,
        tipo: 'access',
      });

      reply.status(200).send({
        message: 'Token renovado com sucesso',
        token: accessToken,
        accessToken,
      });
    } catch (error) {
      req.log.warn({ error }, 'Falha ao renovar access token');
      reply.status(401).send({ erro: 'Refresh token invalido ou expirado' });
    }
  };

  logout = async (
    _req: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> => {
    reply.clearCookie(REFRESH_COOKIE_NAME, {
      path: REFRESH_COOKIE_PATH,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });

    reply.status(204).send();
  };

  cadastro = async (
    req: FastifyRequest<{ Body: CadastroBody }>,
    reply: FastifyReply
  ): Promise<void> => {
    const { nome, nivel, credencial, senha, retiro_id } = req.body;
    const contentType = req.headers['content-type'] ?? '';
    const isFormRequest =
      contentType.includes('application/x-www-form-urlencoded') ||
      contentType.includes('multipart/form-data');

    try {
      const usuario = await this.service.cadastrarUsuario(nome, nivel, credencial, senha, retiro_id);

      if (isFormRequest) {
        reply.redirect('/login');
        return;
      }
      // Para requisições de API, retornar os dados do usuário criado
      reply.status(201).send({
        message: 'Usuario cadastrado com sucesso',
        usuario: {
          id: usuario.id,
          nome: usuario.nome,
          credencial: usuario.credencial,
          nivel: usuario.nivel.nome,
          retiro_id: usuario.retiro_id,
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro inesperado';
      reply.status(400).send({ erro: message });
    }
  };

  listarUsuarios = async (
    req: FastifyRequest<{ Querystring: ListarUsuariosQuery }>,
    reply: FastifyReply
  ): Promise<void> => {
    try {
      const usuarios = await this.service.listarUsuariosOperacionais(req.query.nivel);

      reply.status(200).send({
        mensagem: 'Usuarios listados com sucesso',
        dados: usuarios.map((usuario) => ({
          id: usuario.id,
          nome: usuario.nome,
          nivel: usuario.nivel.nome,
          ativo: usuario.ativo,
          retiro: usuario.retiro,
        })),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro inesperado';
      reply.status(400).send({ erro: message });
    }
  };

  listarRetiros = async (
    _req: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> => {
    try {
      const retiros = await this.service.listarRetirosAtivos();

      reply.status(200).send({
        mensagem: 'Retiros listados com sucesso',
        dados: retiros,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro inesperado';
      reply.status(400).send({ erro: message });
    }
  };

  // Mapeia permissões por nível de usuário
  private obterPermissoesPorNivel(nivel: string): Record<string, boolean> {
    const permissoesPorNivel: Record<string, Record<string, boolean>> = {
      capataz: {
        registrar_transferencia: true,
        registrar_obito: true,
        registrar_nascimento: true,
        visualizar_tarefas_do_dia: true,
        abrir_chamados: true,
      },
      supervisor: {
        criar_tarefas: true,
        acompanhar_tarefas: true,
        exportar_relatorios: true,
        abrir_chamados: true,
      },
      gerente: {
        visualizar_dashboard: true,
        consultar_dados_consolidados: true,
        exportar_csv: true,
        abrir_chamados: true,
      },
      infraestrutura: {
        visualizar_chamados: true,
        priorizar_chamados: true,
        alterar_status_chamado: true,
      },
    };

    return permissoesPorNivel[nivel] ?? {};
  }
}
