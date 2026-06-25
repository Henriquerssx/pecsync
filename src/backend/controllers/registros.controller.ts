import { FastifyReply, FastifyRequest } from 'fastify';
import {
  AtualizarRegistroPayload,
  CriarRegistroPayload,
  ExportarRegistrosQuery,
} from '../models/registro.model.js';
import { ExportacaoError, RegistrosService } from '../services/registros.service.js';

export class RegistrosController {
  constructor(private readonly service: RegistrosService) {}

  // Handler para listar registros zootécnicos com filtros opcionais
  listarRegistrosController = async (
    request: FastifyRequest<{ Querystring: { animal_id?: string; data_inicio?: string; data_fim?: string } }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const filtros = request.query;
      const resultado = await this.service.listarRegistrosZootecnicos(filtros);
      reply.status(200).send({
        mensagem: 'Listagem de registros zootécnicos realizada com sucesso',
        dados: resultado,
      });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao listar registros.';
      reply.status(400).send({ erro: mensagem });
    }
  };

  // Handler para buscar um registro zootécnico pelo id
  buscarRegistroPorIdController = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const { id } = request.params;
      const resultado = await this.service.buscarRegistroZootecnicoPorId(id);

      if (resultado === null) {
        reply.status(404).send({ erro: 'Registro não encontrado.' });
        return;
      }

      reply.status(200).send({
        mensagem: 'Registro zootécnico encontrado com sucesso.',
        dados: resultado,
      });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao buscar registro.';
      reply.status(400).send({ erro: mensagem });
    }
  };

  // Handler para buscar o registro completo (base + detalhe + anexos)
  buscarRegistroDetalhadoController = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const { id } = request.params;
      const resultado = await this.service.buscarRegistroZootecnicoDetalhado(id);
      reply.status(200).send({
        mensagem: 'Registro zootécnico detalhado encontrado com sucesso.',
        dados: resultado,
      });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao buscar registro.';
      const status = mensagem.includes('não encontrado') ? 404 : 400;
      reply.status(status).send({ erro: mensagem });
    }
  };

   criarRegistroController = async (
    request: FastifyRequest<{ Body: CriarRegistroPayload }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const resultado = await this.service.criarRegistroZootecnico(request.body);
      reply.status(201).send({
        mensagem: 'Registro zootécnico criado com sucesso.',
        dados: resultado.dados,
      });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao criar registro.';
      reply.status(400).send({ erro: mensagem });
    }
  };
  
  atualizarRegistroController = async (
    request: FastifyRequest<{ Params: { id: string }; Body: AtualizarRegistroPayload }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const { id } = request.params;
      const resultado = await this.service.atualizarRegistroZootecnico(id, request.body);
      reply.status(200).send({
        mensagem: 'Registro zootécnico atualizado com sucesso.',
        dados: resultado,
      });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao atualizar registro.';
      reply.status(400).send({ erro: mensagem });
    }
  };

  deletarRegistroController = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const { id } = request.params;
      await this.service.deletarRegistroZootecnico(id);
      reply.status(204).send();
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao deletar registro.';
      reply.status(400).send({ erro: mensagem });
    }
  };

  exportarRegistrosController = async (
    request: FastifyRequest<{
      Querystring: ExportarRegistrosQuery;
    }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const usuario = (request.user as any) ?? {};
      const usuarioId = usuario.sub ?? usuario.id ?? (request.headers['x-usuario-id'] as string | undefined);

      const arquivo = await this.service.exportarRegistros({
        ...request.query,
        usuario_id: usuarioId,
      });

      reply
        .header('Content-Type', arquivo.contentType)
        .header('Content-Disposition', `attachment; filename="${arquivo.filename}"`)
        .status(200)
        .send(arquivo.conteudo);
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao exportar registros.';
      const statusCode = error instanceof ExportacaoError ? error.statusCode : 400;
      reply.status(statusCode).send({ erro: mensagem });
    }
  };
}
