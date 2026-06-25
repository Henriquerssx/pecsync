import { TarefasRepository } from '../repositories/tarefas.repository.js';
import {
  AtualizarTarefaPayload,
  CriarTarefaPayload,
  FiltrosTarefa,
  Tarefa,
} from '../models/tarefa.model.js';

export class TarefasService {
  constructor(private readonly repository: TarefasRepository) {}

  async criarTarefa(payload: CriarTarefaPayload): Promise<Tarefa> {
    // RN04: título não pode ser vazio ou somente espaços
    if (!payload.titulo.trim()) {
      throw new Error('O campo título não pode ser vazio.');
    }

    // RN04: data_tarefa deve ter formato de data válido
    const dataTarefa = new Date(payload.data_tarefa);
    if (isNaN(dataTarefa.getTime())) {
      throw new Error('O formato de data_tarefa é inválido.');
    }

    return this.repository.criarTarefa(payload);
  }

  // RF005, RF011: lista todas as tarefas com filtros opcionais por retiro e/ou data
  async listarTarefas(filtros: FiltrosTarefa): Promise<Tarefa[]> {
    return this.repository.listarTarefas(filtros);
  }

  async buscarTarefaPorId(id: string): Promise<Tarefa> {
    return this.repository.buscarTarefaPorId(id);
  }

  async atualizarTarefa(id: string, payload: AtualizarTarefaPayload): Promise<Tarefa> {
    // título, se fornecido, não pode ser vazio ou somente espaços
    if (payload.titulo !== undefined && !payload.titulo.trim()) {
      throw new Error('O campo título não pode ser vazio.');
    }

    // data_tarefa, se fornecida, deve ter formato válido
    if (payload.data_tarefa !== undefined) {
      const dataTarefa = new Date(payload.data_tarefa);
      if (isNaN(dataTarefa.getTime())) {
        throw new Error('O formato de data_tarefa é inválido.');
      }
    }

    return this.repository.atualizarTarefa(id, payload);
  }

  async deletarTarefa(id: string): Promise<void> {
    return this.repository.deletarTarefa(id);
  }
}
