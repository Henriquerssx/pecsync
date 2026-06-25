import { FastifyReply, FastifyRequest } from 'fastify';
import { UploadAnexoPayload } from '../models/anexo.model.js';
import { AnexosService } from '../services/anexos.service.js';

export class AnexosController {
  constructor(private readonly service: AnexosService) {}

  // Handler para receber o conteúdo de um anexo (base64) e gravá-lo no storage,
  // devolvendo os metadados consumidos por registros e chamados.
  uploadAnexoController = async (
    request: FastifyRequest<{ Body: UploadAnexoPayload }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const resultado = await this.service.salvarAnexo(request.body);
      reply.status(201).send({
        mensagem: 'Anexo salvo com sucesso.',
        dados: resultado,
      });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao salvar anexo.';
      reply.status(400).send({ erro: mensagem });
    }
  };
}
