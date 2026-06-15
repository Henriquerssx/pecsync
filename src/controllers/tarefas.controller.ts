import { FastifyReply, FastifyRequest } from 'fastify';
import { AtualizarTarefaPayload, CriarTarefaPayload, FiltrosTarefa } from '../models/tarefa.model.js';
import { TarefasService } from '../services/tarefas.service.js';

export class TarefasController {
  constructor(private readonly service: TarefasService) {}

  criarTarefaController = async (
    request: FastifyRequest<{ Body: CriarTarefaPayload }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const resultado = await this.service.criarTarefa(request.body);
      reply.status(201).send({
        mensagem: 'Tarefa criada com sucesso.',
        dados: resultado,
      });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao criar tarefa.';
      reply.status(400).send({ erro: mensagem });
    }
  };

  listarTarefasController = async (
    request: FastifyRequest<{ Querystring: FiltrosTarefa }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const resultado = await this.service.listarTarefas(request.query);
      reply.status(200).send({
        mensagem: 'Tarefas listadas com sucesso.',
        dados: resultado,
      });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao listar tarefas.';
      reply.status(400).send({ erro: mensagem });
    }
  };

  atualizarTarefaController = async (
    request: FastifyRequest<{ Params: { id: string }; Body: AtualizarTarefaPayload }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const { id } = request.params;
      const resultado = await this.service.atualizarTarefa(id, request.body);
      reply.status(200).send({
        mensagem: 'Tarefa atualizada com sucesso.',
        dados: resultado,
      });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao atualizar tarefa.';
      reply.status(400).send({ erro: mensagem });
    }
  };

  deletarTarefaController = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const { id } = request.params;
      await this.service.deletarTarefa(id);
      reply.status(204).send();
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao deletar tarefa.';
      reply.status(400).send({ erro: mensagem });
    }
  };
}
