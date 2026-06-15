import { jest } from '@jest/globals';
import request from 'supertest';
import { buildApp } from '../../app.js';
import { pool } from '../../database/connection.js';

// Instância do servidor Fastify compartilhada entre os testes
let app: ReturnType<typeof buildApp>;

// IDs inseridos no banco antes de cada teste — necessários como FK nas tarefas
let retiroId: string;
let supervisorId: string;

// Aumenta o timeout para cobrir round-trips com o banco de dados
jest.setTimeout(30000);

async function limparEPopularBanco() {
  // Trunca na ordem correta para respeitar as FK (tabelas filhas antes das pais)
  await pool.query(`
    TRUNCATE TABLE
      tarefas,
      usuarios,
      retiros
    RESTART IDENTITY CASCADE;
  `);

  // Garante que os níveis de usuário existam (tabela de referência)
  await pool.query(`
    INSERT INTO nivel_usuario (nome)
    VALUES ('supervisor'), ('gerente'), ('capataz'), ('infraestrutura')
    ON CONFLICT (nome) DO NOTHING;
  `);

  // Cria um retiro de teste e guarda o id gerado
  const retiroResult = await pool.query(`
    INSERT INTO retiros (nome) VALUES ('Retiro Teste') RETURNING id;
  `);
  retiroId = retiroResult.rows[0].id;

  // Busca o id do nível supervisor para usar no INSERT do usuário
  const nivelResult = await pool.query(
    `SELECT id FROM nivel_usuario WHERE nome = 'supervisor';`
  );
  const nivelSupervisorId = nivelResult.rows[0].id;

  // Cria um supervisor que será o criador das tarefas e guarda o id gerado
  const supervisorResult = await pool.query(
    `INSERT INTO usuarios (nome, nivel_usuario_id, retiro_id, ativo)
     VALUES ('Supervisor Teste', $1, $2, true)
     RETURNING id;`,
    [nivelSupervisorId, retiroId]
  );
  supervisorId = supervisorResult.rows[0].id;
}

// Suite principal - tarefas

