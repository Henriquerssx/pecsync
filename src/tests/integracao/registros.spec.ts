import { jest } from '@jest/globals';
import JSZip from 'jszip';
import { Response } from 'superagent';
import request from 'supertest';
import { buildApp } from '../../app.js';
import { pool } from '../../database/connection.js';

// Instância do servidor Fastify compartilhada entre os testes
let app: ReturnType<typeof buildApp>;

// IDs inseridos no banco antes de cada teste — necessários como FK nos registros
let retiroId: string;
let capatazId: string;
let gerenteId: string;

// Aumenta o timeout para cobrir round-trips com o banco de dados
jest.setTimeout(30000);

function parseBinaryResponse(
  response: Response,
  callback: (error: Error | null, body: Buffer) => void,
): void {
  const chunks: Buffer[] = [];

  response.on('data', (chunk: Buffer) => chunks.push(chunk));
  response.on('end', () => callback(null, Buffer.concat(chunks)));
  response.on('error', (error: Error) => callback(error, Buffer.alloc(0)));
}

async function limparEPopularBanco() {
  // Trunca na ordem correta para respeitar as FK (tabelas filhas antes das pais)
  await pool.query(`
    TRUNCATE TABLE
      anexos,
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
    INSERT INTO retiros (nome) VALUES ('Retiro Teste') RETURNING id;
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
     VALUES ('Capataz Teste', $1, $2, true)
     RETURNING id;`,
    [nivelCapatazId, retiroId]
  );
  capatazId = capatazResult.rows[0].id;

  const gerenteNivelResult = await pool.query(
    `SELECT id FROM nivel_usuario WHERE nome = 'gerente';`
  );
  const nivelGerenteId = gerenteNivelResult.rows[0].id;

  const gerenteResult = await pool.query(
    `INSERT INTO usuarios (nome, nivel_usuario_id, credencial, senha_hash, ativo)
     VALUES ('Gerente Teste', $1, 'gerente.teste', 'senha', true)
     RETURNING id;`,
    [nivelGerenteId]
  );
  gerenteId = gerenteResult.rows[0].id;
}

// Suite principal

describe('Endpoints de registros zootécnicos (/api/registros)', () => {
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

  // POST /api/registros — criação de registros

  // CT09 - Criação de registro de nascimento
  test('US003 - cria registro de nascimento e retorna 201 com dados persistidos', async () => {
    const response = await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'nascimento',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: 3,
        categoria: 'bezerro',
      })
      .expect(201);

    // Verifica a mensagem de sucesso
    expect(response.body).toHaveProperty('mensagem', 'Registro zootécnico criado com sucesso.');

    // Verifica o registro base
    expect(response.body.dados.registro).toMatchObject({
      tipo: 'nascimento',
      quantidade: 3,
      retiro_id: retiroId,
      capataz_id: capatazId,
    });

    // Verifica o detalhe de nascimento
    expect(response.body.dados.detalhe).toMatchObject({ categoria: 'bezerro' });
  });

  // CT10 - Criação de registro de óbito e validação de observação
  test('US002 - cria registro de óbito com observação e anexo e retorna 201', async () => {
    const response = await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'obito',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: 1,
        categoria: 'boi acima 36 meses',
        motivo: 'Acidente',
        observacao: 'Animal encontrado morto próximo ao rio.',
        anexo: {
          tipo_midia: 'imagem',
          caminho_arquivo: '/uploads/registros/obito-foto.jpg',
          nome_original: 'foto-obito.jpg',
        },
      })
      .expect(201);

    expect(response.body.dados.registro.tipo).toBe('obito');
    expect(response.body.dados.detalhe).toMatchObject({
      motivo: 'Acidente',
      observacao: 'Animal encontrado morto próximo ao rio.',
    });
  });

