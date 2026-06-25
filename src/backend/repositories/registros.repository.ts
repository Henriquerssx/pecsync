import { pool } from '../database/connection.js';
import {
  AnexoRegistro,
  AtualizarRegistroPayload,
  CriarRegistroPayload,
  ExportarRegistrosFiltros,
  Nascimento,
  Obito,
  RegistroCompleto,
  RegistroDetalhado,
  RegistroExportacao,
  RegistroZootecnico,
  ResultadoCriarRegistro,
  Transferencia,
} from '../models/registro.model.js';

export class RegistrosRepository {
  // Lista os registros zootécnicos com filtros opcionais por animal e período
  async findAll(filtros: { animal_id?: string; data_inicio?: string; data_fim?: string }): Promise<RegistroZootecnico[]> {
    const condicoes: string[] = [];
    const valores: unknown[] = [];

    if (filtros.animal_id !== undefined) {
      valores.push(filtros.animal_id);
      condicoes.push(`animal_id = $${valores.length}`);
    }

    if (filtros.data_inicio !== undefined) {
      valores.push(filtros.data_inicio);
      condicoes.push(`data_registro >= $${valores.length}`);
    }

    if (filtros.data_fim !== undefined) {
      valores.push(filtros.data_fim);
      condicoes.push(`data_registro <= $${valores.length}`);
    }

    const where = condicoes.length > 0 ? `WHERE ${condicoes.join(' AND ')}` : '';
    const result = await pool.query<RegistroZootecnico>(
      `SELECT * FROM registros_zootecnicos ${where} ORDER BY data_registro DESC;`,
      valores,
    );

    return result.rows;
  }

  // Busca um registro zootécnico pelo id
  async findById(id: string): Promise<RegistroZootecnico | null> {
    const result = await pool.query<RegistroZootecnico>(
      `SELECT * FROM registros_zootecnicos WHERE id = $1;`,
      [id],
    );

    return result.rows[0] ?? null;
  }

  // Cria o registro base e o detalhe específico dentro de uma transação
  async criarRegistro(payload: CriarRegistroPayload): Promise<ResultadoCriarRegistro> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Monta o INSERT base de forma dinâmica para omitir colunas opcionais que possuem default no banco
      const colunas: string[] = ['retiro_id', 'capataz_id', 'tipo', 'quantidade'];
      const valores: unknown[] = [
        payload.retiro_id,
        payload.capataz_id,
        payload.tipo,
        payload.quantidade,
      ];

      if (payload.data_registro !== undefined) {
        colunas.push('data_registro');
        valores.push(payload.data_registro);
      }
      if (payload.observacoes !== undefined) {
        colunas.push('observacoes');
        valores.push(payload.observacoes);
      }
      if (payload.sincronizado !== undefined) {
        colunas.push('sincronizado');
        valores.push(payload.sincronizado);
      }
      if (payload.client_uuid !== undefined) {
        colunas.push('client_uuid');
        valores.push(payload.client_uuid);
      }

      const placeholders = valores.map((_, i) => `$${i + 1}`).join(', ');
      const conflictClause = payload.client_uuid !== undefined
        ? 'ON CONFLICT (client_uuid) DO NOTHING'
        : '';

      const baseResult = await client.query<RegistroZootecnico>(
        `INSERT INTO registros_zootecnicos (${colunas.join(', ')})
         VALUES (${placeholders})
         ${conflictClause}
         RETURNING *;`,
        valores,
      );

      // 2. Se retornou 0 linhas, o client_uuid já existia — busca e retorna o registro existente
      if (baseResult.rows.length === 0) {
        const idResult = await client.query<{ id: string }>(
          `SELECT id FROM registros_zootecnicos WHERE client_uuid = $1;`,
          [payload.client_uuid],
        );
        await client.query('COMMIT');
        const dados = await this.buscarRegistroCompleto(idResult.rows[0].id);
        return { dados: dados, inserido: false };
      }

      const registro = baseResult.rows[0];

      // 3. Insere o detalhe específico do tipo
      let detalhe: Nascimento | Obito | Transferencia;

