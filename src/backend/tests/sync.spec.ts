import { randomUUID } from 'node:crypto';
import { jest } from '@jest/globals';
import request from 'supertest';
import { buildApp } from '../app.js';
import { pool } from '../database/connection.js';

// Instância do servidor Fastify compartilhada entre os testes
let app: ReturnType<typeof buildApp>;

// IDs inseridos no banco antes de cada teste — necessários como FK nos registros
let retiroId: string;
let capatazId: string;

// Aumenta o timeout para cobrir round-trips com o banco de dados
jest.setTimeout(30000);

async function limparEPopularBanco() {
  // Trunca na ordem correta para respeitar as FK (tabelas filhas antes das pais)
  await pool.query(`
    TRUNCATE TABLE
      transferencias,
      obitos,
      nascimentos,
      registros_zootecnicos,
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
    INSERT INTO retiros (nome) VALUES ('Retiro Sync') RETURNING id;
  `);
  retiroId = retiroResult.rows[0].id;

  // Busca o id do nível capataz para usar no INSERT do usuário
  const nivelResult = await pool.query(
    `SELECT id FROM nivel_usuario WHERE nome = 'capataz';`
  );
  const nivelCapatazId = nivelResult.rows[0].id;

  // Cria um capataz vinculado ao retiro e guarda o id gerado
  const capatazResult = await pool.query(
    `INSERT INTO usuarios (nome, nivel_usuario_id, retiro_id, ativo)
     VALUES ('Capataz Sync', $1, $2, true)
     RETURNING id;`,
    [nivelCapatazId, retiroId]
  );
  capatazId = capatazResult.rows[0].id;
}

// Suite principal

