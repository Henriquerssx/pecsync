import '@fastify/jwt';
import { NivelUsuarioNome } from '../models/usuario.model.js';

export interface UsuarioJwtPayload {
  sub: string;
  nome: string;
  nivel: NivelUsuarioNome;
  retiro_id: string | null;
  tipo?: 'access' | 'refresh';
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: UsuarioJwtPayload;
    user: UsuarioJwtPayload;
  }
}