      if (payload.tipo === 'nascimento') {
        const detailResult = await client.query<Nascimento>(
          `INSERT INTO nascimentos (registro_id, categoria) VALUES ($1, $2) RETURNING *;`,
          [registro.id, payload.categoria],
        );
        detalhe = detailResult.rows[0];
      } else if (payload.tipo === 'obito') {
        const detailResult = await client.query<Obito>(
          `INSERT INTO obitos (registro_id, categoria, motivo, observacao)
           VALUES ($1, $2, $3, $4) RETURNING *;`,
          [registro.id, payload.categoria, payload.motivo, payload.observacao],
        );
        detalhe = detailResult.rows[0];

        await client.query(
          `INSERT INTO anexos (registro_id, tipo_midia, caminho_arquivo, nome_original)
           VALUES ($1, $2, $3, $4);`,
          [registro.id, payload.anexo.tipo_midia, payload.anexo.caminho_arquivo, payload.anexo.nome_original],
        );

      } else {
        // transferencia
        const detailResult = await client.query<Transferencia>(
          `INSERT INTO transferencias
             (registro_id, tipo_transferencia, retiro_origem_id, retiro_destino_id, categoria, transporte)
           VALUES ($1, $2, $3, $4, $5, $6) RETURNING *;`,
          [
            registro.id,
            payload.tipo_transferencia,
            payload.retiro_origem_id,
            payload.retiro_destino_id ?? null,
            payload.categoria,
            payload.transporte,
          ],
        );
        detalhe = detailResult.rows[0];
      }

      // Relato em áudio gravado em campo (opcional) é aceito para qualquer tipo de registro.
      if (payload.anexo_audio) {
        await client.query(
          `INSERT INTO anexos (registro_id, tipo_midia, caminho_arquivo, nome_original)
           VALUES ($1, $2, $3, $4);`,
          [registro.id, payload.anexo_audio.tipo_midia, payload.anexo_audio.caminho_arquivo, payload.anexo_audio.nome_original],
        );
      }

      await client.query('COMMIT');
      return { dados: { registro, detalhe }, inserido: true };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // Busca o registro base e seu detalhe pelo id
  async buscarRegistroCompleto(id: string): Promise<RegistroCompleto> {
    const baseResult = await pool.query<RegistroZootecnico>(
      `SELECT * FROM registros_zootecnicos WHERE id = $1;`,
      [id],
    );

    if (baseResult.rows.length === 0) {
      throw new Error('Registro não encontrado.');
    }

    const registro = baseResult.rows[0];

    if (registro.tipo === 'nascimento') {
      const detailResult = await pool.query<Nascimento>(
        `SELECT * FROM nascimentos WHERE registro_id = $1;`,
        [id],
      );
      return { registro, detalhe: detailResult.rows[0] };
    }

    if (registro.tipo === 'obito') {
      const detailResult = await pool.query<Obito>(
        `SELECT * FROM obitos WHERE registro_id = $1;`,
        [id],
      );
      return { registro, detalhe: detailResult.rows[0] };
    }

    // transferencia
    const detailResult = await pool.query<Transferencia>(
      `SELECT * FROM transferencias WHERE registro_id = $1;`,
      [id],
    );
    return { registro, detalhe: detailResult.rows[0] };
  }

  // Busca o registro completo acrescido dos anexos (evidências e áudios)
  async buscarRegistroDetalhado(id: string): Promise<RegistroDetalhado> {
    const completo = await this.buscarRegistroCompleto(id);
    const anexosResult = await pool.query<AnexoRegistro>(
      `SELECT * FROM anexos WHERE registro_id = $1 ORDER BY tipo_midia;`,
      [id],
    );

    return { ...completo, anexos: anexosResult.rows };
  }

