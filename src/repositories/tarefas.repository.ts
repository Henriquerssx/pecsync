import { pool } from '../database/connection.js';
import {
  AtualizarTarefaPayload,
  CriarTarefaPayload,
  FiltrosTarefa,
  Tarefa,
} from '../models/tarefa.model.js';

export class TarefasRepository {
  // Cria a tarefa de forma dinâmica para omitir colunas opcionais que possuem default no banco
  async criarTarefa(payload: CriarTarefaPayload): Promise<Tarefa> {
    const colunas: string[] = ['criado_por', 'retiro_id', 'titulo', 'data_tarefa'];
    const valores: unknown[] = [
      payload.criado_por,
      payload.retiro_id,
      payload.titulo,
      payload.data_tarefa,
    ];

    if (payload.descricao !== undefined) {
      colunas.push('descricao');
      valores.push(payload.descricao);
    }
    if (payload.prioridade !== undefined) {
      colunas.push('prioridade');
      valores.push(payload.prioridade);
    }
    if (payload.recorrencia !== undefined) {
      colunas.push('recorrencia');
      valores.push(payload.recorrencia);
    }
    if (payload.status_tarefa !== undefined) {
      colunas.push('status_tarefa');
      valores.push(payload.status_tarefa);
    }

    const placeholders = valores.map((_, i) => `$${i + 1}`).join(', ');

    const result = await pool.query<Tarefa>(
      `INSERT INTO tarefas (${colunas.join(', ')})
       VALUES (${placeholders})
       RETURNING *;`,
      valores,
    );

    return result.rows[0];
  }

  // Lista tarefas com filtros opcionais por retiro_id e/ou data_tarefa (RF005, RF011)
  async listarTarefas(filtros: FiltrosTarefa): Promise<Tarefa[]> {
    const condicoes: string[] = [];
    const valores: unknown[] = [];
    let paramIdx = 1;

    if (filtros.retiro_id !== undefined) {
      condicoes.push(`retiro_id = $${paramIdx++}`);
      valores.push(filtros.retiro_id);
    }
    if (filtros.data_tarefa !== undefined) {
      condicoes.push(`data_tarefa = $${paramIdx++}`);
      valores.push(filtros.data_tarefa);
    }

    const where = condicoes.length > 0 ? `WHERE ${condicoes.join(' AND ')}` : '';

    const result = await pool.query<Tarefa>(
      `SELECT * FROM tarefas ${where} ORDER BY data_tarefa ASC, criado_em ASC;`,
      valores,
    );

    return result.rows;
  }

  // Busca uma tarefa pelo id — lança erro se não encontrada
  async buscarTarefaPorId(id: string): Promise<Tarefa> {
    const result = await pool.query<Tarefa>(
      `SELECT * FROM tarefas WHERE id = $1;`,
      [id],
    );

    if (result.rows.length === 0) {
      throw new Error('Tarefa não encontrada.');
    }

    return result.rows[0];
  }

  // Atualiza os campos fornecidos e retorna a tarefa atualizada
  async atualizarTarefa(id: string, payload: AtualizarTarefaPayload): Promise<Tarefa> {
    await this.buscarTarefaPorId(id);

    const campos: string[] = [];
    const valores: unknown[] = [];
    let paramIdx = 1;

    if (payload.retiro_id !== undefined) {
      campos.push(`retiro_id = $${paramIdx++}`);
      valores.push(payload.retiro_id);
    }
    if (payload.titulo !== undefined) {
      campos.push(`titulo = $${paramIdx++}`);
      valores.push(payload.titulo);
    }
    if (payload.descricao !== undefined) {
      campos.push(`descricao = $${paramIdx++}`);
      valores.push(payload.descricao);
    }
    if (payload.data_tarefa !== undefined) {
      campos.push(`data_tarefa = $${paramIdx++}`);
      valores.push(payload.data_tarefa);
    }
    if (payload.prioridade !== undefined) {
      campos.push(`prioridade = $${paramIdx++}`);
      valores.push(payload.prioridade);
    }
    if (payload.recorrencia !== undefined) {
      campos.push(`recorrencia = $${paramIdx++}`);
      valores.push(payload.recorrencia);
    }
    if (payload.status_tarefa !== undefined) {
      campos.push(`status_tarefa = $${paramIdx++}`);
      valores.push(payload.status_tarefa);
    }

    if (campos.length === 0) {
      return this.buscarTarefaPorId(id);
    }

    valores.push(id);
    const result = await pool.query<Tarefa>(
      `UPDATE tarefas SET ${campos.join(', ')} WHERE id = $${paramIdx} RETURNING *;`,
      valores,
    );

    return result.rows[0];
  }

  // Verifica existência e deleta a tarefa
  async deletarTarefa(id: string): Promise<void> {
    const result = await pool.query(
      `DELETE FROM tarefas WHERE id = $1 RETURNING id;`,
      [id],
    );

    if (result.rowCount === 0) {
      throw new Error('Tarefa não encontrada.');
    }
  }
}