describe('Endpoint de sincronização (/api/sync/deltas)', () => {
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

  // --- Lote com sucesso ---

  test('processa lote com um evento de nascimento e retorna accepted=1, skipped=0', async () => {
    const clientUuid = randomUUID();

    const response = await request(app.server)
      .post('/api/sync/deltas')
      .send({
        eventos: [
          {
            tipo: 'nascimento',
            retiro_id: retiroId,
            capataz_id: capatazId,
            quantidade: 2,
            categoria: 'bezerro',
            client_uuid: clientUuid,
            sincronizado: false,
          },
        ],
      })
      .expect(200);

    expect(response.body).toMatchObject({
      accepted: 1,
      skipped: 0,
      accepted_uuids: [clientUuid],
    });
  });

  test('processa lote misto (nascimento + óbito) e persiste ambos no banco', async () => {
    const uuidNascimento = randomUUID();
    const uuidObito = randomUUID();

    const response = await request(app.server)
      .post('/api/sync/deltas')
      .send({
        eventos: [
          {
            tipo: 'nascimento',
            retiro_id: retiroId,
            capataz_id: capatazId,
            quantidade: 3,
            categoria: 'bezerra',
            client_uuid: uuidNascimento,
          },
          {
            tipo: 'obito',
            retiro_id: retiroId,
            capataz_id: capatazId,
            quantidade: 1,
            categoria: 'boi acima 36 meses',
            motivo: 'Acidente',
            observacao: 'Animal encontrado próximo à cerca.',
            anexo: {
              tipo_midia: 'imagem',
              caminho_arquivo: '/uploads/obito-exemplo.jpg',
              nome_original: 'obito-exemplo.jpg',
            },
            client_uuid: uuidObito,
          },
        ],
      })
      .expect(200);

    expect(response.body).toMatchObject({
      accepted: 2,
      skipped: 0,
      accepted_uuids: expect.arrayContaining([uuidNascimento, uuidObito]),
    });

    // Confirma persistência direta no banco
    const { rows } = await pool.query(
      `SELECT client_uuid FROM registros_zootecnicos
       WHERE client_uuid = ANY($1::uuid[]);`,
      [[uuidNascimento, uuidObito]]
    );
    expect(rows).toHaveLength(2);
  });

  // --- Lote com duplicatas (client_uuid repetido) ---

  test('segunda sincronização com mesmo client_uuid retorna accepted=0, skipped=1', async () => {
    const clientUuid = randomUUID();

    const evento = {
      tipo: 'nascimento',
      retiro_id: retiroId,
      capataz_id: capatazId,
      quantidade: 1,
      categoria: 'bezerro',
      client_uuid: clientUuid,
    };

    // Primeira sincronização — deve aceitar
    const primeira = await request(app.server)
      .post('/api/sync/deltas')
      .send({ eventos: [evento] })
      .expect(200);

    expect(primeira.body).toMatchObject({ accepted: 1, skipped: 0 });

    // Segunda sincronização com o mesmo client_uuid — deve pular
    const segunda = await request(app.server)
      .post('/api/sync/deltas')
      .send({ eventos: [evento] })
      .expect(200);

    expect(segunda.body).toMatchObject({
      accepted: 0,
      skipped: 1,
      accepted_uuids: [],
    });

    // Confirma que existe exatamente um registro com esse client_uuid no banco
    const { rows } = await pool.query(
      `SELECT id FROM registros_zootecnicos WHERE client_uuid = $1;`,
      [clientUuid]
    );
    expect(rows).toHaveLength(1);
  });

  test('lote com client_uuid duplicado internamente aceita o primeiro e pula o segundo', async () => {
    const clientUuid = randomUUID();

    const evento = {
      tipo: 'nascimento',
      retiro_id: retiroId,
      capataz_id: capatazId,
      quantidade: 3,
      categoria: 'bezerra',
      client_uuid: clientUuid,
    };

    const response = await request(app.server)
      .post('/api/sync/deltas')
      .send({ eventos: [evento, evento] })
      .expect(200);

    expect(response.body).toMatchObject({
      accepted: 1,
      skipped: 1,
      accepted_uuids: [clientUuid],
    });
  });

  test('lote parcialmente novo: aceita novos e pula os já sincronizados', async () => {
    const uuidExistente = randomUUID();
    const uuidNovo = randomUUID();

    // Pré-sincroniza o primeiro evento
    await request(app.server)
      .post('/api/sync/deltas')
      .send({
        eventos: [{
          tipo: 'nascimento',
          retiro_id: retiroId,
          capataz_id: capatazId,
          quantidade: 1,
          categoria: 'bezerro',
          client_uuid: uuidExistente,
        }],
      })
      .expect(200);

    // Envia lote com o evento existente + um novo
    const response = await request(app.server)
      .post('/api/sync/deltas')
      .send({
        eventos: [
          {
            tipo: 'nascimento',
            retiro_id: retiroId,
            capataz_id: capatazId,
            quantidade: 1,
            categoria: 'bezerro',
            client_uuid: uuidExistente,
          },
          {
            tipo: 'nascimento',
            retiro_id: retiroId,
            capataz_id: capatazId,
            quantidade: 5,
            categoria: 'bezerra',
            client_uuid: uuidNovo,
          },
        ],
      })
      .expect(200);

    expect(response.body).toMatchObject({
      accepted: 1,
      skipped: 1,
      accepted_uuids: [uuidNovo],
    });
  });

  // --- Payload inválido ---

  test('rejeita payload sem o campo eventos e retorna 400', async () => {
    const response = await request(app.server)
      .post('/api/sync/deltas')
      .send({})
      .expect(400);

    expect(response.body).toHaveProperty('erro');
  });

  test('rejeita array de eventos vazio (minItems: 1) e retorna 400', async () => {
    const response = await request(app.server)
      .post('/api/sync/deltas')
      .send({ eventos: [] })
      .expect(400);

    expect(response.body).toHaveProperty('erro');
  });

  test('rejeita evento sem client_uuid obrigatório e retorna 400', async () => {
    const response = await request(app.server)
      .post('/api/sync/deltas')
      .send({
        eventos: [
          {
            tipo: 'nascimento',
            retiro_id: retiroId,
            capataz_id: capatazId,
            quantidade: 1,
            categoria: 'bezerro',
            // client_uuid ausente intencionalmente
          },
        ],
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro');
  });

  test('rejeita evento com quantidade zero e retorna 400', async () => {
    const response = await request(app.server)
      .post('/api/sync/deltas')
      .send({
        eventos: [
          {
            tipo: 'nascimento',
            retiro_id: retiroId,
            capataz_id: capatazId,
            quantidade: 0,
            categoria: 'bezerro',
            client_uuid: randomUUID(),
          },
        ],
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro');
  });

  test('rejeita evento com tipo inválido e retorna 400', async () => {
    const response = await request(app.server)
      .post('/api/sync/deltas')
      .send({
        eventos: [
          {
            tipo: 'tipo_inexistente',
            retiro_id: retiroId,
            capataz_id: capatazId,
            quantidade: 1,
            client_uuid: randomUUID(),
          },
        ],
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro');
  });
});
