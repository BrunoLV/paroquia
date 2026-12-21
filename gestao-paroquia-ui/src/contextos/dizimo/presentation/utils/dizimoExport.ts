import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  AlignmentType,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { downloadCSV } from '@/shared/utils/export/exportCsv';
import type {
  AniversarianteDizimo,
  RelatorioGerencialDizimo,
  RelatorioSinteticoDizimo,
} from '@/contextos/dizimo/domain/dizimo';
import { MEIO_DEVOLUCAO_LABELS, TIPO_DEVOLUCAO_LABELS } from '@/shared/utils/statusMeta/dizimoStatus';

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const formatarMoeda = (valor: number | null | undefined): string =>
  valor == null ? '—' : BRL.format(valor);

const escaparCsv = (valor: string): string => `"${valor.replaceAll('"', '""')}"`;

const exportarCsvTabular = (headers: string[], rows: string[][], filename: string): void => {
  const linhas = [
    headers.map(escaparCsv).join(','),
    ...rows.map((row) => row.map(escaparCsv).join(',')),
  ];
  downloadCSV(linhas.join('\n'), filename.endsWith('.csv') ? filename : `${filename}.csv`);
};

const exportarPdfTabular = (
  title: string,
  subtitle: string,
  headers: string[],
  rows: string[][],
  filename: string,
  orientation: 'portrait' | 'landscape',
): void => {
  const doc = new jsPDF({ orientation, unit: 'mm', format: 'a4' });
  const primaryColor: [number, number, number] = [26, 35, 126];
  const width = orientation === 'landscape' ? 297 : 210;

  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, width, 24, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 14, 11);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text(subtitle, 14, 18);

  autoTable(doc, {
    startY: 30,
    head: [headers],
    body: rows,
    headStyles: { fillColor: primaryColor, textColor: 255, fontStyle: 'bold' },
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    theme: 'grid',
  });

  doc.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
};

const exportarDocxTabular = async (
  title: string,
  subtitle: string,
  headers: string[],
  rows: string[][],
  filename: string,
): Promise<void> => {
  const headerRow = new TableRow({
    children: headers.map(
      (h) => new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: h, bold: true })] })] }),
    ),
  });
  const bodyRows = rows.map(
    (r) => new TableRow({ children: r.map((cell) => new TableCell({ children: [new Paragraph(cell)] })) }),
  );
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({ text: title, heading: HeadingLevel.HEADING_1, alignment: AlignmentType.CENTER }),
          new Paragraph({
            children: [new TextRun({ text: subtitle, italics: true, size: 18, color: '555555' })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 240 },
          }),
          new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [headerRow, ...bodyRows] }),
        ],
      },
    ],
  });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.docx') ? filename : `${filename}.docx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const despacharExportacao = async (
  formato: 'csv' | 'pdf' | 'docx',
  title: string,
  subtitle: string,
  headers: string[],
  rows: string[][],
  filename: string,
  orientation: 'portrait' | 'landscape',
): Promise<void> => {
  if (formato === 'csv') {
    exportarCsvTabular(headers, rows, filename);
    return;
  }
  if (formato === 'docx') {
    await exportarDocxTabular(title, subtitle, headers, rows, filename);
    return;
  }
  exportarPdfTabular(title, subtitle, headers, rows, filename, orientation);
};

export const exportarAniversariantes = async (
  formato: 'csv' | 'pdf' | 'docx',
  mesLabel: string,
  itens: AniversarianteDizimo[],
): Promise<void> => {
  const title = `Intenções de Aniversariantes do Dízimo — ${mesLabel}`;
  const subtitle = 'Lista litúrgica para oração comunitária (somente dizimistas opt-in — LGPD Art. 11, I).';
  const headers = ['Dia', 'Nome para Intenção', 'Tipo', 'Comunidade'];
  const rows = itens.map((i) => [
    String(i.dia).padStart(2, '0'),
    i.nomeExibicao,
    i.tipoAniversario === 'MATRIMONIO' ? 'Matrimônio' : 'Natalício',
    i.unidadeNome,
  ]);
  const filename = `intencoes-aniversariantes-dizimo-${mesLabel.toLowerCase().replaceAll(/\s+/g, '-')}`;
  await despacharExportacao(formato, title, subtitle, headers, rows, filename, 'portrait');
};

export const exportarRelatorioSintetico = async (
  formato: 'csv' | 'pdf' | 'docx',
  rel: RelatorioSinteticoDizimo,
): Promise<void> => {
  const title = `Relatório Sintético de Dízimo — ${rel.ano}`;
  const subtitle = `Prestação de Contas Comunitária (Cân. 1287 §2) · ${rel.unidadeNome} · Dados 100% agregados e anônimos`;
  const headers = ['Competência', 'Devoluções', 'Contribuintes Únicos', 'Confirmado', 'Estornado'];
  const rows = rel.evolucaoMensal.map((m) => [
    m.competencia,
    String(m.quantidadeDevolucoes),
    String(m.contribuintesUnicos),
    formatarMoeda(m.valorConfirmado),
    formatarMoeda(m.valorEstornado),
  ]);
  rows.push([
    'TOTAL ANUAL',
    String(rel.totalDevolucoesConfirmadas),
    String(rel.contribuintesUnicosNoAno),
    formatarMoeda(rel.totalArrecadado),
    formatarMoeda(rel.totalEstornado),
  ]);
  await despacharExportacao(formato, title, subtitle, headers, rows, `dizimo-relatorio-sintetico-${rel.ano}`, 'landscape');
};

export const exportarRelatorioGerencial = async (
  formato: 'csv' | 'pdf' | 'docx',
  rel: RelatorioGerencialDizimo,
): Promise<void> => {
  const title = `Relatório Gerencial de Dízimo — ${rel.competencia}`;
  const subtitle = `USO INTERNO RESTRITO — LGPD / CAEP (Cân. 537) · ${rel.unidadeNome} · Realizado: ${formatarMoeda(rel.totalRealizado)} · Assiduidade: ${rel.taxaAssiduidadePercentual}%`;
  const headers = [
    'Comunidade',
    'Ativos',
    'Com Devolução',
    'Sem Devolução',
    'Atenção (3+ m)',
    'Cobertura %',
    'Realizado',
    'Compromisso Est.',
  ];
  const rows = rel.porComunidade.map((c) => [
    c.unidadeNome,
    String(c.ativos),
    String(c.comDevolucao),
    String(c.semDevolucao),
    String(c.atencaoPastoral),
    `${c.percentualCobertura.toFixed(1)}%`,
    formatarMoeda(c.valorRealizado),
    formatarMoeda(c.valorCompromissoEstimado),
  ]);
  await despacharExportacao(formato, title, subtitle, headers, rows, `dizimo-relatorio-gerencial-restrito-${rel.competencia}`, 'landscape');
};

export const rotuloTipo = (tipo: keyof typeof TIPO_DEVOLUCAO_LABELS): string => TIPO_DEVOLUCAO_LABELS[tipo];
export const rotuloMeio = (meio: keyof typeof MEIO_DEVOLUCAO_LABELS): string => MEIO_DEVOLUCAO_LABELS[meio];
