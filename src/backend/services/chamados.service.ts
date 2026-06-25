import {
  Anexo,
  AtualizarPrioridadeChamadoPayload,
  AtualizarStatusChamadoPayload,
  ChamadoDetalhado,
  ChamadoManutencao,
  CriarAnexoChamadoPayload,
  CriarChamadoPayload,
  ListarChamadosQuery,
} from '../models/chamado.model.js';
import { ChamadosRepository } from '../repositories/chamados.repository.js';

export class ChamadosService {
  constructor(private readonly repository: ChamadosRepository) {}

  async criarChamado(payload: CriarChamadoPayload): Promise<ChamadoManutencao> {
    await this.validarUsuarioPodeAbrirChamado(payload.aberto_por_id);

    if (!payload.titulo?.trim()) {
      throw new Error('O titulo do chamado e obrigatorio.');
    }

    if (!payload.descricao?.trim()) {
      throw new Error('A descricao do chamado e obrigatoria.');
    }

    return this.repository.criarChamado({
      ...payload,
      titulo: payload.titulo.trim(),
      descricao: payload.descricao.trim(),
    });
  }

  async criarAnexoChamado(payload: CriarAnexoChamadoPayload): Promise<Anexo> {
    if (!await this.repository.chamadoExiste(payload.chamado_id)) {
      throw new Error('Chamado nao encontrado.');
    }

    if (!payload.caminho_arquivo?.trim()) {
      throw new Error('O caminho do arquivo e obrigatorio.');
    }

    if (!payload.nome_original?.trim()) {
      throw new Error('O nome original do arquivo e obrigatorio.');
    }

    return this.repository.criarAnexoChamado({
      ...payload,
      caminho_arquivo: payload.caminho_arquivo.trim(),
      nome_original: payload.nome_original.trim(),
    });
  }

  async listarChamados(query: ListarChamadosQuery): Promise<ChamadoDetalhado[]> {
    await this.validarUsuarioInformado(query.usuario_id);

    const usuarioEhInfra = await this.repository.usuarioEhInfraestrutura(query.usuario_id);

    if (!usuarioEhInfra) {
      if (!query.aberto_por_id) {
        throw new Error('Somente membros do Time de Infraestrutura podem executar esta operacao.');
      }

      if (query.aberto_por_id !== query.usuario_id) {
        throw new Error('Somente membros do Time de Infraestrutura podem listar chamados de outros usuarios.');
      }

      return this.repository.listarChamados(query.status_chamado, query.ordenar === 'prioridade', query.aberto_por_id);
    }

    return this.repository.listarChamados(query.status_chamado, query.ordenar === 'prioridade', query.aberto_por_id);
  }

  async buscarChamadoPorId(id: string, usuarioId: string): Promise<ChamadoDetalhado> {
    await this.validarUsuarioInfraestrutura(usuarioId);

    return this.repository.buscarChamadoPorId(id);
  }

  async atualizarStatus(
    id: string,
    payload: AtualizarStatusChamadoPayload,
  ): Promise<ChamadoManutencao> {
    await this.validarUsuarioInfraestrutura(payload.usuario_id);

    return this.repository.atualizarStatus(id, payload.status_chamado);
  }

  async atualizarPrioridade(
    id: string,
    payload: AtualizarPrioridadeChamadoPayload,
  ): Promise<ChamadoManutencao> {
    await this.validarUsuarioInfraestrutura(payload.usuario_id);

    return this.repository.atualizarPrioridade(id, payload.prioridade);
  }

  async deletarChamado(id: string, usuarioId: string): Promise<void> {
    await this.validarUsuarioInformado(usuarioId);
    await this.repository.deletarChamado(id, usuarioId);
  }

  private async validarUsuarioPodeAbrirChamado(usuarioId: string): Promise<void> {
    if (!usuarioId?.trim()) {
      throw new Error('aberto_por_id e obrigatorio para abrir chamados.');
    }

    const nivel = await this.repository.buscarNivelUsuarioAtivo(usuarioId);
    if (!nivel) {
      throw new Error('Usuario solicitante nao encontrado ou inativo.');
    }

    if (!['capataz', 'supervisor', 'gerente'].includes(nivel)) {
      throw new Error('Somente capataz, supervisor ou gerente podem abrir chamados.');
    }
  }

  private async validarUsuarioInfraestrutura(usuarioId: string): Promise<void> {
    await this.validarUsuarioInformado(usuarioId);

    const autorizado = await this.repository.usuarioEhInfraestrutura(usuarioId);
    if (!autorizado) {
      throw new Error('Somente membros do Time de Infraestrutura podem executar esta operacao.');
    }
  }

  private async validarUsuarioInformado(usuarioId: string): Promise<void> {
    if (!usuarioId?.trim()) {
      throw new Error('usuario_id e obrigatorio para operacoes do Time de Infraestrutura.');
    }
  }
}
