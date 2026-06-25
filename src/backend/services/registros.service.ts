import JSZip from 'jszip';
import { RegistrosRepository } from '../repositories/registros.repository.js';
import {
  AtualizarRegistroPayload,
  ArquivoExportacao,
  CriarRegistroPayload,
  ExportarRegistrosFiltros,
  RegistroExportacao,
  RegistroCompleto,
  ResultadoCriarRegistro,
} from '../models/registro.model.js';

class ExportacaoError extends Error {
  constructor(message: string, readonly statusCode: number) {
    super(message);
  }
}

const colunasExportacao: Array<{ chave: keyof RegistroExportacao; titulo: string; largura: number }> = [
  { chave: 'id', titulo: 'ID', largura: 38 },
  { chave: 'retiro', titulo: 'Retiro', largura: 20 },
  { chave: 'capataz', titulo: 'Capataz', largura: 22 },
  { chave: 'tipo', titulo: 'Tipo', largura: 16 },
  { chave: 'quantidade', titulo: 'Quantidade', largura: 14 },
  { chave: 'data_registro', titulo: 'Data do Registro', largura: 24 },
  { chave: 'categoria', titulo: 'Categoria', largura: 26 },
  { chave: 'motivo', titulo: 'Motivo da Morte', largura: 22 },
  { chave: 'observacao_obito', titulo: 'Observacao da Morte', largura: 42 },
  { chave: 'tipo_transferencia', titulo: 'Tipo de Transferencia', largura: 30 },
  { chave: 'retiro_origem', titulo: 'Retiro de Origem', largura: 24 },
  { chave: 'retiro_destino', titulo: 'Retiro de Destino', largura: 24 },
  { chave: 'transporte', titulo: 'Transporte', largura: 20 },
  { chave: 'observacoes', titulo: 'Observacoes', largura: 42 },
];

interface SharedStringsXlsx {
  indices: Map<string, number>;
  valores: string[];
  totalReferencias: number;
}

export class RegistrosService {
  constructor(private readonly repository: RegistrosRepository) {}

  // Lista os registros zootécnicos com filtros opcionais
  async listarRegistrosZootecnicos(filtros: { animal_id?: string; data_inicio?: string; data_fim?: string }) {
    return this.repository.findAll(filtros);
  }

  // Busca um registro zootécnico pelo id
  async buscarRegistroZootecnicoPorId(id: string) {
    return this.repository.findById(id);
  }

  // Busca o registro completo com detalhe específico do tipo e anexos
  async buscarRegistroZootecnicoDetalhado(id: string) {
    return this.repository.buscarRegistroDetalhado(id);
  }

  async criarRegistroZootecnico(payload: CriarRegistroPayload): Promise<ResultadoCriarRegistro> {
    // RN14: quantidade deve ser maior que zero
    if (payload.quantidade <= 0) {
      throw new Error('A quantidade deve ser maior que zero.');
    }

    // RN15: data_registro não pode ser no futuro
    if (payload.data_registro !== undefined) {
      const dataRegistro = new Date(payload.data_registro);
      if (isNaN(dataRegistro.getTime())) {
        throw new Error('O formato de data_registro é inválido.');
      }
      if (dataRegistro > new Date()) {
        throw new Error('A data de registro não pode ser no futuro.');
      }
    }

    // Relato em áudio é opcional em qualquer registro, mas quando enviado precisa estar completo.
    if (
      payload.anexo_audio &&
      (!payload.anexo_audio.caminho_arquivo?.trim() ||
        !payload.anexo_audio.nome_original?.trim() ||
        payload.anexo_audio.tipo_midia !== 'audio')
    ) {
      throw new Error('O anexo de áudio deve conter tipo_midia "audio", caminho_arquivo e nome_original.');
    }

    // RN06: morte exige observação obrigatória e não vazia
    if (payload.tipo === 'obito') {
      if (!payload.observacao.trim()) {
        throw new Error('O campo observação é obrigatório para registros de morte.');
      }
      if (
        !payload.anexo ||
        !payload.anexo.caminho_arquivo?.trim() ||
        !payload.anexo.nome_original?.trim() ||
        !payload.anexo.tipo_midia?.trim()
      ) {
        throw new Error('O anexo é obrigatório para registros de morte e deve conter tipo_midia, caminho_arquivo e nome_original.');
      }
    }

    // RN08: em transferência, retiro de origem e destino devem ser diferentes
    if (
      payload.tipo === 'transferencia' &&
      payload.retiro_destino_id !== undefined &&
      payload.retiro_origem_id === payload.retiro_destino_id
    ) {
      throw new Error('O retiro de origem e o retiro de destino devem ser diferentes.');
    }

    return this.repository.criarRegistro(payload);
  }

