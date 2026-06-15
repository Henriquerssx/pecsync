export type Prioridade = 'baixa' | 'media' | 'alta';
export type Recorrencia = 'unica' | 'diaria' | 'semanal' | 'mensal';
export type StatusTarefa = 'pendente' | 'em_andamento' | 'concluida';

export interface CriarTarefaPayload {
  criado_por: string;
  retiro_id: string;
  titulo: string;
  descricao?: string;
  data_tarefa: string;
  prioridade?: Prioridade;
  recorrencia?: Recorrencia;
  status_tarefa?: StatusTarefa;
}

export interface FiltrosTarefa {
  retiro_id?: string;
  data_tarefa?: string;
}

export interface AtualizarTarefaPayload {
  retiro_id?: string;
  titulo?: string;
  descricao?: string;
  data_tarefa?: string;
  prioridade?: Prioridade;
  recorrencia?: Recorrencia;
  status_tarefa?: StatusTarefa;
}

// Tipo retornado pelo banco após INSERT/SELECT
export interface Tarefa {
  id: string;
  criado_por: string;
  retiro_id: string;
  titulo: string;
  descricao: string | null;
  data_tarefa: string;
  prioridade: Prioridade;
  recorrencia: Recorrencia;
  status_tarefa: StatusTarefa;
  criado_em: string;
}
