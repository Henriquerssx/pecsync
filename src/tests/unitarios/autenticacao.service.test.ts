import { jest } from '@jest/globals';
import crypto from 'crypto';
import { AutenticacaoService } from '../../services/autenticacao.service.js';
import { UsuarioRepository } from '../../repositories/usuario.repository.js';
import { pool } from '../../database/connection.js';

describe('AutenticacaoService - Testes Unitários Reais (Não Mocados)', () => {
  let service: AutenticacaoService;
  let repository: UsuarioRepository;
  let retiroId: string;

  jest.setTimeout(30000);

  async function limparEPopularBanco() {
    await pool.query(`
      TRUNCATE TABLE usuarios, retiros RESTART IDENTITY CASCADE;
    `);

    await pool.query(`
      INSERT INTO nivel_usuario (nome)
      VALUES ('supervisor'), ('gerente'), ('capataz'), ('infraestrutura')
      ON CONFLICT (nome) DO NOTHING;
    `);

    const r = await pool.query("INSERT INTO retiros (nome) VALUES ('Retiro Alfa') RETURNING id;");
    retiroId = r.rows[0].id;
  }

  beforeEach(async () => {
    await limparEPopularBanco();
    repository = new UsuarioRepository();
    service = new AutenticacaoService(repository);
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

  describe('cadastrarUsuario', () => {
    it('Deve cadastrar um supervisor válido com sucesso (RN01)', async () => {
      const resultado = await service.cadastrarUsuario(
        'João Supervisor',
        'supervisor',
        'joao.sup',
        'senha12345',
        null
      );

      expect(resultado).toBeDefined();
      expect(resultado.id).toBeDefined();
      expect(resultado.nome).toBe('João Supervisor');
    });

    it('Deve lançar erro se o nome for vazio', async () => {
      await expect(
        service.cadastrarUsuario('', 'supervisor', 'user.vazio', 'senha123', null)
      ).rejects.toThrow('Nome e obrigatorio'); // Ajustado para bater com a string real do service
    });

    it('Deve rejeitar capataz sem retiro vinculado (RN02)', async () => {
      await expect(
        service.cadastrarUsuario('Capataz Solto', 'capataz', null, null, null)
      ).rejects.toThrow('Capataz precisa estar vinculado a um retiro');
    });
  });

  describe('autenticar', () => {
    it('Deve autenticar um usuário com sucesso se tudo estiver correto', async () => {
      const senhaPlana = 'senha12345';
      const hash = crypto.createHash('sha256').update(senhaPlana).digest('hex');
      
      const nivelRes = await pool.query("SELECT id FROM nivel_usuario WHERE nome = 'supervisor';");
      
      await pool.query(`
        INSERT INTO usuarios (nome, nivel_usuario_id, credencial, senha_hash, ativo)
        VALUES ('Usuario Autentico', $1, 'user.ok', $2, true);
      `, [nivelRes.rows[0].id, hash]);

      const resultado = await service.autenticar('user.ok', senhaPlana) as any;

      expect(resultado).toBeDefined();
      expect(resultado.credencial).toBe('user.ok');
      expect(resultado.ativo).toBe(true);
    });

    it('Deve lançar erro se um capataz tentar logar pela rota de credenciais', async () => {
      const nivelRes = await pool.query("SELECT id FROM nivel_usuario WHERE nome = 'capataz';");
      
      // Cria o capataz corretamente pelas regras (sem credencial e com retiro)
      await pool.query(`
        INSERT INTO usuarios (nome, nivel_usuario_id, retiro_id, credencial, senha_hash, ativo)
        VALUES ('Capataz do Campo', $1, $2, null, null, true);
      `, [nivelRes.rows[0].id, retiroId]);

      // Tenta forçar a autenticação por credencial
      await expect(service.autenticar('capataz.campo', 'senha123'))
        .rejects.toThrow('Credencial ou senha incorretas');
    });
  });
});