  async atualizarRegistroZootecnico(
    id: string,
    payload: AtualizarRegistroPayload,
  ): Promise<RegistroCompleto> {
    // RN14: quantidade, se fornecida, deve ser maior que zero
    if (payload.quantidade !== undefined && payload.quantidade <= 0) {
      throw new Error('A quantidade deve ser maior que zero.');
    }

    // RN15: data_registro, se fornecida, não pode ser no futuro
    if (payload.data_registro !== undefined) {
      const dataRegistro = new Date(payload.data_registro);
      if (isNaN(dataRegistro.getTime())) {
        throw new Error('O formato de data_registro é inválido.');
      }
      if (dataRegistro > new Date()) {
        throw new Error('A data de registro não pode ser no futuro.');
      }
    }

    // RN06: observação de morte, se fornecida, não pode estar em branco
    if (payload.tipo === 'obito' && payload.observacao !== undefined && !payload.observacao.trim()) {
      throw new Error('O campo observação é obrigatório para registros de morte.');
    }

    // RN08: em transferência, origem e destino fornecidos devem ser diferentes
    if (
      payload.tipo === 'transferencia' &&
      payload.retiro_origem_id !== undefined &&
      payload.retiro_destino_id !== undefined &&
      payload.retiro_origem_id === payload.retiro_destino_id
    ) {
      throw new Error('O retiro de origem e o retiro de destino devem ser diferentes.');
    }

    return this.repository.atualizarRegistro(id, payload);
  }

  async deletarRegistroZootecnico(id: string): Promise<void> {
    return this.repository.deletarRegistro(id);
  }

  async exportarRegistros(filtros: ExportarRegistrosFiltros): Promise<ArquivoExportacao> {
    await this.validarPermissaoExportacao(filtros.usuario_id);
    this.validarPeriodo(filtros.data_inicio, filtros.data_fim);

    const formato = filtros.formato ?? 'csv';
    const registros = await this.repository.listarRegistrosParaExportacao(filtros);

    if (registros.length === 0) {
      throw new ExportacaoError('Nao ha dados disponiveis para exportacao.', 404);
    }

    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');

    if (formato === 'excel') {
      return {
        conteudo: await this.gerarXlsx(registros),
        contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        filename: `registros-zootecnicos-${timestamp}.xlsx`,
      };
    }

    return {
      conteudo: this.gerarCsv(registros),
      contentType: 'text/csv; charset=utf-8',
      filename: `registros-zootecnicos-${timestamp}.csv`,
    };
  }

  private async validarPermissaoExportacao(usuarioId: string | undefined): Promise<void> {
    if (!usuarioId) {
      throw new ExportacaoError('Usuario autenticado nao informado.', 401);
    }

    const nivel = await this.repository.buscarNivelUsuario(usuarioId);
    if (nivel === null) {
      throw new ExportacaoError('Usuario autenticado nao encontrado ou inativo.', 401);
    }

    if (!['supervisor', 'gerente'].includes(nivel)) {
      throw new ExportacaoError('Usuario nao possui permissao para exportar dados do rebanho.', 403);
    }
  }

  private validarPeriodo(dataInicio: string | undefined, dataFim: string | undefined): void {
    if (dataInicio !== undefined && isNaN(new Date(dataInicio).getTime())) {
      throw new ExportacaoError('O formato de data_inicio e invalido.', 400);
    }

    if (dataFim !== undefined && isNaN(new Date(dataFim).getTime())) {
      throw new ExportacaoError('O formato de data_fim e invalido.', 400);
    }

    if (
      dataInicio !== undefined &&
      dataFim !== undefined &&
      new Date(dataInicio) > new Date(dataFim)
    ) {
      throw new ExportacaoError('A data inicial nao pode ser posterior a data final.', 400);
    }
  }

  private gerarCsv(registros: RegistroExportacao[]): string {
    const linhas = [
      colunasExportacao.map((coluna) => this.escaparCsv(coluna.titulo)).join(','),
      ...registros.map((registro) =>
        colunasExportacao
          .map((coluna) => this.escaparCsv(this.valorExportacao(registro[coluna.chave])))
          .join(','),
      ),
    ];

    return `\uFEFF${linhas.join('\n')}`;
  }

  private async gerarXlsx(registros: RegistroExportacao[]): Promise<Buffer> {
    const zip = new JSZip();
    const totalLinhas = registros.length + 1;
    const ultimaColuna = this.colunaExcel(colunasExportacao.length);
    const dimensao = `A1:${ultimaColuna}${totalLinhas}`;
    const sharedStrings = this.criarSharedStringsXlsx(registros);

    zip.file('[Content_Types].xml', this.gerarContentTypesXlsx());
    zip.folder('_rels')?.file('.rels', this.gerarRelsRaizXlsx());

    const xl = zip.folder('xl');
    xl?.file('workbook.xml', this.gerarWorkbookXlsx());
    xl?.file('styles.xml', this.gerarStylesXlsx());
    xl?.file('sharedStrings.xml', this.gerarSharedStringsXlsx(sharedStrings));
    xl?.folder('_rels')?.file('workbook.xml.rels', this.gerarWorkbookRelsXlsx());
    xl?.folder('worksheets')?.file(
      'sheet1.xml',
      this.gerarWorksheetXlsx(registros, dimensao, ultimaColuna, sharedStrings),
    );

    return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  }

