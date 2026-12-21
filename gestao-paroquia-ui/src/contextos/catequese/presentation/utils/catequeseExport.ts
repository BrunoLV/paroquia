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
  CelebracaoCatequese,
  DiarioBordo,
  RelatorioGerencialCatequese,
  RelatorioSinteticoCatequese,
  TurmaCatequese,
} from '@/contextos/catequese/domain/catequese';
import { PRESENCA_LABELS } from '@/shared/utils/statusMeta/catequeseStatus';

const escaparCsv = (valor: string | number | null | undefined): string => {
  const texto = String(valor ?? '');
  return `"${texto.replaceAll('"', '""')}"`;
};

const exportarCsvTabular = (headers: string[], rows: string[][], filename: string): void => {
  const linhas = [
    headers.map(escaparCsv).join(';'),
    ...rows.map((row) => row.map(escaparCsv).join(';')),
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

/** Exporta o diário de bordo da turma em CSV (compatível com Excel/LibreOffice). */
export const exportarDiarioBordoCsv = (turma: TurmaCatequese, registros: DiarioBordo[]): void => {
  const header = ['Data', 'Atividade', 'Resumo', 'Materiais utilizados', 'Encaminhamentos', 'Presenças'];
  const rows = registros.map((r) => [
    r.dataAtividade,
    r.tituloAtividade,
    r.resumoAtividades,
    r.materiaisUtilizados ?? '',
    r.encaminhamentosProximoEncontro ?? '',
    r.presencas.map((p) => `${p.catequizandoNome}: ${PRESENCA_LABELS[p.statusPresenca]}`).join(' | '),
  ]);
  const csv = [header, ...rows].map((line) => line.map(escaparCsv).join(';')).join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `diario-bordo-${turma.codigo.toLowerCase()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

/** Exporta o relatório sintético pastoral de Catequese (dados agregados e anônimos). */
export const exportarRelatorioSinteticoCatequese = async (
  formato: 'csv' | 'pdf' | 'docx',
  rel: RelatorioSinteticoCatequese,
): Promise<void> => {
  const title = `Relatório Sintético de Catequese — ${rel.ano}`;
  const subtitle = `Dados agregados e anônimos (LGPD / CNBB Doc. 107) · Turmas: ${rel.totalTurmas} · Inscritos ativos: ${rel.totalInscritosAtivos} · Catequistas: ${rel.totalCatequistasAlocados}`;
  const headers = ['Comunidade', 'Turmas', 'Sem Itinerário', 'Inscritos Ativos', 'Celebrações'];
  const rows = rel.porComunidade.map((c) => [
    c.unidadeTerritorialNome,
    String(c.totalTurmas),
    String(c.turmasSemItinerario),
    String(c.totalInscritosAtivos),
    String(c.totalCelebracoes),
  ]);
  rows.push([
    'TOTAL',
    String(rel.totalTurmas),
    String(rel.turmasSemItinerario),
    String(rel.totalInscritosAtivos),
    String(rel.totalCelebracoes),
  ]);
  await despacharExportacao(
    formato,
    title,
    subtitle,
    headers,
    rows,
    `catequese-relatorio-sintetico-${rel.ano}`,
    'landscape',
  );
};

/** Exporta o relatório gerencial de acompanhamento de Catequese (uso interno restrito). */
export const exportarRelatorioGerencialCatequese = async (
  formato: 'csv' | 'pdf' | 'docx',
  rel: RelatorioGerencialCatequese,
): Promise<void> => {
  const title = `Relatório Gerencial de Catequese — ${rel.ano}`;
  const subtitle = `USO INTERNO RESTRITO — LGPD / CIC 1983 · Sem itinerário: ${rel.totalTurmasSemItinerario} · Discernimentos pendentes: ${rel.totalDiscernimentosPendentes} · Atenção pastoral: ${rel.totalAtencaoPastoral}`;
  const headers = [
    'Código',
    'Turma',
    'Modalidade',
    'Comunidade',
    'Itinerário',
    'Inscritos / Vagas',
    'Encontros',
    'Diário',
    'Conteúdos Trab.',
  ];
  const rows = rel.turmas.map((t) => [
    t.codigo,
    t.nome,
    t.modalidade,
    t.unidadeTerritorialNome,
    t.semItinerarioVinculado ? 'Pendente' : 'Vinculado',
    `${t.inscritosAtivos}/${t.capacidadeVagas}`,
    String(t.encontrosAgendados),
    String(t.registrosDiario),
    String(t.conteudosTrabalhados),
  ]);
  await despacharExportacao(
    formato,
    title,
    subtitle,
    headers,
    rows,
    `catequese-relatorio-gerencial-restrito-${rel.ano}`,
    'landscape',
  );
};

/** Abre janela de impressão para emissão do Certificado Pastoral de 1ª Eucaristia (não gera assento em Sacramentos). */
export const imprimirCertificadoPrimeiraEucaristia = (
  celebracao: CelebracaoCatequese,
  catequizandoNome: string,
): void => {
  const dataFmt = new Date(celebracao.dataHoraInicioUtc).toLocaleDateString('pt-BR');
  const win = window.open('', '_blank', 'width=800,height=600');
  if (!win) return;
  const doc = win.document;
  doc.title = `Certificado Pastoral — ${catequizandoNome}`;
  const body = doc.body;
  body.style.fontFamily = 'Georgia, serif';
  body.style.textAlign = 'center';
  body.style.padding = '48px';

  const heading = doc.createElement('h1');
  heading.textContent = 'Lembrança Pastoral de Primeira Eucaristia';
  const sub = doc.createElement('p');
  sub.textContent = `${celebracao.unidadeTerritorialNome} — ${celebracao.turmaNome}`;
  const texto = doc.createElement('p');
  texto.style.fontSize = '18px';
  texto.style.marginTop = '32px';
  texto.textContent = `Certificamos, para fins pastorais e comunitários, que ${catequizandoNome} recebeu pela primeira vez a Santíssima Eucaristia em ${dataFmt}.`;
  const nota = doc.createElement('p');
  nota.style.marginTop = '48px';
  nota.style.fontSize = '12px';
  nota.style.color = '#555';
  nota.textContent = 'Registro pastoral — não substitui certidão canônica de Batismo ou Confirmação (Cân. 535 CIC).';

  body.replaceChildren(heading, sub, texto, nota);
  win.focus();
  win.print();
};
