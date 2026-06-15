import { jest } from '@jest/globals';
import { ChamadosService } from '../../services/chamados.service.js';
import { ChamadosRepository } from '../../repositories/chamados.repository.js';
import { pool } from '../../database/connection.js';

describe('ChamadosService - Testes Unitários Reais (Não Mocados)', () => {
  let service: ChamadosService;
  let repository: ChamadosRepository;

  let retiroId: string;
  let gerenteId: string;
  let infraId: string;

  jest.setTimeout(30000);

  async function buscarNivelId(nome: string): Promise<string> {
    const result = await pool.query('SELECT id FROM nivel_usuario WHERE nome = $1;', [nome]);
    return result.rows[0].id;
  }

  // Função auxiliar consertada: não envia mais credenciais/senha inválidas para o capataz
  async function criarUsuario(nome: string, nivel: string, vinculaRetiro: boolean = false): Promise<string> {
    const nivelId = await buscarNivelId(nivel);
    const rId = vinculaRetiro ? retiroId : null;
    
    const ehCapataz = nivel === 'capataz';
    const credencial = ehCapataz ? null : `${nivel}.teste`;
    const senha = ehCapataz ? null : 'senha_hash';

    const result = await pool.query(
      `INSERT INTO usuarios (nome, nivel_usuario_id, retiro_id, credencial, senha_hash, ativo)
       VALUES ($1, $2, $3, $4, $5, true)
       RETURNING id;`,
      [nome, nivelId, rId, credencial, senha]
    );

    return result.rows[0].id;
  }

  async function limparEPopularBanco() {
    await pool.query(`
      TRUNCATE TABLE chamados_manutencao, usuarios, retiros RESTART IDENTITY CASCADE;
    `);

    await pool.query(`
      INSERT INTO nivel_usuario (nome)
      VALUES ('supervisor'), ('gerente'), ('capataz'), ('infraestrutura')
      ON CONFLICT (nome) DO NOTHING;
    `);

    const r = await pool.query("INSERT INTO retiros (nome) VALUES ('Retiro Teste') RETURNING id;");
    retiroId = r.rows[0].id;

    gerenteId = await criarUsuario('Gerente Geral', 'gerente');
    infraId = await criarUsuario('Técnico Infra', 'infraestrutura');
  }

  beforeEach(async () => {
    await limparEPopularBanco();
    repository = new ChamadosRepository();
    service = new ChamadosService(repository);
  });

  afterAll(async () => {
    try {
      await limparEPopularBanco();
      const pgPool = pool as any;
      if (pgPool && !pgPool.ending && typeof pgPool.end === 'function') {
        await pool.end();
      }
    } catch (e) {}
  });

  describe('criarChamado', () => {
    it('Deve lançar erro se o id do usuário solicitante for omisso', async () => {
      const p = { aberto_por_id: '  ', titulo: 'Manutenção Cerca', descricao: 'Quebrada' } as any;
      await expect(service.criarChamado(p)).rejects.toThrow('aberto_por_id e obrigatorio');
    });

    it('Deve criar um chamado com sucesso quando os dados forem válidos', async () => {
      const payload = {
        aberto_por_id: gerenteId,
        retiro_id: retiroId,
        titulo: 'Problema no Gerador',
        descricao: 'Parou de funcionar repentinamente',
        prioridade: 'alta'
      };

      const res = await service.criarChamado(payload as any);
      expect(res).toBeDefined();
      expect(res.id).toBeDefined();
      expect(res.titulo).toBe('Problema no Gerador');
    });
  });

  describe('listar, buscar e atualizar chamados', () => {
    it('Deve rejeitar a listagem de chamados se o usuário requisitante não for da infraestrutura', async () => {
      await expect(service.listarChamados({ usuario_id: gerenteId }))
        .rejects.toThrow('Somente membros do Time de Infraestrutura');
    });

    it('Deve listar chamados com sucesso para usuário da infraestrutura', async () => {
      const res = await service.listarChamados({ usuario_id: infraId });
      expect(Array.isArray(res)).toBe(true);
    });
  });
});
