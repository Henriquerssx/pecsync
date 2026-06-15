// Níveis de acesso permitidos no sistema
export type NivelUsuarioNome = 'capataz' | 'supervisor' | 'gerente' | 'infraestrutura';

// Modelos de dados relacionados a usuários, níveis e retiros

// Interface que representa um nível de usuário
export interface NivelUsuario {
  id: string;
  nome: NivelUsuarioNome;
}

// Interface que representa um retiro (propriedade/localização de gado)
export interface Retiro {
  id: string;
  nome: string;
  descricao: string | null;
  ativo: boolean;
}

// Interface que representa um usuário do sistema
export interface Usuario {
  id: string;
  nivel_usuario_id: string;
  retiro_id: string | null;
  nome: string;
  credencial: string | null;
  senha_hash: string | null;
  ativo: boolean;
  nivel: NivelUsuario;
  retiro?: Retiro | null;
}

// Interface para criar um novo usuário
export interface NovoUsuario {
  nome: string;
  nivel: NivelUsuarioNome;
  retiro_id?: string | null;
  credencial?: string | null;
  senha_hash?: string | null;
  ativo?: boolean;
}
