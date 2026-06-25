import { jest } from '@jest/globals';
import request from 'supertest';
import { buildApp } from '../../app.js';
import { pool } from '../../database/connection.js';

let app: ReturnType<typeof buildApp>;

let retiroId: string;
let capatazId: string;
let supervisorId: string;
let infraId: string;
let gerenteId: string;

jest.setTimeout(30000);

async function buscarNivelId(nome: string): Promise<string> {
  const result = await pool.query(
    'SELECT id FROM nivel_usuario WHERE nome = $1;',
    [nome],
  );

  return result.rows[0].id;
}

async function criarUsuario(nome: string, nivel: string, retiro_id: string | null = null): Promise<string> {
  const nivelId = await buscarNivelId(nivel);
  const result = await pool.query(
    `INSERT INTO usuarios (nome, nivel_usuario_id, retiro_id, credencial, senha_hash, ativo)
     VALUES ($1, $2, $3, $4, $5, true)
     RETURNING id;`,
    [
      nome,
      nivelId,
      retiro_id,
      nivel === 'capataz' ? null : `${nivel}.${nome.toLowerCase().replace(/\s+/g, '.')}`,
      nivel === 'capataz' ? null : 'senha_hash_teste',
    ],
  );

  return result.rows[0].id;
}

async function criarChamadoTeste(
  titulo: string,
  prioridade: 'baixa' | 'media' | 'alta',
  status_chamado: 'aberto' | 'em_andamento' | 'concluido' = 'aberto',
): Promise<string> {
  const result = await pool.query(
    `INSERT INTO chamados_manutencao
       (aberto_por_id, retiro_id, titulo, descricao, prioridade, status_chamado)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id;`,
    [capatazId, retiroId, titulo, `Descricao de ${titulo}`, prioridade, status_chamado],
  );

  return result.rows[0].id;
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

  const retiroResult = await pool.query(
    `INSERT INTO retiros (nome, descricao, ativo)
     VALUES ('Retiro Chamados', 'Retiro usado nos testes de chamados', true)
     RETURNING id;`,
  );
  retiroId = retiroResult.rows[0].id;

  capatazId = await criarUsuario('Capataz Chamados', 'capataz', retiroId);
  supervisorId = await criarUsuario('Supervisor Chamados', 'supervisor');
  infraId = await criarUsuario('Infra Chamados', 'infraestrutura');
  gerenteId = await criarUsuario('Gerente Chamados', 'gerente');
}

