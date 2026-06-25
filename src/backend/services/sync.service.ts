import { RegistrosService } from './registros.service.js';
import { CriarRegistroPayload } from '../models/registro.model.js';

export type EventoSync = CriarRegistroPayload & { client_uuid: string };

export interface ResultadoSync {
  accepted: number;
  skipped: number;
  accepted_uuids: string[];
}

export class SyncService {
  constructor(private readonly registrosService: RegistrosService) {}

  async processarDeltas(eventos: EventoSync[]): Promise<ResultadoSync> {
    let accepted = 0;
    let skipped = 0;
    const accepted_uuids: string[] = [];

    for (const evento of eventos) {
      const resultado = await this.registrosService.criarRegistroZootecnico(evento);
      if (resultado.inserido) {
        accepted++;
        accepted_uuids.push(evento.client_uuid);
      } else {
        skipped++;
      }
    }

    return { accepted, skipped, accepted_uuids };
  }
}