  // Atualiza os campos fornecidos no registro base e no detalhe, depois retorna o registro completo
  async atualizarRegistro(id: string, payload: AtualizarRegistroPayload): Promise<RegistroCompleto> {
    // Verifica se o registro existe antes de tentar atualizar
    await this.buscarRegistroCompleto(id);

    // Atualiza a tabela base com os campos fornecidos
    const camposBase: string[] = [];
    const valoresBase: unknown[] = [];
    let paramIdx = 1;

    if (payload.quantidade !== undefined) {
      camposBase.push(`quantidade = $${paramIdx++}`);
      valoresBase.push(payload.quantidade);
    }
    if (payload.data_registro !== undefined) {
      camposBase.push(`data_registro = $${paramIdx++}`);
      valoresBase.push(payload.data_registro);
    }
    if (payload.observacoes !== undefined) {
      camposBase.push(`observacoes = $${paramIdx++}`);
      valoresBase.push(payload.observacoes);
    }
    if (payload.sincronizado !== undefined) {
      camposBase.push(`sincronizado = $${paramIdx++}`);
      valoresBase.push(payload.sincronizado);
    }

    if (camposBase.length > 0) {
      valoresBase.push(id);
      await pool.query(
        `UPDATE registros_zootecnicos SET ${camposBase.join(', ')} WHERE id = $${paramIdx};`,
        valoresBase,
      );
    }

    // Atualiza a tabela de detalhe com os campos fornecidos
    if (payload.tipo === 'nascimento') {
      const campos: string[] = [];
      const valores: unknown[] = [];
      let i = 1;

      if (payload.categoria !== undefined) {
        campos.push(`categoria = $${i++}`);
        valores.push(payload.categoria);
      }

      if (campos.length > 0) {
        valores.push(id);
        await pool.query(
          `UPDATE nascimentos SET ${campos.join(', ')} WHERE registro_id = $${i};`,
          valores,
        );
      }
    } else if (payload.tipo === 'obito') {
      const campos: string[] = [];
      const valores: unknown[] = [];
      let i = 1;

      if (payload.categoria !== undefined) { campos.push(`categoria = $${i++}`); valores.push(payload.categoria); }
      if (payload.motivo !== undefined) { campos.push(`motivo = $${i++}`); valores.push(payload.motivo); }
      if (payload.observacao !== undefined) { campos.push(`observacao = $${i++}`); valores.push(payload.observacao); }

      if (campos.length > 0) {
        valores.push(id);
        await pool.query(
          `UPDATE obitos SET ${campos.join(', ')} WHERE registro_id = $${i};`,
          valores,
        );
      }
    } else if (payload.tipo === 'transferencia') {
      const campos: string[] = [];
      const valores: unknown[] = [];
      let i = 1;

      if (payload.tipo_transferencia !== undefined) { campos.push(`tipo_transferencia = $${i++}`); valores.push(payload.tipo_transferencia); }
      if (payload.retiro_origem_id !== undefined) { campos.push(`retiro_origem_id = $${i++}`); valores.push(payload.retiro_origem_id); }
      if (payload.retiro_destino_id !== undefined) { campos.push(`retiro_destino_id = $${i++}`); valores.push(payload.retiro_destino_id); }
      if (payload.categoria !== undefined) { campos.push(`categoria = $${i++}`); valores.push(payload.categoria); }
      if (payload.transporte !== undefined) { campos.push(`transporte = $${i++}`); valores.push(payload.transporte); }

      if (campos.length > 0) {
        valores.push(id);
        await pool.query(
          `UPDATE transferencias SET ${campos.join(', ')} WHERE registro_id = $${i};`,
          valores,
        );
      }
    }

    return this.buscarRegistroCompleto(id);
  }

  // Verifica existência e deleta o registro (ON DELETE CASCADE remove o detalhe automaticamente)
  async deletarRegistro(id: string): Promise<void> {
    const result = await pool.query(
      `DELETE FROM registros_zootecnicos WHERE id = $1 RETURNING id;`,
      [id],
    );

    if (result.rowCount === 0) {
      throw new Error('Registro não encontrado.');
    }
  }

  async buscarNivelUsuario(usuarioId: string): Promise<string | null> {
    const result = await pool.query<{ nome: string }>(
      `SELECT nu.nome
       FROM usuarios u
       INNER JOIN nivel_usuario nu ON nu.id = u.nivel_usuario_id
       WHERE u.id = $1 AND u.ativo = TRUE;`,
      [usuarioId],
    );

    return result.rows[0]?.nome ?? null;
  }

  async listarRegistrosParaExportacao(
    filtros: ExportarRegistrosFiltros,
  ): Promise<RegistroExportacao[]> {
    const where: string[] = [];
    const valores: unknown[] = [];

    if (filtros.data_inicio !== undefined) {
      valores.push(filtros.data_inicio);
      where.push(`rz.data_registro >= $${valores.length}`);
    }

    if (filtros.data_fim !== undefined) {
      valores.push(filtros.data_fim);
      where.push(`rz.data_registro <= $${valores.length}`);
    }

    if (filtros.retiro_id !== undefined) {
      valores.push(filtros.retiro_id);
      where.push(`rz.retiro_id = $${valores.length}`);
    }

    if (filtros.tipo !== undefined) {
      valores.push(filtros.tipo);
      where.push(`rz.tipo = $${valores.length}`);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

    const result = await pool.query<RegistroExportacao>(
      `SELECT
         rz.id,
         r.nome AS retiro,
         u.nome AS capataz,
         rz.tipo,
         rz.quantidade,
         rz.data_registro::text AS data_registro,
         rz.observacoes,
         COALESCE(n.categoria, o.categoria, t.categoria) AS categoria,
         o.motivo,
         o.observacao AS observacao_obito,
         t.tipo_transferencia,
         ro.nome AS retiro_origem,
         rd.nome AS retiro_destino,
         t.transporte
       FROM registros_zootecnicos rz
       INNER JOIN retiros r ON r.id = rz.retiro_id
       INNER JOIN usuarios u ON u.id = rz.capataz_id
       LEFT JOIN nascimentos n ON n.registro_id = rz.id
       LEFT JOIN obitos o ON o.registro_id = rz.id
       LEFT JOIN transferencias t ON t.registro_id = rz.id
       LEFT JOIN retiros ro ON ro.id = t.retiro_origem_id
       LEFT JOIN retiros rd ON rd.id = t.retiro_destino_id
       ${whereSql}
       ORDER BY rz.data_registro DESC, rz.id ASC;`,
      valores,
    );

    return result.rows;
  }
}
