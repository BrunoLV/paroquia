import type { CelebracaoCatequese, DiarioBordo, TurmaCatequese } from '@/contextos/catequese/domain/catequese';
import { PRESENCA_LABELS } from '@/shared/utils/statusMeta/catequeseStatus';

const escaparCsv = (valor: string | number | null | undefined): string => {
  const texto = String(valor ?? '');
  return `"${texto.replaceAll('"', '""')}"`;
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
