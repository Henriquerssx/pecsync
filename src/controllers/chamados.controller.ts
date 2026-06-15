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
      const resultado = await this.service.criarChamado(request.body);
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
      const resultado = await this.service.listarChamados(request.query);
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
      const resultado = await this.service.buscarChamadoPorId(
        request.params.id,
        request.query.usuario_id,
      );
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
      const resultado = await this.service.atualizarStatus(request.params.id, request.body);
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
      const resultado = await this.service.atualizarPrioridade(request.params.id, request.body);
      reply.status(200).send({
        mensagem: 'Prioridade do chamado atualizada com sucesso.',
        dados: resultado,
      });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao atualizar prioridade do chamado.';
      reply.status(400).send({ erro: mensagem });
    }
  };
}
