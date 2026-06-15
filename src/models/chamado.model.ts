export type PrioridadeChamado = 'baixa' | 'media' | 'alta';
export type StatusChamado = 'aberto' | 'em_andamento' | 'fechado';
export type TipoMidia = 'imagem' | 'video';

export interface CriarChamadoPayload {
  aberto_por_id: string;
  retiro_id: string;
  titulo: string;
  descricao: string;
  prioridade?: PrioridadeChamado;
}

export interface CriarAnexoChamadoPayload {
  chamado_id: string;
  tipo_midia: TipoMidia;
  caminho_arquivo: string;
  nome_original: string;
}

export interface AtualizarStatusChamadoPayload {
  usuario_id: string;
  status_chamado: Exclude<StatusChamado, 'aberto'>;
}

export interface AtualizarPrioridadeChamadoPayload {
  usuario_id: string;
  prioridade: PrioridadeChamado;
}

export interface ListarChamadosQuery {
  usuario_id: string;
  status_chamado?: StatusChamado;
  aberto_por_id?: string;
  ordenar?: 'prioridade';
}

export interface BuscarChamadoParams {
  id: string;
}

export interface BuscarChamadoQuery {
  usuario_id: string;
}

export interface ChamadoManutencao {
  id: string;
  aberto_por_id: string;
  retiro_id: string;
  titulo: string;
  descricao: string;
  prioridade: PrioridadeChamado;
  status_chamado: StatusChamado;
  criado_em: string;
}

export interface Anexo {
  id: string;
  registro_id: string | null;
  chamado_id: string | null;
  tipo_midia: TipoMidia;
  caminho_arquivo: string;
  nome_original: string;
}

export interface ChamadoDetalhado extends ChamadoManutencao {
  retiro_nome: string;
  solicitante_nome: string;
  solicitante_nivel: string;
  anexos: Anexo[];
}
