// Union type - o payload pode ser UM seguintes valores

export type TipoRegistro = 'nascimento' | 'obito' | 'transferencia';

export type CategoriaNascimento = 'bezerro' | 'bezerra';

export type CategoriaAnimal =
  | 'bezerro 0 a 7 meses'
  | 'garrote 8 a 12 meses'
  | 'garrote 13 a 24 meses'
  | 'boi 25 a 36 meses'
  | 'touro 25 a 36 meses'
  | 'boi acima 36 meses'
  | 'touro acima 36 meses'
  | 'bezerra 0 a 7 meses'
  | 'novilha 8 a 12 meses'
  | 'novilha 13 a 24 meses'
  | 'novilha 25 a 36 meses'
  | 'vaca acima 36 meses';

export type MotivoObito =
  | 'Acidente'
  | 'Atolado'
  | 'Cobra'
  | 'Def. nutricional'
  | 'Desconhecida'
  | 'Desidratação'
  | 'Doenças'
  | 'Fraqueza'
  | 'Hipotermia'
  | 'Intoxicação'
  | 'Morte Subita'
  | 'Onça'
  | 'Parto'
  | 'Raio'
  | 'Desconhecido';

export type TipoTransferencia =
  | 'TRANSF. SAÍDA INTERNA'
  | 'TRANSF. ENTRADA INTERNA'
  | 'VENDA'
  | 'ABATE INTERNO'
  | 'TRANSF. ENTRADA EXTERNA'
  | 'TRANSF. SAÍDA EXTERNA'
  | 'EVOLUÇÃO'
  | 'AJUSTE DE INVENTÁRIO'
  | 'COMPRAS';

export type Transporte = 'Rodoviário' | 'Estrada/Comitiva';
export type TipoMidia = 'imagem' | 'video' | 'audio';

export interface AnexoRegistroPayload {
  tipo_midia: TipoMidia;
  caminho_arquivo: string;
  nome_original: string;
}

// Linha da tabela `anexos` vinculada a um registro zootécnico
export interface AnexoRegistro {
  id: string;
  registro_id: string | null;
  chamado_id: string | null;
  tipo_midia: TipoMidia;
  caminho_arquivo: string;
  nome_original: string;
}

// Campos comuns a todos os tipos de registro
interface RegistroBasePayload {
  retiro_id: string;
  capataz_id: string;
  quantidade: number;
  data_registro?: string;
  observacoes?: string;
  sincronizado?: boolean;
  client_uuid?: string;
  anexo_audio?: AnexoRegistroPayload; // Relato de voz opcional para qualquer tipo de registro
}

// US003 — Registrar nascimento
export interface NascimentoPayload extends RegistroBasePayload {
  tipo: 'nascimento';
  categoria: CategoriaNascimento;
}

// US002 — Registrar morte (óbito)
export interface ObitoPayload extends RegistroBasePayload {
  tipo: 'obito';
  categoria: CategoriaAnimal;
  motivo: MotivoObito;
  observacao: string; // RN06: obrigatório para óbito
  anexo: AnexoRegistroPayload; // RN06: evidência (imagem/vídeo) obrigatória para óbito
}

// US001 — Registrar transferência
export interface TransferenciaPayload extends RegistroBasePayload {
  tipo: 'transferencia';
  tipo_transferencia: TipoTransferencia;
  retiro_origem_id: string;
  retiro_destino_id?: string; // RN08: deve diferir de retiro_origem_id
  categoria: CategoriaAnimal;
  transporte: Transporte;
}

export type CriarRegistroPayload = NascimentoPayload | ObitoPayload | TransferenciaPayload;

// Campos base opcionais para atualização parcial
interface AtualizarRegistroBasePayload {
  quantidade?: number;
  data_registro?: string;
  observacoes?: string;
  sincronizado?: boolean;
}

export interface AtualizarNascimentoPayload extends AtualizarRegistroBasePayload {
  tipo: 'nascimento';
  categoria?: CategoriaNascimento;
}

export interface AtualizarObitoPayload extends AtualizarRegistroBasePayload {
  tipo: 'obito';
  categoria?: CategoriaAnimal;
  motivo?: MotivoObito;
  observacao?: string;
}

export interface AtualizarTransferenciaPayload extends AtualizarRegistroBasePayload {
  tipo: 'transferencia';
  tipo_transferencia?: TipoTransferencia;
  retiro_origem_id?: string;
  retiro_destino_id?: string;
  categoria?: CategoriaAnimal;
  transporte?: Transporte;
}

export type AtualizarRegistroPayload =
  | AtualizarNascimentoPayload
  | AtualizarObitoPayload
  | AtualizarTransferenciaPayload;

// Tipos retornados pelo banco
export interface RegistroZootecnico {
  id: string;
  retiro_id: string;
  capataz_id: string;
  tipo: TipoRegistro;
  quantidade: number;
  data_registro: string;
  observacoes: string | null;
  sincronizado: boolean;
  client_uuid: string | null;
}

export interface Nascimento {
  id: string;
  registro_id: string;
  categoria: CategoriaNascimento;
}

export interface Obito {
  id: string;
  registro_id: string;
  categoria: CategoriaAnimal;
  motivo: MotivoObito;
  observacao: string;
}

export interface Transferencia {
  id: string;
  registro_id: string;
  tipo_transferencia: TipoTransferencia;
  retiro_origem_id: string;
  retiro_destino_id: string | null;
  categoria: CategoriaAnimal;
  transporte: Transporte;
}

export interface RegistroCompleto {
  registro: RegistroZootecnico;
  detalhe: Nascimento | Obito | Transferencia;
}

export interface ResultadoCriarRegistro {
  dados: RegistroCompleto;
  inserido: boolean;

}

// Registro completo acrescido dos anexos — usado em GET /api/registros/:id/detalhes
export interface RegistroDetalhado extends RegistroCompleto {
  anexos: AnexoRegistro[];
}

export interface ExportarRegistrosQuery {
  formato?: 'csv' | 'excel';
  data_inicio?: string;
  data_fim?: string;
  retiro_id?: string;
  tipo?: TipoRegistro;
}

export interface ExportarRegistrosFiltros extends ExportarRegistrosQuery {
  usuario_id?: string;
}

export interface RegistroExportacao {
  id: string;
  retiro: string;
  capataz: string;
  tipo: TipoRegistro;
  quantidade: number;
  data_registro: string;
  observacoes: string | null;
  categoria: string | null;
  motivo: string | null;
  observacao_obito: string | null;
  tipo_transferencia: string | null;
  retiro_origem: string | null;
  retiro_destino: string | null;
  transporte: string | null;
}

export interface ArquivoExportacao {
  conteudo: string | Buffer;
  contentType: string;
  filename: string;
}