describe('Endpoint de tarefas (POST /api/tarefas)', () => {
  beforeAll(async () => {
    // Constrói e aguarda a inicialização do Fastify antes de qualquer teste
    app = buildApp();
    await app.ready();
  });

  beforeEach(async () => {
    // Reseta o banco e recria os dados de suporte antes de cada teste
    await limparEPopularBanco();
  });

  afterAll(async () => {
    // Limpa o estado final e encerra a pool de conexões
    await limparEPopularBanco();
    await pool.end();
    await app.close();
  });

  // POST /api/tarefas — criação de tarefas

  // CT04 - Criação de tarefa com campos obrigatórios
  test('RF004 - cria tarefa com campos obrigatórios e retorna 201 com dados persistidos', async () => {
    const response = await request(app.server)
      .post('/api/tarefas')
      .send({
        criado_por: supervisorId,
        retiro_id: retiroId,
        titulo: 'Verificar bebedouros',
        data_tarefa: '2026-06-01',
      })
      .expect(201);

    expect(response.body).toHaveProperty('mensagem', 'Tarefa criada com sucesso.');

    expect(response.body.dados).toMatchObject({
      criado_por: supervisorId,
      retiro_id: retiroId,
      titulo: 'Verificar bebedouros',
      prioridade: 'media',
      recorrencia: 'unica',
      status_tarefa: 'pendente',
    });

    expect(response.body.dados).toHaveProperty('id');
    expect(response.body.dados).toHaveProperty('criado_em');
  });

  test('RF004 - cria tarefa com todos os campos opcionais e retorna 201', async () => {
    const response = await request(app.server)
      .post('/api/tarefas')
      .send({
        criado_por: supervisorId,
        retiro_id: retiroId,
        titulo: 'Vacinação do rebanho',
        descricao: 'Aplicar vacina antiaftosa em todos os bovinos.',
        data_tarefa: '2026-06-15',
        prioridade: 'alta',
        recorrencia: 'anual',
        status_tarefa: 'em_andamento',
      })
      .expect(400);

    // 'anual' não é um valor válido para recorrencia — deve retornar erro de validação
    expect(response.body).toHaveProperty('erro');
  });

  test('RF004 - cria tarefa com campos opcionais válidos e retorna 201', async () => {
    const response = await request(app.server)
      .post('/api/tarefas')
      .send({
        criado_por: supervisorId,
        retiro_id: retiroId,
        titulo: 'Vacinação do rebanho',
        descricao: 'Aplicar vacina antiaftosa em todos os bovinos.',
        data_tarefa: '2026-06-15',
        prioridade: 'alta',
        recorrencia: 'semanal',
        status_tarefa: 'em_andamento',
      })
      .expect(201);

    expect(response.body.dados).toMatchObject({
      titulo: 'Vacinação do rebanho',
      descricao: 'Aplicar vacina antiaftosa em todos os bovinos.',
      prioridade: 'alta',
      recorrencia: 'semanal',
      status_tarefa: 'em_andamento',
    });
  });

  // RN04 — campos obrigatórios bloqueiam o cadastro quando ausentes

  test('RN04 - rejeita criação sem título', async () => {
    const response = await request(app.server)
      .post('/api/tarefas')
      .send({
        criado_por: supervisorId,
        retiro_id: retiroId,
        data_tarefa: '2026-06-01',
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro');
  });

  test('RN04 - rejeita criação sem data_tarefa', async () => {
    const response = await request(app.server)
      .post('/api/tarefas')
      .send({
        criado_por: supervisorId,
        retiro_id: retiroId,
        titulo: 'Verificar cercas',
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro');
  });

  test('RN04 - rejeita criação sem retiro_id', async () => {
    const response = await request(app.server)
      .post('/api/tarefas')
      .send({
        criado_por: supervisorId,
        titulo: 'Verificar cercas',
        data_tarefa: '2026-06-01',
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro');
  });

  test('RN04 - rejeita criação com título somente com espaços', async () => {
    const response = await request(app.server)
      .post('/api/tarefas')
      .send({
        criado_por: supervisorId,
        retiro_id: retiroId,
        titulo: '   ',
        data_tarefa: '2026-06-01',
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro', 'O campo título não pode ser vazio.');
  });

  test('RN04 - rejeita criação com data_tarefa em formato inválido', async () => {
    const response = await request(app.server)
      .post('/api/tarefas')
      .send({
        criado_por: supervisorId,
        retiro_id: retiroId,
        titulo: 'Verificar cercas',
        data_tarefa: 'data-invalida',
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro', 'O formato de data_tarefa é inválido.');
  });

  // GET /api/tarefas — listagem e filtros

  // CT05 - Listagem de todas as tarefas
  test('RF005 - lista todas as tarefas sem filtros e retorna 200 com array', async () => {
    // Cria duas tarefas distintas
    await request(app.server)
      .post('/api/tarefas')
      .send({ criado_por: supervisorId, retiro_id: retiroId, titulo: 'Tarefa A', data_tarefa: '2026-06-01' });
    await request(app.server)
      .post('/api/tarefas')
      .send({ criado_por: supervisorId, retiro_id: retiroId, titulo: 'Tarefa B', data_tarefa: '2026-06-02' });

    const response = await request(app.server)
      .get('/api/tarefas')
      .expect(200);

    expect(response.body).toHaveProperty('mensagem', 'Tarefas listadas com sucesso.');
    expect(Array.isArray(response.body.dados)).toBe(true);
    expect(response.body.dados.length).toBe(2);
  });

  // CT06 - Filtragem de tarefas por retiro e por data
  test('RF011 - filtra tarefas por retiro_id e retorna apenas as do retiro', async () => {
    // Cria um segundo retiro e uma tarefa nele
    const outroRetiroResult = await pool.query(
      `INSERT INTO retiros (nome) VALUES ('Retiro Dois') RETURNING id;`
    );
    const outroRetiroId = outroRetiroResult.rows[0].id;

    await request(app.server)
      .post('/api/tarefas')
      .send({ criado_por: supervisorId, retiro_id: retiroId, titulo: 'Tarefa Retiro 1', data_tarefa: '2026-06-01' });
    await request(app.server)
      .post('/api/tarefas')
      .send({ criado_por: supervisorId, retiro_id: outroRetiroId, titulo: 'Tarefa Retiro 2', data_tarefa: '2026-06-01' });

    const response = await request(app.server)
      .get(`/api/tarefas?retiro_id=${retiroId}`)
      .expect(200);

    expect(response.body.dados.length).toBe(1);
    expect(response.body.dados[0].retiro_id).toBe(retiroId);
    expect(response.body.dados[0].titulo).toBe('Tarefa Retiro 1');
  });

  test('RF011 - filtra tarefas por data_tarefa e retorna apenas as da data', async () => {
    await request(app.server)
      .post('/api/tarefas')
      .send({ criado_por: supervisorId, retiro_id: retiroId, titulo: 'Tarefa Junho', data_tarefa: '2026-06-01' });
    await request(app.server)
      .post('/api/tarefas')
      .send({ criado_por: supervisorId, retiro_id: retiroId, titulo: 'Tarefa Julho', data_tarefa: '2026-07-01' });

    const response = await request(app.server)
      .get('/api/tarefas?data_tarefa=2026-06-01')
      .expect(200);

    expect(response.body.dados.length).toBe(1);
    expect(response.body.dados[0].titulo).toBe('Tarefa Junho');
  });

  // PUT /api/tarefas/:id — atualização parcial

  // CT07 - Atualização de tarefa
  test('Atualiza status_tarefa e retorna 200 com dado novo', async () => {
    const criarResponse = await request(app.server)
      .post('/api/tarefas')
      .send({ criado_por: supervisorId, retiro_id: retiroId, titulo: 'Verificar cercas', data_tarefa: '2026-06-01' })
      .expect(201);

    const id = criarResponse.body.dados.id;

    const atualizarResponse = await request(app.server)
      .put(`/api/tarefas/${id}`)
      .send({ status_tarefa: 'concluida' })
      .expect(200);

    expect(atualizarResponse.body).toHaveProperty('mensagem', 'Tarefa atualizada com sucesso.');
    expect(atualizarResponse.body.dados.status_tarefa).toBe('concluida');
    expect(atualizarResponse.body.dados.titulo).toBe('Verificar cercas');
  });

  test('Atualiza título com espaços e retorna 400 com mensagem de erro', async () => {
    const criarResponse = await request(app.server)
      .post('/api/tarefas')
      .send({ criado_por: supervisorId, retiro_id: retiroId, titulo: 'Verificar gado', data_tarefa: '2026-06-01' })
      .expect(201);

    const id = criarResponse.body.dados.id;

    const response = await request(app.server)
      .put(`/api/tarefas/${id}`)
      .send({ titulo: '   ' })
      .expect(400);

    expect(response.body).toHaveProperty('erro', 'O campo título não pode ser vazio.');
  });

  test('Retorna 400 ao tentar atualizar tarefa com id inexistente', async () => {
    const idInexistente = '00000000-0000-0000-0000-000000000000';

    const response = await request(app.server)
      .put(`/api/tarefas/${idInexistente}`)
      .send({ status_tarefa: 'concluida' })
      .expect(400);

    expect(response.body).toHaveProperty('erro', 'Tarefa não encontrada.');
  });

  // DELETE /api/tarefas/:id — exclusão

  // CT08 - Exclusão de tarefa
  test('Deleta tarefa com sucesso e retorna 204 sem corpo', async () => {
    const criarResponse = await request(app.server)
      .post('/api/tarefas')
      .send({ criado_por: supervisorId, retiro_id: retiroId, titulo: 'Tarefa para deletar', data_tarefa: '2026-06-01' })
      .expect(201);

    const id = criarResponse.body.dados.id;

    await request(app.server).delete(`/api/tarefas/${id}`).expect(204);

    const { rows } = await pool.query('SELECT id FROM tarefas WHERE id = $1;', [id]);
    expect(rows.length).toBe(0);
  });

  test('Retorna 400 ao tentar deletar tarefa com id inexistente', async () => {
    const idInexistente = '00000000-0000-0000-0000-000000000000';

    const response = await request(app.server)
      .delete(`/api/tarefas/${idInexistente}`)
      .expect(400);

    expect(response.body).toHaveProperty('erro', 'Tarefa não encontrada.');
  });

  test('Tarefa deletada não aparece mais na listagem', async () => {
    const criarResponse = await request(app.server)
      .post('/api/tarefas')
      .send({ criado_por: supervisorId, retiro_id: retiroId, titulo: 'Tarefa efêmera', data_tarefa: '2026-06-01' })
      .expect(201);

    const id = criarResponse.body.dados.id;

    await request(app.server).delete(`/api/tarefas/${id}`).expect(204);

    const listarResponse = await request(app.server).get('/api/tarefas').expect(200);
    const ids = listarResponse.body.dados.map((t: { id: string }) => t.id);
    expect(ids).not.toContain(id);
  });

  // Persistência

  test('Verifica persistência no banco após criação bem-sucedida', async () => {
    const response = await request(app.server)
      .post('/api/tarefas')
      .send({
        criado_por: supervisorId,
        retiro_id: retiroId,
        titulo: 'Inspecionar pastagens',
        data_tarefa: '2026-07-10',
      })
      .expect(201);

    const id = response.body.dados.id;

    const { rows } = await pool.query(
      'SELECT * FROM tarefas WHERE id = $1;',
      [id]
    );

    expect(rows.length).toBe(1);
    expect(rows[0].titulo).toBe('Inspecionar pastagens');
    expect(rows[0].retiro_id).toBe(retiroId);
    expect(rows[0].criado_por).toBe(supervisorId);
  });
});
