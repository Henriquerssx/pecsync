import { pool } from '../database/connection.js';
import {
  Anexo,
  ChamadoDetalhado,
  ChamadoManutencao,
  CriarAnexoChamadoPayload,
  CriarChamadoPayload,
  PrioridadeChamado,
  StatusChamado,
} from '../models/chamado.model.js';

export class ChamadosRepository {
  async buscarNivelUsuarioAtivo(usuarioId: string): Promise<string | null> {
    const result = await pool.query<{ nome: string }>(
      `SELECT nu.nome
       FROM usuarios u
       JOIN nivel_usuario nu ON nu.id = u.nivel_usuario_id
       WHERE u.id = $1 AND u.ativo = TRUE;`,
      [usuarioId],
    );

    return result.rows[0]?.nome ?? null;
  }

  async criarChamado(payload: CriarChamadoPayload): Promise<ChamadoManutencao> {
    const colunas = ['aberto_por_id', 'retiro_id', 'titulo', 'descricao'];
    const valores: unknown[] = [
      payload.aberto_por_id,
      payload.retiro_id,
      payload.titulo,
      payload.descricao,
    ];

    if (payload.prioridade !== undefined) {
      colunas.push('prioridade');
      valores.push(payload.prioridade);
    }

    const placeholders = valores.map((_, index) => `$${index + 1}`).join(', ');
    const result = await pool.query<ChamadoManutencao>(
      `INSERT INTO chamados_manutencao (${colunas.join(', ')})
       VALUES (${placeholders})
       RETURNING *;`,
      valores,
    );

    return result.rows[0];
  }

  async criarAnexoChamado(payload: CriarAnexoChamadoPayload): Promise<Anexo> {
    const result = await pool.query<Anexo>(
      `INSERT INTO anexos (chamado_id, tipo_midia, caminho_arquivo, nome_original)
       VALUES ($1, $2, $3, $4)
       RETURNING *;`,
      [payload.chamado_id, payload.tipo_midia, payload.caminho_arquivo, payload.nome_original],
    );

    return result.rows[0];
  }

  async usuarioEhInfraestrutura(usuarioId: string): Promise<boolean> {
    return await this.buscarNivelUsuarioAtivo(usuarioId) === 'infraestrutura';
  }

  async chamadoExiste(chamadoId: string): Promise<boolean> {
    const result = await pool.query<{ id: string }>(
      `SELECT id FROM chamados_manutencao WHERE id = $1;`,
      [chamadoId],
    );

    return result.rows.length > 0;
  }

  async listarChamados(
    status?: StatusChamado,
    ordenarPorPrioridade = false,
    abertoPorId?: string,
  ): Promise<ChamadoDetalhado[]> {
    const valores: unknown[] = [];
    const filtros: string[] = [];

    if (status !== undefined) {
      valores.push(status);
      filtros.push(`c.status_chamado = $${valores.length}`);
    }

    if (abertoPorId !== undefined) {
      valores.push(abertoPorId);
      filtros.push(`c.aberto_por_id = $${valores.length}`);
    }

    const where = filtros.length > 0 ? `WHERE ${filtros.join(' AND ')}` : '';
    const orderBy = ordenarPorPrioridade
      ? `ORDER BY CASE c.prioridade WHEN 'alta' THEN 1 WHEN 'media' THEN 2 ELSE 3 END, c.criado_em DESC`
      : `ORDER BY c.criado_em DESC`;

    const result = await pool.query<ChamadoDetalhado>(
      `SELECT
         c.*,
         r.nome AS retiro_nome,
         u.nome AS solicitante_nome,
         nu.nome AS solicitante_nivel,
         COALESCE(
           json_agg(a.*) FILTER (WHERE a.id IS NOT NULL),
           '[]'
         ) AS anexos
       FROM chamados_manutencao c
       JOIN retiros r ON r.id = c.retiro_id
       JOIN usuarios u ON u.id = c.aberto_por_id
       JOIN nivel_usuario nu ON nu.id = u.nivel_usuario_id
       LEFT JOIN anexos a ON a.chamado_id = c.id
       ${where}
       GROUP BY c.id, r.nome, u.nome, nu.nome
       ${orderBy};`,
      valores,
    );

    return result.rows;
  }

  async buscarChamadoPorId(id: string): Promise<ChamadoDetalhado> {
    const result = await pool.query<ChamadoDetalhado>(
      `SELECT
         c.*,
         r.nome AS retiro_nome,
         u.nome AS solicitante_nome,
         nu.nome AS solicitante_nivel,
         COALESCE(
           json_agg(a.*) FILTER (WHERE a.id IS NOT NULL),
           '[]'
         ) AS anexos
       FROM chamados_manutencao c
       JOIN retiros r ON r.id = c.retiro_id
       JOIN usuarios u ON u.id = c.aberto_por_id
       JOIN nivel_usuario nu ON nu.id = u.nivel_usuario_id
       LEFT JOIN anexos a ON a.chamado_id = c.id
       WHERE c.id = $1
       GROUP BY c.id, r.nome, u.nome, nu.nome;`,
      [id],
    );

    if (result.rows.length === 0) {
      throw new Error('Chamado nao encontrado.');
    }

    return result.rows[0];
  }

  async atualizarStatus(id: string, status: StatusChamado): Promise<ChamadoManutencao> {
    const result = await pool.query<ChamadoManutencao>(
      `UPDATE chamados_manutencao
       SET status_chamado = $1
       WHERE id = $2
       RETURNING *;`,
      [status, id],
    );

    if (result.rows.length === 0) {
      throw new Error('Chamado nao encontrado.');
    }

    return result.rows[0];
  }

  async atualizarPrioridade(id: string, prioridade: PrioridadeChamado): Promise<ChamadoManutencao> {
    const result = await pool.query<ChamadoManutencao>(
      `UPDATE chamados_manutencao
       SET prioridade = $1
       WHERE id = $2
       RETURNING *;`,
      [prioridade, id],
    );

    if (result.rows.length === 0) {
      throw new Error('Chamado nao encontrado.');
    }

    return result.rows[0];
  }

  async deletarChamado(id: string, abertoPorId: string): Promise<void> {
    const result = await pool.query(
      `DELETE FROM chamados_manutencao WHERE id = $1 AND aberto_por_id = $2`,
      [id, abertoPorId],
    );

    if (result.rowCount === 0) {
      throw new Error('Chamado nao encontrado ou sem permissao para excluir.');
    }
  }
}
