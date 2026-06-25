import { jest } from '@jest/globals';
import { TarefasController } from '../../controllers/tarefas.controller.js';

function criarReplyFake() {
  const reply = {
    statusCode: 200,
    payload: undefined as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    send(payload?: unknown) {
      this.payload = payload;
      return this;
    },
  };

  return reply;
}

describe('TarefasController - autorizacao por perfil', () => {
  it('permite que capataz atualize somente o status de tarefa do proprio retiro', async () => {
    const service = {
      buscarTarefaPorId: jest.fn<() => Promise<any>>().mockResolvedValue({
        id: 'tarefa-1',
        retiro_id: 'retiro-1',
      }),
      atualizarTarefa: jest.fn<() => Promise<any>>().mockResolvedValue({
        id: 'tarefa-1',
        retiro_id: 'retiro-1',
        status_tarefa: 'concluida',
      }),
    };
    const controller = new TarefasController(service as any);
    const reply = criarReplyFake();

    await controller.atualizarTarefaController(
      {
        params: { id: 'tarefa-1' },
        body: { status_tarefa: 'concluida' },
        user: { nivel: 'capataz', retiro_id: 'retiro-1' },
      } as any,
      reply as any,
    );

    expect(reply.statusCode).toBe(200);
    expect(service.atualizarTarefa).toHaveBeenCalledWith('tarefa-1', { status_tarefa: 'concluida' });
  });

  it('nega edicao administrativa de tarefa para capataz', async () => {
    const service = {
      buscarTarefaPorId: jest.fn(),
      atualizarTarefa: jest.fn(),
    };
    const controller = new TarefasController(service as any);
    const reply = criarReplyFake();

    await controller.atualizarTarefaController(
      {
        params: { id: 'tarefa-1' },
        body: { titulo: 'Novo titulo' },
        user: { nivel: 'capataz', retiro_id: 'retiro-1' },
      } as any,
      reply as any,
    );

    expect(reply.statusCode).toBe(403);
    expect(reply.payload).toEqual({ erro: 'Capataz pode atualizar apenas o status da tarefa.' });
    expect(service.atualizarTarefa).not.toHaveBeenCalled();
  });

  it('nega atualizacao de tarefa de outro retiro para capataz', async () => {
    const service = {
      buscarTarefaPorId: jest.fn<() => Promise<any>>().mockResolvedValue({
        id: 'tarefa-1',
        retiro_id: 'retiro-2',
      }),
      atualizarTarefa: jest.fn(),
    };
    const controller = new TarefasController(service as any);
    const reply = criarReplyFake();

    await controller.atualizarTarefaController(
      {
        params: { id: 'tarefa-1' },
        body: { status_tarefa: 'pendente' },
        user: { nivel: 'capataz', retiro_id: 'retiro-1' },
      } as any,
      reply as any,
    );

    expect(reply.statusCode).toBe(403);
    expect(reply.payload).toEqual({ erro: 'Acesso negado' });
    expect(service.atualizarTarefa).not.toHaveBeenCalled();
  });
});
