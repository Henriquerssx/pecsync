import { FastifyReply, FastifyRequest } from 'fastify';
import { authConfig } from '../config/auth.js';

export async function autenticarJwt(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  if (!authConfig.exigirJwt) {
    return;
  }

  try {
    await request.jwtVerify();
  } catch {
    reply.status(401).send({ erro: 'Token invalido ou ausente' });
    return;
  }
}

export function exigirPerfis(...perfisPermitidos: string[]) {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    if (!authConfig.exigirJwt) {
      return;
    }

    const usuario = (request.user as any) ?? null;
    const nivelUsuario = usuario?.nivel?.nome ?? usuario?.nivel ?? usuario?.nivel_usuario_nome ?? usuario?.nivel_nome ?? null;

    if (!nivelUsuario || !perfisPermitidos.includes(nivelUsuario)) {
      reply.status(403).send({ erro: 'Acesso negado' });
      return;
    }
  };
}
