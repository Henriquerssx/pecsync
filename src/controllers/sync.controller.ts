import { FastifyReply, FastifyRequest } from 'fastify';
import { EventoSync, SyncService } from '../services/sync.service.js';

const CODIGOS_CONEXAO_BANCO = new Set([
  '08000', '08001', '08003', '08004', '08006',
  '53300', '57P01',
  'ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND',
]);

export class SyncController {
  constructor(private readonly service: SyncService) {}

  processarDeltasController = async (
    request: FastifyRequest<{ Body: { eventos: EventoSync[] } }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const resultado = await this.service.processarDeltas(request.body.eventos);
      reply.status(200).send(resultado);
    } catch (error) {
      const code = typeof (error as any)?.code === 'string' ? (error as any).code : null;
      if (code && CODIGOS_CONEXAO_BANCO.has(code)) {
        return reply.status(503).send({ erro: 'Serviço temporariamente indisponível. Tente novamente mais tarde.' });
      }
      const mensagem = error instanceof Error ? error.message : 'Erro ao processar sincronização.';
      reply.status(400).send({ erro: mensagem });
    }
  };
}