describe('Endpoints de chamados de manutencao (/api/chamados)', () => {
  beforeAll(async () => {
    app = buildApp();
    await app.ready();
  });

  beforeEach(async () => {
    await limparEPopularBanco();
  });

  afterAll(async () => {
    await limparEPopularBanco();
    await pool.end();
    await app.close();
  });

  // CT14 - Criação de chamado de manutenção
  test('RF015 - cria chamado de manutencao e retorna 201 com dados persistidos', async () => {
    const response = await request(app.server)
      .post('/api/chamados')
      .send({
        aberto_por_id: capatazId,
        retiro_id: retiroId,
        titulo: 'Bomba com falha',
        descricao: 'Bomba do reservatorio parou de funcionar.',
        prioridade: 'alta',
      })
      .expect(201);

    expect(response.body).toHaveProperty('mensagem', 'Chamado criado com sucesso.');
    expect(response.body.dados).toMatchObject({
      aberto_por_id: capatazId,
      retiro_id: retiroId,
      titulo: 'Bomba com falha',
      descricao: 'Bomba do reservatorio parou de funcionar.',
      prioridade: 'alta',
      status_chamado: 'aberto',
    });

    const chamadoNoBanco = await pool.query(
      'SELECT * FROM chamados_manutencao WHERE id = $1;',
      [response.body.dados.id],
    );
    expect(chamadoNoBanco.rows.length).toBe(1);
  });

  test('RF015 - permite supervisor abrir chamado de manutencao', async () => {
    const response = await request(app.server)
      .post('/api/chamados')
      .send({
        aberto_por_id: supervisorId,
        retiro_id: retiroId,
        titulo: 'Manutencao solicitada pelo supervisor',
        descricao: 'Supervisor identificou necessidade de manutencao.',
      })
      .expect(201);

    expect(response.body.dados).toMatchObject({
      aberto_por_id: supervisorId,
      status_chamado: 'aberto',
    });
  });

  test('RF015 - permite gerente abrir chamado de manutencao', async () => {
    const response = await request(app.server)
      .post('/api/chamados')
      .send({
        aberto_por_id: gerenteId,
        retiro_id: retiroId,
        titulo: 'Manutencao solicitada pelo gerente',
        descricao: 'Gerente abriu uma demanda operacional.',
      })
      .expect(201);

    expect(response.body.dados).toMatchObject({
      aberto_por_id: gerenteId,
      status_chamado: 'aberto',
    });
  });

  test('RN - rejeita abertura de chamado por usuario de infraestrutura', async () => {
    const response = await request(app.server)
      .post('/api/chamados')
      .send({
        aberto_por_id: infraId,
        retiro_id: retiroId,
        titulo: 'Chamado aberto pela infraestrutura',
        descricao: 'Infraestrutura nao deve abrir chamados.',
      })
      .expect(400);

    expect(response.body).toHaveProperty(
      'erro',
      'Somente capataz, supervisor ou gerente podem abrir chamados.',
    );
  });

  test('RN09 - rejeita chamado com titulo em branco', async () => {
    const response = await request(app.server)
      .post('/api/chamados')
      .send({
        aberto_por_id: capatazId,
        retiro_id: retiroId,
        titulo: '   ',
        descricao: 'Descricao valida.',
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro', 'O titulo do chamado e obrigatorio.');
  });

  test('Validacao - rejeita criacao de chamado com campo obrigatorio ausente', async () => {
    const response = await request(app.server)
      .post('/api/chamados')
      .send({
        aberto_por_id: capatazId,
        retiro_id: retiroId,
        titulo: 'Chamado sem descricao',
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro');
  });

  // CT15 - Vínculo de anexo a chamado existente
  test('RF016 - vincula anexo de imagem a chamado existente', async () => {
    const chamadoId = await criarChamadoTeste('Cerca rompida', 'media');

    const response = await request(app.server)
      .post('/api/chamados/anexos')
      .send({
        chamado_id: chamadoId,
        tipo_midia: 'imagem',
        caminho_arquivo: '/uploads/chamados/foto-relato.jpg',
        nome_original: 'foto-relato.jpg',
      })
      .expect(201);

    expect(response.body).toHaveProperty('mensagem', 'Anexo vinculado ao chamado com sucesso.');
    expect(response.body.dados).toMatchObject({
      chamado_id: chamadoId,
      tipo_midia: 'imagem',
      caminho_arquivo: '/uploads/chamados/foto-relato.jpg',
      nome_original: 'foto-relato.jpg',
    });
  });

  test('RF016 - rejeita anexo para chamado inexistente', async () => {
    const response = await request(app.server)
      .post('/api/chamados/anexos')
      .send({
        chamado_id: '00000000-0000-0000-0000-000000000000',
        tipo_midia: 'imagem',
        caminho_arquivo: '/uploads/chamados/foto.jpg',
        nome_original: 'foto.jpg',
      })
      .expect(400);

    expect(response.body).toHaveProperty('erro', 'Chamado nao encontrado.');
  });

  // CT16 - Listagem de chamados filtrada por status e ordenada por prioridade
  test('RF017/RF023 - lista chamados para infraestrutura filtrando status e ordenando prioridade', async () => {
    await criarChamadoTeste('Baixa aberto', 'baixa', 'aberto');
    await criarChamadoTeste('Alta aberto', 'alta', 'aberto');
    await criarChamadoTeste('Media concluido', 'media', 'concluido');

    const response = await request(app.server)
      .get('/api/chamados')
      .query({
        usuario_id: infraId,
        status_chamado: 'aberto',
        ordenar: 'prioridade',
      })
      .expect(200);

    expect(response.body).toHaveProperty('mensagem', 'Chamados listados com sucesso.');
    expect(response.body.dados).toHaveLength(2);
    expect(response.body.dados.map((chamado: any) => chamado.titulo)).toEqual([
      'Alta aberto',
      'Baixa aberto',
    ]);
    expect(response.body.dados.every((chamado: any) => chamado.status_chamado === 'aberto')).toBe(true);
  });

  // CT17 - Consulta de detalhes do chamado com anexos
  test('RF018 - busca detalhes do chamado com retiro, solicitante e anexos', async () => {
    const chamadoId = await criarChamadoTeste('Detalhe chamado', 'alta', 'em_andamento');
    await pool.query(
      `INSERT INTO anexos (chamado_id, tipo_midia, caminho_arquivo, nome_original)
       VALUES ($1, 'imagem', '/uploads/chamados/detalhe.jpg', 'detalhe.jpg');`,
      [chamadoId],
    );

    const response = await request(app.server)
      .get(`/api/chamados/${chamadoId}`)
      .query({ usuario_id: infraId })
      .expect(200);

    expect(response.body).toHaveProperty('mensagem', 'Chamado encontrado com sucesso.');
    expect(response.body.dados).toMatchObject({
      id: chamadoId,
      titulo: 'Detalhe chamado',
      retiro_nome: 'Retiro Chamados',
      solicitante_nome: 'Capataz Chamados',
      solicitante_nivel: 'capataz',
    });
    expect(response.body.dados.anexos).toHaveLength(1);
    expect(response.body.dados.anexos[0]).toMatchObject({
      tipo_midia: 'imagem',
      nome_original: 'detalhe.jpg',
    });
  });

  test('RF018 - retorna erro ao consultar chamado inexistente por ID', async () => {
    const response = await request(app.server)
      .get('/api/chamados/00000000-0000-0000-0000-000000000000')
      .query({ usuario_id: infraId })
      .expect(400);

    expect(response.body).toHaveProperty('erro', 'Chamado nao encontrado.');
  });

  // CT18 - Alteração de status do chamado
  test('RF019 - altera status do chamado para concluido', async () => {
    const chamadoId = await criarChamadoTeste('Fechar chamado', 'media', 'aberto');

    const response = await request(app.server)
      .patch(`/api/chamados/${chamadoId}/status`)
      .send({
        usuario_id: infraId,
        status_chamado: 'concluido',
      })
      .expect(200);

    expect(response.body).toHaveProperty('mensagem', 'Status do chamado atualizado com sucesso.');
    expect(response.body.dados).toMatchObject({
      id: chamadoId,
      status_chamado: 'concluido',
    });
  });

  // CT19 - Atualização de prioridade do chamado
  test('RF022 - atualiza prioridade do chamado', async () => {
    const chamadoId = await criarChamadoTeste('Priorizar chamado', 'baixa', 'aberto');

    const response = await request(app.server)
      .patch(`/api/chamados/${chamadoId}/prioridade`)
      .send({
        usuario_id: infraId,
        prioridade: 'alta',
      })
      .expect(200);

    expect(response.body).toHaveProperty('mensagem', 'Prioridade do chamado atualizada com sucesso.');
    expect(response.body.dados).toMatchObject({
      id: chamadoId,
      prioridade: 'alta',
    });
  });

  test('RN - rejeita operacao de infraestrutura feita por usuario gerente', async () => {
    await criarChamadoTeste('Chamado protegido', 'media', 'aberto');

    const response = await request(app.server)
      .get('/api/chamados')
      .query({ usuario_id: gerenteId })
      .expect(400);

    expect(response.body).toHaveProperty(
      'erro',
      'Somente membros do Time de Infraestrutura podem executar esta operacao.',
    );
  });
});