test('RN06 - rejeita óbito sem anexo', async () => {
    const response = await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'obito',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: 1,
        categoria: 'boi acima 36 meses',
        motivo: 'Acidente',
        observacao: 'Animal encontrado morto próximo ao rio.',
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro');
    expect(response.body.erro).toMatch(/anexo/i);
  });
  // CT11 - Criação de transferência entre retiros distintos
  test('US001 - cria registro de transferência entre retiros distintos e retorna 201', async () => {
    // Cria um segundo retiro para ser o destino da transferência
    const retiroDestinoResult = await pool.query(
      `INSERT INTO retiros (nome) VALUES ('Retiro Destino') RETURNING id;`
    );
    const retiroDestinoId = retiroDestinoResult.rows[0].id;

    const response = await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'transferencia',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: 5,
        tipo_transferencia: 'TRANSF. SAÍDA INTERNA',
        retiro_origem_id: retiroId,
        retiro_destino_id: retiroDestinoId,
        categoria: 'garrote 8 a 12 meses',
        transporte: 'Rodoviário',
      })
      .expect(201);

    expect(response.body.dados.registro.tipo).toBe('transferencia');
    expect(response.body.dados.detalhe).toMatchObject({
      tipo_transferencia: 'TRANSF. SAÍDA INTERNA',
      retiro_origem_id: retiroId,
      retiro_destino_id: retiroDestinoId,
    });
  });

  // RN14 — quantidade deve ser maior que zero

  test('RN14 - rejeita criação com quantidade igual a zero', async () => {
    const response = await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'nascimento',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: 0,
        categoria: 'bezerro',
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro', 'A quantidade deve ser maior que zero.');
  });

  test('RN14 - rejeita criação com quantidade negativa', async () => {
    const response = await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'nascimento',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: -5,
        categoria: 'bezerro',
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro', 'A quantidade deve ser maior que zero.');
  });

  // RN15 — data_registro não pode ser no futuro

  test('RN15 - rejeita criação com data_registro no futuro', async () => {
    const amanha = new Date();
    amanha.setDate(amanha.getDate() + 1);

    const response = await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'nascimento',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: 1,
        categoria: 'bezerro',
        data_registro: amanha.toISOString(),
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro', 'A data de registro não pode ser no futuro.');
  });

  test('RN15 - rejeita data_registro em formato inválido', async () => {
    const response = await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'nascimento',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: 1,
        categoria: 'bezerro',
        data_registro: 'data-invalida',
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro', 'O formato de data_registro é inválido.');
  });

  // RN06 — óbito exige observação não vazia

  test('RN06 - rejeita óbito com observação em branco (só espaços)', async () => {
    const response = await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'obito',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: 1,
        categoria: 'boi acima 36 meses',
        motivo: 'Acidente',
        observacao: '   ',
        anexo: {
          tipo_midia: 'imagem',
          caminho_arquivo: '/uploads/registros/obito-foto.jpg',
          nome_original: 'foto-obito.jpg',
        },
      })
      .expect(400);

    expect(response.body).toHaveProperty(
      'erro',
      'O campo observação é obrigatório para registros de óbito.'
    );
  });

  // RN08 — transferência: retiro origem ≠ destino

  test('RN08 - rejeita transferência quando retiro_origem_id === retiro_destino_id', async () => {
    const response = await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'transferencia',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: 2,
        tipo_transferencia: 'TRANSF. SAÍDA INTERNA',
        retiro_origem_id: retiroId,
        retiro_destino_id: retiroId, // mesmo id — deve ser bloqueado pela RN08
        categoria: 'garrote 8 a 12 meses',
        transporte: 'Rodoviário',
      })
      .expect(400);

    expect(response.body).toHaveProperty(
      'erro',
      'O retiro de origem e o retiro de destino devem ser diferentes.'
    );
  });

  // GET /api/registros — listagem de registros

  test('Lista registros zootécnicos e retorna 200 com dados', async () => {
    await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'nascimento',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: 4,
        categoria: 'bezerra',
      })
      .expect(201);

    const response = await request(app.server)
      .get('/api/registros')
      .expect(200);

    expect(response.body).toHaveProperty('dados');
    expect(Array.isArray(response.body.dados)).toBe(true);
    expect(response.body.dados).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          tipo: 'nascimento',
          quantidade: 4,
          retiro_id: retiroId,
          capataz_id: capatazId,
        }),
      ])
    );
  });

  // GET /api/registros/:id — busca por id

  test('Busca registro zootécnico por id e retorna 200 com dados', async () => {
    const criarResponse = await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'nascimento',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: 6,
        categoria: 'bezerro',
      })
      .expect(201);

    const id = criarResponse.body.dados.registro.id;

    const response = await request(app.server)
      .get(`/api/registros/${id}`)
      .expect(200);

    expect(response.body).toHaveProperty('dados');
    expect(response.body.dados).toMatchObject({
      id,
      tipo: 'nascimento',
      quantidade: 6,
      retiro_id: retiroId,
      capataz_id: capatazId,
    });
  });

  // PUT /api/registros/:id — atualização parcial

  // CT12 - Atualização de registro zootécnico
  test('Atualiza quantidade de nascimento e retorna 200 com dados novos', async () => {
    // 1. Cria o registro que será atualizado
    const criarResponse = await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'nascimento',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: 2,
        categoria: 'bezerro',
      })
      .expect(201);

    const id = criarResponse.body.dados.registro.id;

    // 2. Atualiza apenas a quantidade
    const atualizarResponse = await request(app.server)
      .put(`/api/registros/${id}`)
      .send({ tipo: 'nascimento', quantidade: 10 })
      .expect(200);

    expect(atualizarResponse.body).toHaveProperty(
      'mensagem',
      'Registro zootécnico atualizado com sucesso.'
    );
    expect(atualizarResponse.body.dados.registro.quantidade).toBe(10);
  });

  test('RN14 - rejeita atualização com quantidade zero via PUT', async () => {
    const criarResponse = await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'nascimento',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: 1,
        categoria: 'bezerra',
      })
      .expect(201);

    const id = criarResponse.body.dados.registro.id;

    const response = await request(app.server)
      .put(`/api/registros/${id}`)
      .send({ tipo: 'nascimento', quantidade: 0 })
      .expect(400);

    expect(response.body).toHaveProperty('erro', 'A quantidade deve ser maior que zero.');
  });

  test('RN08 - rejeita atualização de transferência com mesmo retiro origem/destino via PUT', async () => {
    // Cria retiro destino distinto para o registro inicial
    const retiroDestinoResult = await pool.query(
      `INSERT INTO retiros (nome) VALUES ('Retiro Destino') RETURNING id;`
    );
    const retiroDestinoId = retiroDestinoResult.rows[0].id;

    const criarResponse = await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'transferencia',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: 3,
        tipo_transferencia: 'VENDA',
        retiro_origem_id: retiroId,
        retiro_destino_id: retiroDestinoId,
        categoria: 'novilha 8 a 12 meses',
        transporte: 'Estrada/Comitiva',
      })
      .expect(201);

    const id = criarResponse.body.dados.registro.id;

    // Tenta atualizar colocando retiro_destino_id igual ao retiro_origem_id
    const response = await request(app.server)
      .put(`/api/registros/${id}`)
      .send({
        tipo: 'transferencia',
        retiro_origem_id: retiroId,
        retiro_destino_id: retiroId,
      })
      .expect(400);

    expect(response.body).toHaveProperty(
      'erro',
      'O retiro de origem e o retiro de destino devem ser diferentes.'
    );
  });

  test('Retorna 400 ao tentar atualizar registro com id inexistente', async () => {
    const idInexistente = '00000000-0000-0000-0000-000000000000';

    const response = await request(app.server)
      .put(`/api/registros/${idInexistente}`)
      .send({ tipo: 'nascimento', quantidade: 5 })
      .expect(400);

    // Espera qualquer mensagem de erro (registro não encontrado)
    expect(response.body).toHaveProperty('erro');
  });

  // DELETE /api/registros/:id — exclusão

  // CT13 - Exclusão de registro zootécnico
  test('Deleta registro de nascimento com sucesso e retorna 204 sem corpo', async () => {
    // 1. Cria o registro que será deletado
    const criarResponse = await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'nascimento',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: 1,
        categoria: 'bezerro',
      })
      .expect(201);

    const id = criarResponse.body.dados.registro.id;

    // 2. Deleta e confirma status 204
    await request(app.server).delete(`/api/registros/${id}`).expect(204);

    // 3. Verifica diretamente no banco que o registro foi removido
    const { rows } = await pool.query(
      'SELECT id FROM registros_zootecnicos WHERE id = $1;',
      [id]
    );
    expect(rows.length).toBe(0);
  });

  test('Deleta registro de óbito e verifica remoção em cascata na tabela obitos', async () => {
    const criarResponse = await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'obito',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: 1,
        categoria: 'vaca acima 36 meses',
        motivo: 'Doenças',
        observacao: 'Animal com febre alta.',
        anexo: {
          tipo_midia: 'imagem',
          caminho_arquivo: '/uploads/registros/obito-documento.jpg',
          nome_original: 'documento-obito.jpg',
        },
      })
      .expect(201);

    const id = criarResponse.body.dados.registro.id;

    await request(app.server).delete(`/api/registros/${id}`).expect(204);

    // Confirma remoção também na tabela de detalhe
    const { rows } = await pool.query(
      'SELECT id FROM obitos WHERE registro_id = $1;',
      [id]
    );
    expect(rows.length).toBe(0);
  });

  test('Retorna 400 ao tentar deletar registro com id inexistente', async () => {
    const idInexistente = '00000000-0000-0000-0000-000000000000';

    const response = await request(app.server)
      .delete(`/api/registros/${idInexistente}`)
      .expect(400);

    expect(response.body).toHaveProperty('erro');
  });

  // GET /api/registros/exportacao — RF008

  test('RF008 - exporta registros em CSV para gerente autorizado', async () => {
    await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'nascimento',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: 4,
        categoria: 'bezerra',
      })
      .expect(201);

    const response = await request(app.server)
      .get('/api/registros/exportacao')
      .set('x-usuario-id', gerenteId)
      .query({ formato: 'csv', tipo: 'nascimento' })
      .expect(200);

    expect(response.headers['content-type']).toContain('text/csv');
    expect(response.headers['content-disposition']).toContain('.csv');
    expect(response.text).toContain('"Retiro"');
    expect(response.text).toContain('"nascimento"');
    expect(response.text).toContain('"bezerra"');
    expect(response.text).not.toContain('"Sincronizado"');
  });

  test('RF008 - exporta registros em Excel para gerente autorizado', async () => {
    await request(app.server)
      .post('/api/registros')
      .send({
        tipo: 'nascimento',
        retiro_id: retiroId,
        capataz_id: capatazId,
        quantidade: 2,
        categoria: 'bezerro',
        observacoes: 'Nascimento saudável no retiro São Miguel.',
      })
      .expect(201);

    const response = await request(app.server)
      .get('/api/registros/exportacao')
      .set('x-usuario-id', gerenteId)
      .query({ formato: 'excel' })
      .buffer(true)
      .parse(parseBinaryResponse)
      .expect(200);

    expect(response.headers['content-type']).toContain(
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    expect(response.headers['content-disposition']).toContain('.xlsx');
    expect(response.body.subarray(0, 2).toString()).toBe('PK');

    const arquivo = await JSZip.loadAsync(response.body);
    const workbook = await arquivo.file('xl/workbook.xml')?.async('string');
    const sharedStrings = await arquivo.file('xl/sharedStrings.xml')?.async('string');
    expect(workbook).toContain('Registros');
    expect(sharedStrings).toContain('bezerro');
    expect(sharedStrings).toContain('Nascimento saudável no retiro São Miguel.');
    expect(sharedStrings).not.toContain('Sincronizado');
  });

  test('RN11 - rejeita exportacao para capataz', async () => {
    const response = await request(app.server)
      .get('/api/registros/exportacao')
      .set('x-usuario-id', capatazId)
      .expect(403);

    expect(response.body).toHaveProperty(
      'erro',
      'Usuario nao possui permissao para exportar dados do rebanho.'
    );
  });

  test('RN12 - rejeita exportacao quando data_inicio e posterior a data_fim', async () => {
    const response = await request(app.server)
      .get('/api/registros/exportacao')
      .set('x-usuario-id', gerenteId)
      .query({ data_inicio: '2026-06-10', data_fim: '2026-06-01' })
      .expect(400);

    expect(response.body).toHaveProperty(
      'erro',
      'A data inicial nao pode ser posterior a data final.'
    );
  });
});