  private valorExportacao(valor: RegistroExportacao[keyof RegistroExportacao]): string {
    if (valor === null || valor === undefined) {
      return '';
    }

    if (typeof valor === 'boolean') {
      return valor ? 'sim' : 'nao';
    }

    return String(valor);
  }

  private escaparCsv(valor: string): string {
    return `"${valor.replace(/"/g, '""')}"`;
  }

  private gerarWorksheetXlsx(
    registros: RegistroExportacao[],
    dimensao: string,
    ultimaColuna: string,
    sharedStrings: SharedStringsXlsx,
  ): string {
    const header = this.gerarLinhaXlsx(
      1,
      colunasExportacao.map((coluna) => coluna.titulo),
      sharedStrings,
      1,
    );

    const linhas = registros
      .map((registro, index) =>
        this.gerarLinhaXlsx(
          index + 2,
          colunasExportacao.map((coluna) => this.valorExportacao(registro[coluna.chave])),
          sharedStrings,
        ),
      )
      .join('');

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <dimension ref="${dimensao}"/>
  <sheetViews>
    <sheetView workbookViewId="0">
      <pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <cols>${this.gerarLargurasColunasXlsx()}</cols>
  <sheetData>${header}${linhas}</sheetData>
  <autoFilter ref="A1:${ultimaColuna}1"/>
</worksheet>`;
  }

  private gerarLargurasColunasXlsx(): string {
    return colunasExportacao
      .map((coluna, index) => {
        const numeroColuna = index + 1;
        return `<col min="${numeroColuna}" max="${numeroColuna}" width="${coluna.largura}" customWidth="1"/>`;
      })
      .join('');
  }

  private gerarLinhaXlsx(
    numeroLinha: number,
    valores: string[],
    sharedStrings: SharedStringsXlsx,
    estilo?: number,
  ): string {
    const celulas = valores
      .map((valor, index) => {
        if (valor === '') {
          return '';
        }

        const referencia = `${this.colunaExcel(index + 1)}${numeroLinha}`;
        const atributoEstilo = estilo !== undefined ? ` s="${estilo}"` : '';
        const indiceSharedString = sharedStrings.indices.get(valor);
        return `<c r="${referencia}" t="s"${atributoEstilo}><v>${indiceSharedString}</v></c>`;
      })
      .join('');

    return `<row r="${numeroLinha}">${celulas}</row>`;
  }

  private criarSharedStringsXlsx(registros: RegistroExportacao[]): SharedStringsXlsx {
    const valores = [
      ...colunasExportacao.map((coluna) => coluna.titulo),
      ...registros.flatMap((registro) =>
        colunasExportacao.map((coluna) => this.valorExportacao(registro[coluna.chave])),
      ),
    ].filter((valor) => valor !== '');

    const indices = new Map<string, number>();
    const unicos: string[] = [];

    valores.forEach((valor) => {
      if (!indices.has(valor)) {
        indices.set(valor, unicos.length);
        unicos.push(valor);
      }
    });

    return {
      indices,
      valores: unicos,
      totalReferencias: valores.length,
    };
  }

  private gerarSharedStringsXlsx(sharedStrings: SharedStringsXlsx): string {
    const itens = sharedStrings.valores
      .map((valor) => `<si><t>${this.escaparXml(valor)}</t></si>`)
      .join('');

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${sharedStrings.totalReferencias}" uniqueCount="${sharedStrings.valores.length}">
  ${itens}
</sst>`;
  }

  private colunaExcel(indice: number): string {
    let coluna = '';
    let restante = indice;

    while (restante > 0) {
      const modulo = (restante - 1) % 26;
      coluna = String.fromCharCode(65 + modulo) + coluna;
      restante = Math.floor((restante - modulo) / 26);
    }

    return coluna;
  }

  private gerarContentTypesXlsx(): string {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
</Types>`;
  }

  private gerarRelsRaizXlsx(): string {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
  }

  private gerarWorkbookXlsx(): string {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Registros" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;
  }

  private gerarWorkbookRelsXlsx(): string {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
</Relationships>`;
  }

  private gerarStylesXlsx(): string {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><name val="Calibri"/></font>
  </fonts>
  <fills count="1"><fill><patternFill patternType="none"/></fill></fills>
  <borders count="1"><border/></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="2">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
  </cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;
  }

  private escaparXml(valor: string): string {
    return valor
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

}

export { ExportacaoError };
