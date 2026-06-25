import { jest } from '@jest/globals';
import { RegistrosRepository } from '../../repositories/registros.repository.js';
import { RegistrosService } from '../../services/registros.service.js';
import { pool } from '../../database/connection.js';

describe('RegistrosService - Testes Unitarios Reais (Nao Mocados)', () => {
  let service: RegistrosService;
  let registrosRepository: RegistrosRepository;

  let retiroId: string;
  let gerenteId: string;
  let capatazId: string;

  jest.setTimeout(30000);

  async function limparEPopularBanco() {
    await pool.query(`
      TRUNCATE TABLE anexos, transferencias, obitos, nascimentos, registros_zootecnicos, usuarios, retiros RESTART IDENTITY CASCADE;
    `);

    await pool.query(`
      INSERT INTO nivel_usuario (nome)
      VALUES ('supervisor'), ('gerente'), ('capataz'), ('infraestrutura')
      ON CONFLICT (nome) DO NOTHING;
    `);

    const retiroResult = await pool.query("INSERT INTO retiros (nome) VALUES ('Retiro Central') RETURNING id;");
    retiroId = retiroResult.rows[0].id;

    const nvGerente = await pool.query("SELECT id FROM nivel_usuario WHERE nome = 'gerente';");
    const usuarioResult = await pool.query(`
      INSERT INTO usuarios (nome, nivel_usuario_id, credencial, senha_hash, ativo)
      VALUES ('Gerente de Operacoes', $1, 'gerente.ops', 'senha_real_hash', true)
      RETURNING id;
    `, [nvGerente.rows[0].id]);
    gerenteId = usuarioResult.rows[0].id;

    const nvCapataz = await pool.query("SELECT id FROM nivel_usuario WHERE nome = 'capataz';");
    const capatazResult = await pool.query(`
      INSERT INTO usuarios (nome, nivel_usuario_id, retiro_id, credencial, senha_hash, ativo)
      VALUES ('Capataz Auxiliar', $1, $2, null, null, true)
      RETURNING id;
    `, [nvCapataz.rows[0].id, retiroId]);
    capatazId = capatazResult.rows[0].id;
  }

  beforeEach(async () => {
    await limparEPopularBanco();
    registrosRepository = new RegistrosRepository();
    service = new RegistrosService(registrosRepository);
  });

  afterAll(async () => {
    try {
      await limparEPopularBanco();
      const pgPool = pool as any;
      if (pgPool && !pgPool.ending && typeof pgPool.end === 'function') {
        await pool.end();
      }
    } catch (erro) {}
  });

  describe('listar e buscar', () => {
    it('Deve retornar listagem de registros filtrados do banco por periodo', async () => {
      await pool.query(`
        INSERT INTO registros_zootecnicos (retiro_id, capataz_id, tipo, quantidade, data_registro, observacoes)
        VALUES ($1, $2, 'nascimento', 5, '2026-06-11', 'Nascimento de bezerros');
      `, [retiroId, capatazId]);

      const res = await service.listarRegistrosZootecnicos({
        data_inicio: '2026-06-01',
        data_fim: '2026-06-30',
      }) as any[];

      expect(res).toHaveLength(1);
      expect(res[0].tipo).toBe('nascimento');
    });

    it('Deve retornar o registro encontrado por ID', async () => {
      const insertRes = await pool.query(`
        INSERT INTO registros_zootecnicos (retiro_id, capataz_id, tipo, quantidade, data_registro, observacoes)
        VALUES ($1, $2, 'obito', 1, '2026-06-11', 'Morte por causas naturais')
        RETURNING id;
      `, [retiroId, capatazId]);
      const registroId = insertRes.rows[0].id;

      const res = await service.buscarRegistroZootecnicoPorId(registroId) as any;
      expect(res).toBeDefined();
      expect(res.id).toBe(registroId);
    });
  });

  describe('criarRegistroZootecnico', () => {
    it('Deve lancar erro se a quantidade for menor ou igual a zero (RN14)', async () => {
      const payload = {
        retiro_id: retiroId,
        capataz_id: capatazId,
        tipo: 'nascimento',
        quantidade: 0,
        data_registro: '2026-06-11',
        categoria: 'bezerro',
      };

      await expect(service.criarRegistroZootecnico(payload as any))
        .rejects.toThrow('A quantidade deve ser maior que zero.');
    });

    it('Deve permitir criacao se data_registro for omitida', async () => {
      const payload = {
        retiro_id: retiroId,
        capataz_id: capatazId,
        tipo: 'nascimento',
        quantidade: 10,
        observacoes: 'Gado novo',
        categoria: 'bezerro',
      };

      const res = await service.criarRegistroZootecnico(payload as any) as any;
      expect(res.dados.registro.id).toBeDefined();
      expect(res.dados.registro.quantidade).toBe(10);
      expect(res.dados.detalhe.categoria).toBe('bezerro');
      expect(res.inserido).toBe(true);
    });

    it('Deve persistir o registro com sucesso se passar por todas as validacoes', async () => {
      const payload = {
        retiro_id: retiroId,
        capataz_id: capatazId,
        tipo: 'nascimento',
        quantidade: 3,
        data_registro: '2026-06-11',
        observacoes: 'Nascimento saudavel no retiro.',
        categoria: 'bezerra',
      };

      const res = await service.criarRegistroZootecnico(payload as any) as any;
      expect(res.dados.registro.quantidade).toBe(3);
      expect(res.dados.detalhe.categoria).toBe('bezerra');

      const checkBanco = await pool.query('SELECT * FROM registros_zootecnicos WHERE id = $1;', [res.dados.registro.id]);
      expect(checkBanco.rows).toHaveLength(1);
    });
  });

  describe('atualizarRegistroZootecnico', () => {
    let registroIdParaAtualizar: string;

    beforeEach(async () => {
      const insertRes = await pool.query(`
        INSERT INTO registros_zootecnicos (retiro_id, capataz_id, tipo, quantidade, data_registro, observacoes)
        VALUES ($1, $2, 'nascimento', 1, '2026-06-11', 'Registro Inicial')
        RETURNING id;
      `, [retiroId, capatazId]);
      registroIdParaAtualizar = insertRes.rows[0].id;

      await pool.query(`
        INSERT INTO nascimentos (registro_id, categoria)
        VALUES ($1, 'bezerro');
      `, [registroIdParaAtualizar]);
    });

    it('Deve atualizar registro com sucesso se payload for valido', async () => {
      const res = await service.atualizarRegistroZootecnico(
        registroIdParaAtualizar,
        { tipo: 'nascimento', quantidade: 12 } as any,
      ) as any;

      expect(res.registro.quantidade).toBe(12);
    });
  });

  describe('exportarRegistros', () => {
    it('Deve falhar se o usuario solicitante nao tiver permissao de acesso', async () => {
      const nvCapataz = await pool.query("SELECT id FROM nivel_usuario WHERE nome = 'capataz';");
      const capatazRes = await pool.query(`
        INSERT INTO usuarios (nome, nivel_usuario_id, retiro_id, credencial, senha_hash, ativo)
        VALUES ('Capataz do Campo', $1, $2, null, null, true)
        RETURNING id;
      `, [nvCapataz.rows[0].id, retiroId]);

      await expect(service.exportarRegistros({ usuario_id: capatazRes.rows[0].id, formato: 'excel' }))
        .rejects.toThrow('Usuario nao possui permissao para exportar dados do rebanho.');
    });

    it('Deve gerar um arquivo XLSX valido (Buffer) estruturado contendo os dados reais', async () => {
      const insertRes = await pool.query(`
        INSERT INTO registros_zootecnicos (retiro_id, capataz_id, tipo, quantidade, data_registro, observacoes)
        VALUES ($1, $2, 'nascimento', 15, '2026-05-10', 'Bezerros Nelore')
        RETURNING id;
      `, [retiroId, capatazId]);

      await pool.query(`
        INSERT INTO nascimentos (registro_id, categoria)
        VALUES ($1, 'bezerro');
      `, [insertRes.rows[0].id]);

      const resultadoExportacao = await service.exportarRegistros({
        usuario_id: gerenteId,
        data_inicio: '2026-05-01',
        data_fim: '2026-05-30',
        formato: 'excel',
      });

      expect(resultadoExportacao.conteudo).toBeInstanceOf(Buffer);
      expect(resultadoExportacao.contentType).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    });
  });
});
