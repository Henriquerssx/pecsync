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
