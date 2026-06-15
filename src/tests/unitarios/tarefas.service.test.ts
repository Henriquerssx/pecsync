import { jest } from '@jest/globals';
import { pool } from '../../database/connection.js';
import { TarefasRepository } from '../../repositories/tarefas.repository.js';
import { TarefasService } from '../../services/tarefas.service.js';

describe('TarefasService - Testes Unitarios Reais (Nao Mocados)', () => {
  let service: TarefasService;
  let repository: TarefasRepository;

  let retiroId: string;
  let outroRetiroId: string;
  let supervisorId: string;

  jest.setTimeout(30000);

  async function buscarNivelId(nome: string): Promise<string> {
    const result = await pool.query('SELECT id FROM nivel_usuario WHERE nome = $1;', [nome]);
    return result.rows[0].id;
  }

  async function limparEPopularBanco() {
    await pool.query(`
      TRUNCATE TABLE tarefas, usuarios, retiros RESTART IDENTITY CASCADE;
    `);

    await pool.query(`
      INSERT INTO nivel_usuario (nome)
      VALUES ('supervisor'), ('gerente'), ('capataz'), ('infraestrutura')
      ON CONFLICT (nome) DO NOTHING;
    `);

    const retiroResult = await pool.query(`
      INSERT INTO retiros (nome)
      VALUES ('Retiro Tarefas'), ('Retiro Alternativo')
      RETURNING id, nome;
    `);

    retiroId = retiroResult.rows.find((row) => row.nome === 'Retiro Tarefas').id;
    outroRetiroId = retiroResult.rows.find((row) => row.nome === 'Retiro Alternativo').id;

    const nivelSupervisorId = await buscarNivelId('supervisor');
    const supervisorResult = await pool.query(
      `INSERT INTO usuarios (nome, nivel_usuario_id, credencial, senha_hash, ativo)
       VALUES ('Supervisor de Tarefas', $1, 'supervisor.tarefas', 'senha_hash', true)
       RETURNING id;`,
      [nivelSupervisorId],
    );

    supervisorId = supervisorResult.rows[0].id;
  }

  beforeEach(async () => {
    await limparEPopularBanco();
    repository = new TarefasRepository();
    service = new TarefasService(repository);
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

  describe('criarTarefa', () => {
    it('Deve criar e persistir uma tarefa valida com valores padrao do banco (RN04)', async () => {
      const resultado = await service.criarTarefa({
        criado_por: supervisorId,
        retiro_id: retiroId,
        titulo: 'Vacinacao Geral',
        data_tarefa: '2026-06-15',
      });

      expect(resultado.id).toBeDefined();
      expect(resultado.titulo).toBe('Vacinacao Geral');
      expect(resultado.prioridade).toBe('media');
      expect(resultado.recorrencia).toBe('unica');
      expect(resultado.status_tarefa).toBe('pendente');

      const checkBanco = await pool.query('SELECT * FROM tarefas WHERE id = $1;', [resultado.id]);
      expect(checkBanco.rows).toHaveLength(1);
      expect(checkBanco.rows[0].criado_por).toBe(supervisorId);
      expect(checkBanco.rows[0].retiro_id).toBe(retiroId);
    });

    it('Deve lancar erro se o titulo for vazio ou composto apenas por espacos (RN04)', async () => {
      await expect(
        service.criarTarefa({
          criado_por: supervisorId,
          retiro_id: retiroId,
          titulo: '    ',
          data_tarefa: '2026-06-15',
        }),
      ).rejects.toThrow('vazio');
    });

    it('Deve lancar erro se o formato da data fornecida for invalido', async () => {
      await expect(
        service.criarTarefa({
          criado_por: supervisorId,
          retiro_id: retiroId,
          titulo: 'Manejo',
          data_tarefa: 'data_torta',
        }),
      ).rejects.toThrow('data_tarefa');
    });
  });

  describe('listarTarefas', () => {
    it('Deve listar tarefas aplicando filtros reais por retiro e data_tarefa', async () => {
      await service.criarTarefa({
        criado_por: supervisorId,
        retiro_id: retiroId,
        titulo: 'Tarefa do retiro certo',
        data_tarefa: '2026-06-15',
      });
      await service.criarTarefa({
        criado_por: supervisorId,
        retiro_id: outroRetiroId,
        titulo: 'Tarefa de outro retiro',
        data_tarefa: '2026-06-15',
      });
      await service.criarTarefa({
        criado_por: supervisorId,
        retiro_id: retiroId,
        titulo: 'Tarefa de outra data',
        data_tarefa: '2026-06-16',
      });

      const resultado = await service.listarTarefas({
        retiro_id: retiroId,
        data_tarefa: '2026-06-15',
      });

      expect(resultado).toHaveLength(1);
      expect(resultado[0].titulo).toBe('Tarefa do retiro certo');
      expect(resultado[0].retiro_id).toBe(retiroId);
    });
  });

  describe('atualizarTarefa', () => {
    it('Deve atualizar os dados de uma tarefa com sucesso', async () => {
      const tarefa = await service.criarTarefa({
        criado_por: supervisorId,
        retiro_id: retiroId,
        titulo: 'Titulo original',
        data_tarefa: '2026-06-15',
      });

      const resultado = await service.atualizarTarefa(tarefa.id, {
        titulo: 'Novo Titulo',
        prioridade: 'alta',
        status_tarefa: 'em_andamento',
      });

      expect(resultado.titulo).toBe('Novo Titulo');
      expect(resultado.prioridade).toBe('alta');
      expect(resultado.status_tarefa).toBe('em_andamento');
    });

    it('Deve lancar erro se tentar atualizar o titulo para vazio', async () => {
      const tarefa = await service.criarTarefa({
        criado_por: supervisorId,
        retiro_id: retiroId,
        titulo: 'Tarefa valida',
        data_tarefa: '2026-06-15',
      });

      await expect(service.atualizarTarefa(tarefa.id, { titulo: '   ' }))
        .rejects.toThrow('vazio');
    });

    it('Deve lancar erro se atualizar utilizando uma data invalida', async () => {
      const tarefa = await service.criarTarefa({
        criado_por: supervisorId,
        retiro_id: retiroId,
        titulo: 'Tarefa valida',
        data_tarefa: '2026-06-15',
      });

      await expect(service.atualizarTarefa(tarefa.id, { data_tarefa: 'data-errada' }))
        .rejects.toThrow('data_tarefa');
    });
  });

  describe('deletarTarefa', () => {
    it('Deve remover a tarefa persistida no banco', async () => {
      const tarefa = await service.criarTarefa({
        criado_por: supervisorId,
        retiro_id: retiroId,
        titulo: 'Tarefa para deletar',
        data_tarefa: '2026-06-15',
      });

      await service.deletarTarefa(tarefa.id);

      const checkBanco = await pool.query('SELECT id FROM tarefas WHERE id = $1;', [tarefa.id]);
      expect(checkBanco.rows).toHaveLength(0);
    });
  });
});
