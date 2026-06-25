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
      const usuario = (request.user as any) ?? {};
      const userId = usuario.sub ?? usuario.id;
      const retiroId = usuario.retiro_id ?? request.body.retiro_id;

      const payload = { ...request.body, criado_por: userId ?? request.body.criado_por, retiro_id: retiroId };

      const resultado = await this.service.criarTarefa(payload);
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
      const usuario = (request.user as any) ?? {};
      const nivel = usuario.nivel ?? usuario.nivel?.nome ?? null;
      const query = { ...request.query } as any;

      if (nivel === 'capataz') {
        query.retiro_id = usuario.retiro_id ?? usuario.retiroId ?? query.retiro_id;
      }

      const resultado = await this.service.listarTarefas(query);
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
      const usuario = (request.user as any) ?? {};
      const nivel = typeof usuario.nivel === 'object'
        ? usuario.nivel?.nome
        : usuario.nivel;

      if (nivel === 'capataz') {
        const camposRecebidos = Object.keys(request.body);
        const atualizaApenasStatus = camposRecebidos.length === 1 && request.body.status_tarefa !== undefined;

        if (!atualizaApenasStatus) {
          reply.status(403).send({ erro: 'Capataz pode atualizar apenas o status da tarefa.' });
          return;
        }

        const tarefa = await this.service.buscarTarefaPorId(id);
        const retiroUsuario = usuario.retiro_id ?? usuario.retiroId ?? null;

        if (!retiroUsuario || String(tarefa.retiro_id) !== String(retiroUsuario)) {
          reply.status(403).send({ erro: 'Acesso negado' });
          return;
        }
      }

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
