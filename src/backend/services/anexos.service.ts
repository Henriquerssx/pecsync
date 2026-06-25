import { randomUUID } from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { AnexoSalvo, TipoMidiaAnexo, UploadAnexoPayload } from '../models/anexo.model.js';

// Limites de tamanho do arquivo decodificado, por tipo de mídia (RN18).
const LIMITE_BYTES_POR_TIPO: Record<TipoMidiaAnexo, number> = {
  imagem: 10 * 1024 * 1024,
  audio: 15 * 1024 * 1024,
  video: 25 * 1024 * 1024,
};

const EXTENSOES_PERMITIDAS: Record<TipoMidiaAnexo, string[]> = {
  imagem: ['jpg', 'jpeg', 'png', 'webp', 'heic'],
  audio: ['webm', 'weba', 'mp3', 'm4a', 'ogg', 'wav'],
  video: ['mp4', 'webm', 'mov', '3gp'],
};

export class AnexosService {
  constructor(
    // Os arquivos ficam sob frontend/public/ para serem servidos pelo @fastify/static.
    // Em produção este diretório será substituído por um storage de objetos
    // (ex.: Supabase Storage) sem mudança no contrato da API.
    private readonly diretorioBase: string = path.join(process.cwd(), 'frontend', 'public', 'uploads'),
  ) {}

  async salvarAnexo(payload: UploadAnexoPayload): Promise<AnexoSalvo> {
    const tipoMidia = payload.tipo_midia;
    const nomeOriginal = payload.nome_original?.trim();

    if (!nomeOriginal) {
      throw new Error('O nome original do arquivo é obrigatório.');
    }

    const extensao = this.extrairExtensao(nomeOriginal);
    if (!EXTENSOES_PERMITIDAS[tipoMidia].includes(extensao)) {
      throw new Error(
        `Extensão ".${extensao}" não permitida para ${tipoMidia}. Aceitas: ${EXTENSOES_PERMITIDAS[tipoMidia].join(', ')}.`,
      );
    }

    const conteudo = this.decodificarBase64(payload.conteudo_base64);

    if (conteudo.length === 0) {
      throw new Error('O arquivo enviado está vazio.');
    }

    if (conteudo.length > LIMITE_BYTES_POR_TIPO[tipoMidia]) {
      const limiteMb = Math.round(LIMITE_BYTES_POR_TIPO[tipoMidia] / (1024 * 1024));
      throw new Error(`O arquivo excede o limite de ${limiteMb} MB para ${tipoMidia}.`);
    }

    // Prefixo aleatório evita colisão e sobrescrita de arquivos com mesmo nome.
    const nomeArquivo = `${randomUUID()}-${this.sanitizarNome(nomeOriginal)}`;
    const caminhoFisico = path.join(this.diretorioBase, nomeArquivo);

    await fs.mkdir(this.diretorioBase, { recursive: true });
    await fs.writeFile(caminhoFisico, conteudo);

    return {
      tipo_midia: tipoMidia,
      caminho_arquivo: `/uploads/${nomeArquivo}`,
      nome_original: nomeOriginal,
      tamanho_bytes: conteudo.length,
    };
  }

  private extrairExtensao(nome: string): string {
    return nome.split('.').pop()?.toLowerCase() ?? '';
  }

  private decodificarBase64(conteudo: string): Buffer {
    if (!conteudo) {
      throw new Error('O conteúdo do arquivo é obrigatório.');
    }

    // Aceita tanto base64 puro quanto data URL ("data:image/png;base64,....").
    const semPrefixo = conteudo.includes(',') ? conteudo.slice(conteudo.indexOf(',') + 1) : conteudo;

    try {
      return Buffer.from(semPrefixo, 'base64');
    } catch {
      throw new Error('O conteúdo do arquivo não é um base64 válido.');
    }
  }

  private sanitizarNome(nome: string): string {
    return nome
      .toLowerCase()
      .replace(/[^a-z0-9.\-_]+/g, '-')
      .replace(/-{2,}/g, '-')
      .slice(0, 120);
  }
}
