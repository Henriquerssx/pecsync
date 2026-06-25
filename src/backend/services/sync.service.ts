import { RegistrosService } from './registros.service.js';
import { AnexosService } from './anexos.service.js';
import { AnexoRegistroPayload, CriarRegistroPayload } from '../models/registro.model.js';

export type EventoSync = CriarRegistroPayload & { client_uuid: string };

export interface ResultadoSync {
  accepted: number;
  skipped: number;
  accepted_uuids: string[];
}

export class SyncService {
  constructor(
    private readonly registrosService: RegistrosService,
    private readonly anexosService: AnexosService = new AnexosService(),
  ) {}

  private isAnexoOffline(anexo?: AnexoRegistroPayload): anexo is AnexoRegistroPayload {
    return Boolean(
      anexo?.caminho_arquivo &&
      (anexo.caminho_arquivo.startsWith('data:') || anexo.caminho_arquivo.length > 500),
    );
  }

  private async normalizarAnexoOffline(anexo?: AnexoRegistroPayload): Promise<AnexoRegistroPayload | undefined> {
    if (!anexo) {
      return undefined;
    }

    if (!this.isAnexoOffline(anexo)) {
      return anexo;
    }

    const anexoSalvo = await this.anexosService.salvarAnexo({
      tipo_midia: anexo.tipo_midia,
      nome_original: anexo.nome_original,
      conteudo_base64: anexo.caminho_arquivo,
    });

    return {
      tipo_midia: anexoSalvo.tipo_midia,
      caminho_arquivo: anexoSalvo.caminho_arquivo,
      nome_original: anexoSalvo.nome_original,
    };
  }

  private async prepararEvento(evento: EventoSync): Promise<EventoSync> {
    const preparado = { ...evento, sincronizado: true };

    if (preparado.tipo === 'obito') {
      preparado.anexo = await this.normalizarAnexoOffline(preparado.anexo) as AnexoRegistroPayload;
    }

    if (preparado.anexo_audio) {
      preparado.anexo_audio = await this.normalizarAnexoOffline(preparado.anexo_audio);
    }

    return preparado;
  }

  async processarDeltas(eventos: EventoSync[]): Promise<ResultadoSync> {
    let accepted = 0;
    let skipped = 0;
    const accepted_uuids: string[] = [];

    for (const evento of eventos) {
      const eventoPreparado = await this.prepararEvento(evento);
      const resultado = await this.registrosService.criarRegistroZootecnico(eventoPreparado);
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
