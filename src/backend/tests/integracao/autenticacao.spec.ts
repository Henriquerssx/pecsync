import { jest } from '@jest/globals';
import request from 'supertest';
import { buildApp } from '../../app.js';
import { pool } from '../../database/connection.js';
import { AutenticacaoService } from '../../services/autenticacao.service.js';
import { UsuarioRepository } from '../../repositories/usuario.repository.js';

const usuarioRepository = new UsuarioRepository();
const autenticacaoService = new AutenticacaoService(usuarioRepository);
let app: any;

jest.setTimeout(30000);

function getRefreshCookie(response: request.Response): string {
  const setCookie = response.headers['set-cookie'];
  const cookies = Array.isArray(setCookie) ? setCookie : [setCookie].filter(Boolean);
  const refreshCookie = cookies.find((cookie) => cookie.startsWith('pecsync_refresh_token='));

  if (!refreshCookie) {
    throw new Error('Cookie de refresh token nao encontrado');
  }

  return refreshCookie.split(';')[0];
}

async function limparEPopularBanco() {
  await pool.query(`
    TRUNCATE TABLE
      anexos,
      transferencias,
      obitos,
      nascimentos,
      registros_zootecnicos,
      tarefas,
      chamados_manutencao,
      usuarios_especialidades,
      usuarios,
      retiros
    RESTART IDENTITY CASCADE;
  `);

  await pool.query(`
    INSERT INTO nivel_usuario (nome)
    VALUES ('supervisor'), ('gerente'), ('capataz'), ('infraestrutura')
    ON CONFLICT (nome) DO NOTHING;
  `);
}

