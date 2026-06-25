import { FastifyReply, FastifyRequest } from 'fastify';
import {
  AtualizarPrioridadeChamadoPayload,
  AtualizarStatusChamadoPayload,
  BuscarChamadoParams,
  BuscarChamadoQuery,
  CriarAnexoChamadoPayload,
  CriarChamadoPayload,
  ListarChamadosQuery,
} from '../models/chamado.model.js';
import { ChamadosService } from '../services/chamados.service.js';

export class ChamadosController {
  constructor(private readonly service: ChamadosService) {}

  criarChamadoController = async (
    request: FastifyRequest<{ Body: CriarChamadoPayload }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const usuario = (request.user as any) ?? {};
      const userId = usuario.sub ?? usuario.id;
      const retiroId = usuario.retiro_id ?? usuario.retiroId ?? request.body.retiro_id;

      const payload = { ...request.body, aberto_por_id: userId ?? request.body.aberto_por_id, retiro_id: retiroId };

      const resultado = await this.service.criarChamado(payload);
      reply.status(201).send({
        mensagem: 'Chamado criado com sucesso.',
        dados: resultado,
      });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao criar chamado.';
      reply.status(400).send({ erro: mensagem });
    }
  };

  criarAnexoChamadoController = async (
    request: FastifyRequest<{ Body: CriarAnexoChamadoPayload }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const resultado = await this.service.criarAnexoChamado(request.body);
      reply.status(201).send({
        mensagem: 'Anexo vinculado ao chamado com sucesso.',
        dados: resultado,
      });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao criar anexo do chamado.';
      reply.status(400).send({ erro: mensagem });
    }
  };

  listarChamadosController = async (
    request: FastifyRequest<{ Querystring: ListarChamadosQuery }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const usuario = (request.user as any) ?? {};
      const nivel = usuario.nivel ?? usuario.nivel?.nome ?? null;
      const userId = usuario.sub ?? usuario.id;

      const query = { ...request.query } as any;
      if (nivel !== 'infraestrutura' && userId) {
        query.usuario_id = userId;
      }

      const resultado = await this.service.listarChamados(query);
      reply.status(200).send({
        mensagem: resultado.length > 0
          ? 'Chamados listados com sucesso.'
          : 'Nao ha chamados disponiveis.',
        dados: resultado,
      });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao listar chamados.';
      reply.status(400).send({ erro: mensagem });
    }
  };

  buscarChamadoController = async (
    request: FastifyRequest<{ Params: BuscarChamadoParams; Querystring: BuscarChamadoQuery }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const usuario = (request.user as any) ?? {};
      const nivel = usuario.nivel ?? usuario.nivel?.nome ?? null;
      const userId = usuario.sub ?? usuario.id;
      const usuarioId = nivel === 'infraestrutura' ? request.query.usuario_id : (userId ?? request.query.usuario_id);

      const resultado = await this.service.buscarChamadoPorId(request.params.id, usuarioId);
      reply.status(200).send({
        mensagem: 'Chamado encontrado com sucesso.',
        dados: resultado,
      });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao buscar chamado.';
      reply.status(400).send({ erro: mensagem });
    }
  };

  atualizarStatusController = async (
    request: FastifyRequest<{ Params: BuscarChamadoParams; Body: AtualizarStatusChamadoPayload }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const usuario = (request.user as any) ?? {};
      const userId = usuario.sub ?? usuario.id;
      const body = { ...request.body, usuario_id: userId ?? request.body.usuario_id };

      const resultado = await this.service.atualizarStatus(request.params.id, body);
      reply.status(200).send({
        mensagem: 'Status do chamado atualizado com sucesso.',
        dados: resultado,
      });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao atualizar status do chamado.';
      reply.status(400).send({ erro: mensagem });
    }
  };

  atualizarPrioridadeController = async (
    request: FastifyRequest<{ Params: BuscarChamadoParams; Body: AtualizarPrioridadeChamadoPayload }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const usuario = (request.user as any) ?? {};
      const userId = usuario.sub ?? usuario.id;
      const body = { ...request.body, usuario_id: userId ?? request.body.usuario_id };

      const resultado = await this.service.atualizarPrioridade(request.params.id, body);
      reply.status(200).send({
        mensagem: 'Prioridade do chamado atualizada com sucesso.',
        dados: resultado,
      });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao atualizar prioridade do chamado.';
      reply.status(400).send({ erro: mensagem });
    }
  };

  deletarChamadoController = async (
    request: FastifyRequest<{ Params: BuscarChamadoParams; Querystring: { usuario_id: string } }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      await this.service.deletarChamado(request.params.id, request.query.usuario_id);
      reply.status(200).send({ mensagem: 'Chamado excluido com sucesso.' });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao excluir chamado.';
      reply.status(400).send({ erro: mensagem });
    }
  };
}
