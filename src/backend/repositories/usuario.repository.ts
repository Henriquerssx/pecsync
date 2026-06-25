// Repositório de Usuários 
import { pool } from '../database/connection.js';
import { NivelUsuario, NivelUsuarioNome, NovoUsuario, Retiro, Usuario } from '../models/usuario.model.js';

// Consulta base para buscar usuários 
const usuarioSelect = `
  SELECT
    u.id,
    u.nivel_usuario_id,
    u.retiro_id,
    u.nome,
    u.credencial,
    u.senha_hash,
    u.ativo,
    nu.id AS nivel_id,
    nu.nome AS nivel_nome,
    r.id AS retiro_id_join,
    r.nome AS retiro_nome,
    r.descricao AS retiro_descricao,
    r.ativo AS retiro_ativo
  FROM usuarios u
  INNER JOIN nivel_usuario nu ON nu.id = u.nivel_usuario_id
  LEFT JOIN retiros r ON r.id = u.retiro_id
`;

function normalizarTextoAutenticacao(valor: string | null | undefined): string {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

// modelo para mapear os resultados da consulta 
type UsuarioRow = {
  id: string;
  nivel_usuario_id: string;
  retiro_id: string | null;
  nome: string;
  credencial: string | null;
  senha_hash: string | null;
  ativo: boolean;
  nivel_id: string;
  nivel_nome: NivelUsuarioNome;
  retiro_id_join: string | null;
  retiro_nome: string | null;
  retiro_descricao: string | null;
  retiro_ativo: boolean | null;
};


export class UsuarioRepository {
    // Buscar nível de usuário por nome
  async findNivelByNome(nome: NivelUsuarioNome): Promise<NivelUsuario | null> {
    const result = await pool.query<NivelUsuario>(
      'SELECT id, nome FROM nivel_usuario WHERE nome = $1;',
      [nome],
    );
    return result.rows[0] || null;
  }
  // Buscar usuário por credencial
  async findByCredencial(credencial: string): Promise<Usuario | null> {
    const result = await pool.query<UsuarioRow>(
      `${usuarioSelect} WHERE u.credencial IS NOT NULL;`,
    );

    const credencialNormalizada = normalizarTextoAutenticacao(credencial);
    const row = result.rows.find((usuario) => (
      normalizarTextoAutenticacao(usuario.credencial) === credencialNormalizada
    ));

    return row ? this.toUsuario(row) : null;
  }
  // Buscar usuário por nome e nível de capataz
  async findByNomeECapataz(nome: string): Promise<Usuario | null> {
  const result = await pool.query<UsuarioRow>(
    `${usuarioSelect} WHERE nu.nome = 'capataz';`,
  );

  const nomeNormalizado = normalizarTextoAutenticacao(nome);
  const row = result.rows.find((usuario) => (
    normalizarTextoAutenticacao(usuario.nome) === nomeNormalizado
  ));

  return row ? this.toUsuario(row) : null;
}
  // Buscar usuário por ID
  async findById(id: string): Promise<Usuario | null> {
    const result = await pool.query<UsuarioRow>(
      `${usuarioSelect} WHERE u.id = $1;`,
      [id],
    );
    return result.rows[0] ? this.toUsuario(result.rows[0]) : null;
  }
  // Criar novo usuário
  async create(data: NovoUsuario): Promise<Usuario> {
    const nivel = await this.findNivelByNome(data.nivel);
    if (!nivel) {
      throw new Error('Nivel de usuario inexistente');
    }
    // Validar requisitos específicos para capataz
    const sql = `
      INSERT INTO usuarios (nivel_usuario_id, retiro_id, nome, credencial, senha_hash, ativo)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id;
    `;
    const params = [
      nivel.id,
      data.retiro_id ?? null,
      data.nome,
      data.credencial ?? null,
      data.senha_hash ?? null,
      data.ativo ?? true,
    ];
    const result = await pool.query<{ id: string }>(sql, params);
    const usuario = await this.findById(result.rows[0].id);
    if (!usuario) {
      throw new Error('Usuario criado nao encontrado');
    }
    return usuario;
  }

  async createRetiro(nome: string, descricao?: string | null): Promise<Retiro> {
    const result = await pool.query<Retiro>(
      'INSERT INTO retiros (nome, descricao, ativo) VALUES ($1, $2, TRUE) RETURNING id, nome, descricao, ativo;',
      [nome, descricao ?? null],
    );
    return result.rows[0];
  }

  async findRetirosAtivos(): Promise<Retiro[]> {
    const result = await pool.query<Retiro>(
      `SELECT id, nome, descricao, ativo
       FROM retiros
       WHERE ativo IS TRUE
       ORDER BY nome ASC;`,
    );
    return result.rows;
  }
  // Buscar todos os usuários
  async findAll(): Promise<Usuario[]> {
    const result = await pool.query<UsuarioRow>(`${usuarioSelect} ORDER BY u.nome ASC;`);
    return result.rows.map((row: UsuarioRow) => this.toUsuario(row));
  }

  async findByNiveis(niveis: NivelUsuarioNome[]): Promise<Usuario[]> {
    const result = await pool.query<UsuarioRow>(
      `${usuarioSelect}
       WHERE nu.nome = ANY($1::text[])
       ORDER BY nu.nome ASC, u.nome ASC;`,
      [niveis],
    );

    return result.rows.map((row: UsuarioRow) => this.toUsuario(row));
  }
  // Deletar todos os usuários (para testes)
  async deleteAllUsuarios(): Promise<void> {
    await pool.query('DELETE FROM usuarios_especialidades;');
    await pool.query('DELETE FROM usuarios;');
  }
   // Mapear os campos do resultado da consulta para o modelo de usuário
  private toUsuario(row: UsuarioRow): Usuario {
    return {
      id: row.id,
      nivel_usuario_id: row.nivel_usuario_id,
      retiro_id: row.retiro_id,
      nome: row.nome,
      credencial: row.credencial,
      senha_hash: row.senha_hash,
      ativo: row.ativo,
      nivel: {
        id: row.nivel_id,
        nome: row.nivel_nome,
      },
      retiro: row.retiro_id_join
        ? {
            id: row.retiro_id_join,
            nome: row.retiro_nome as string,
            descricao: row.retiro_descricao,
            ativo: row.retiro_ativo as boolean,
          }
        : null,
    };
  }
}