describe('Identificar e acessar o sistema conforme nivel operacional', () => {
  beforeAll(async () => {
    app = buildApp();
    await app.ready();
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    await limparEPopularBanco();
  });

  afterAll(async () => {
    await limparEPopularBanco();
    await pool.end();
    await app.close();
  });

  // CT01 - Autenticação com credenciais válidas e retorno de nível/permissões
  test('RF001/RF003 - autentica gerente com credencial valida e retorna nivel/permissoes', async () => {
    const senha = 'senhaSegura123';
    const usuarioCadastro = await autenticacaoService.cadastrarUsuario(
      'Rafael Lopes',
      'gerente',
      'gerente.rafael',
      senha,
    );

    const response = await request(app.server)
      .post('/api/login')
      .send({
        credencial: 'gerente.rafael',
        senha,
      })
      .expect(200);

    expect(response.body).toHaveProperty('message', 'Autenticacao bem-sucedida');
    expect(response.body).toHaveProperty('accessToken', expect.any(String));
    expect(response.body).not.toHaveProperty('refreshToken');
    expect(response.headers['set-cookie']).toEqual(
      expect.arrayContaining([
        expect.stringContaining('pecsync_refresh_token='),
      ]),
    );
    expect(response.body.usuario).toEqual({
      id: usuarioCadastro.id,
      nome: 'Rafael Lopes',
      credencial: 'gerente.rafael',
      nivel: 'gerente',
      ativo: true,
      retiro: null,
    });
    expect(response.body.permissoes).toHaveProperty('visualizar_dashboard', true);
    expect(response.body.permissoes).toHaveProperty('exportar_csv', true);
  });

  test('autentica usuario por credencial ignorando maiusculas, minusculas e acentos', async () => {
    const senha = 'senhaSegura123';
    await autenticacaoService.cadastrarUsuario(
      'Supervisor Credencial',
      'supervisor',
      'supervisão.campo',
      senha,
    );

    const response = await request(app.server)
      .post('/api/login')
      .send({
        credencial: 'SUPERVISAO.CAMPO',
        senha,
      })
      .expect(200);

    expect(response.body.usuario).toMatchObject({
      nome: 'Supervisor Credencial',
      credencial: 'supervisão.campo',
      nivel: 'supervisor',
    });
  });

  // CT02 - Acesso do Capataz vinculado a retiro
  test('RF002/RF003/RN02 - autentica capataz por nome e retorna retiro/permissoes', async () => {
    const retiro = await usuarioRepository.createRetiro('Retiro Sul', 'Mato Grosso do Sul');

    await autenticacaoService.cadastrarUsuario(
      'Jose Silva',
      'capataz',
      null,
      null,
      retiro.id,
    );

    const response = await request(app.server)
      .post('/api/login')
      .send({ nome: 'Jose Silva' })
      .expect(200);

    expect(response.body).toMatchObject({
      message: 'Autenticacao bem-sucedida',
      usuario: {
        nome: 'Jose Silva',
        nivel: 'capataz',
        ativo: true,
      },
    });
    expect(response.body.usuario.retiro).toMatchObject({
      id: retiro.id,
      nome: 'Retiro Sul',
    });
    expect(response.body.permissoes).toMatchObject({
      registrar_transferencia: true,
      registrar_obito: true,
      registrar_nascimento: true,
      visualizar_tarefas_do_dia: true,
      abrir_chamados: true,
    });
  });

  test('autentica capataz por nome ignorando maiusculas, minusculas e acentos', async () => {
    const retiro = await usuarioRepository.createRetiro('Retiro Norte', 'Mato Grosso');

    await autenticacaoService.cadastrarUsuario(
      'José da Silva',
      'capataz',
      null,
      null,
      retiro.id,
    );

    const response = await request(app.server)
      .post('/api/login')
      .send({ nome: 'JOSE DA SILVA' })
      .expect(200);

    expect(response.body.usuario).toMatchObject({
      nome: 'José da Silva',
      nivel: 'capataz',
      ativo: true,
    });
  });

  test('RN17 - rejeita usuario inativo no login', async () => {
    const senha = 'senhaSegura123';
    const usuario = await autenticacaoService.cadastrarUsuario(
      'Mauricio Gomes',
      'supervisor',
      'supervisor.mauricio',
      senha,
    );

    await pool.query('UPDATE usuarios SET ativo = FALSE WHERE id = $1;', [usuario.id]);

    const response = await request(app.server)
      .post('/api/login')
      .send({
        credencial: 'supervisor.mauricio',
        senha,
      })
      .expect(401);

    expect(response.body).toHaveProperty('erro', 'Usuario inativo');
  });

  test('renova o access token usando um refresh token valido', async () => {
    const senha = 'senhaSegura123';
    await autenticacaoService.cadastrarUsuario(
      'Gerente Refresh',
      'gerente',
      'gerente.refresh',
      senha,
    );

    const loginResponse = await request(app.server)
      .post('/api/login')
      .send({ credencial: 'gerente.refresh', senha })
      .expect(200);

    const refreshResponse = await request(app.server)
      .post('/api/refresh')
      .set('Cookie', getRefreshCookie(loginResponse))
      .expect(200);

    expect(refreshResponse.body).toMatchObject({
      message: 'Token renovado com sucesso',
      token: expect.any(String),
      accessToken: expect.any(String),
    });
  });

  test('rejeita refresh token quando o usuario foi desativado', async () => {
    const senha = 'senhaSegura123';
    const usuario = await autenticacaoService.cadastrarUsuario(
      'Supervisor Refresh',
      'supervisor',
      'supervisor.refresh',
      senha,
    );

    const loginResponse = await request(app.server)
      .post('/api/login')
      .send({ credencial: 'supervisor.refresh', senha })
      .expect(200);

    await pool.query('UPDATE usuarios SET ativo = FALSE WHERE id = $1;', [usuario.id]);

    const refreshResponse = await request(app.server)
      .post('/api/refresh')
      .set('Cookie', getRefreshCookie(loginResponse))
      .expect(401);

    expect(refreshResponse.body).toHaveProperty('erro', 'Refresh token invalido ou expirado');
  });

  test('Payload invalido - credencial vazia no login', async () => {
    const response = await request(app.server)
      .post('/api/login')
      .send({
        credencial: '',
        senha: 'senhaValida123',
      })
      .expect(401);

    expect(response.body).toHaveProperty('erro', 'Credencial e obrigatoria');
  });

  test('Validacao de senha - rejeita senha menor que 8 caracteres no cadastro com acesso', async () => {
    const response = await request(app.server)
      .post('/api/cadastro')
      .send({
        nome: 'Supervisor Novo',
        nivel: 'supervisor',
        credencial: 'supervisor.novo',
        senha: '123',
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro', 'Senha deve ter no minimo 8 caracteres');

    const usuarioVerificacao = await pool.query(
      'SELECT * FROM usuarios WHERE credencial = $1;',
      ['supervisor.novo'],
    );
    expect(usuarioVerificacao.rows.length).toBe(0);
  });

  // CT03 - Cadastro de usuário e bloqueio de credencial duplicada
  test('RN01 - rejeita credencial duplicada', async () => {
    await request(app.server)
      .post('/api/cadastro')
      .send({
        nome: 'Supervisor Primeiro',
        nivel: 'supervisor',
        credencial: 'duplicada',
        senha: 'senhaSegura123',
      })
      .expect(201);

    const response = await request(app.server)
      .post('/api/cadastro')
      .send({
        nome: 'Gerente Segundo',
        nivel: 'gerente',
        credencial: 'duplicada',
        senha: 'senhaOutra456',
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro', 'Credencial ja cadastrada');

    const usuariosComCredencial = await pool.query(
      'SELECT COUNT(*)::int AS count FROM usuarios WHERE credencial = $1;',
      ['duplicada'],
    );
    expect(usuariosComCredencial.rows[0].count).toBe(1);
  });

  test('Persistencia - cadastra supervisor conforme schema usuarios/nivel_usuario', async () => {
    const response = await request(app.server)
      .post('/api/cadastro')
      .send({
        nome: 'Manuel',
        nivel: 'supervisor',
        credencial: 'supervisor.manuel',
        senha: 'senhaSegura123',
      })
      .expect(201);

    expect(response.body).toHaveProperty('message', 'Usuario cadastrado com sucesso');
    expect(response.body.usuario).toEqual({
      id: expect.any(String),
      nome: 'Manuel',
      credencial: 'supervisor.manuel',
      nivel: 'supervisor',
      retiro_id: null,
    });

    const usuarioNoBanco = await pool.query(
      `SELECT u.nome, u.credencial, u.senha_hash, u.ativo, nu.nome AS nivel
       FROM usuarios u
       INNER JOIN nivel_usuario nu ON nu.id = u.nivel_usuario_id
       WHERE u.id = $1;`,
      [response.body.usuario.id],
    );

    expect(usuarioNoBanco.rows.length).toBe(1);
    expect(usuarioNoBanco.rows[0]).toMatchObject({
      nome: 'Manuel',
      credencial: 'supervisor.manuel',
      nivel: 'supervisor',
      ativo: true,
    });
    expect(usuarioNoBanco.rows[0].senha_hash).not.toBe('senhaSegura123');
    expect(usuarioNoBanco.rows[0].senha_hash.length).toBe(64);
  });

  test('RF002/RN02 - cadastra capataz somente quando vinculado a retiro', async () => {
    const retiro = await usuarioRepository.createRetiro('Retiro Sul', 'Mato Grosso do Sul');

    const usuario = await autenticacaoService.cadastrarUsuario(
      'Jose Silva',
      'capataz',
      null,
      null,
      retiro.id,
    );

    expect(usuario.nivel.nome).toBe('capataz');
    expect(usuario.retiro_id).toBe(retiro.id);
    expect(usuario.credencial).toBeNull();
    expect(usuario.senha_hash).toBeNull();
    expect(usuario.retiro?.nome).toBe('Retiro Sul');
  });

  test('RN02 - rejeita capataz sem retiro', async () => {
    const response = await request(app.server)
      .post('/api/cadastro')
      .send({
        nome: 'Jose Silva Sem Retiro',
        nivel: 'capataz',
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro', 'Capataz precisa estar vinculado a um retiro');
  });

  test('Regra de banco - rejeita credencial/senha para capataz', async () => {
    const retiro = await usuarioRepository.createRetiro('Retiro Norte');

    const response = await request(app.server)
      .post('/api/cadastro')
      .send({
        nome: 'Capataz Com Credencial',
        nivel: 'capataz',
        retiro_id: retiro.id,
        credencial: 'capataz.norte',
        senha: 'senhaSegura123',
      })
      .expect(400);

    expect(response.body).toHaveProperty(
      'erro',
      'Somente gerente, supervisor e infraestrutura podem possuir credenciais',
    );
  });

  test('RN03 - rejeita nivel inexistente', async () => {
    const response = await request(app.server)
      .post('/api/cadastro')
      .send({
        nome: 'Usuario Invalido',
        nivel: 'admin',
        credencial: 'admin.invalido',
        senha: 'senhaSegura123',
      })
      .expect(400);

    expect(response.body.erro).toContain('Nivel deve ser um dos:');
  });
});
