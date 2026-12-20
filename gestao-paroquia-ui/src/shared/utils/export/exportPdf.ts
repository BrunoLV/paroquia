import { DashboardMetrics } from '@/shared/domain/types/types';
import { MetricasEstrategicasPainelResponse } from '@/contextos/painel/infrastructure/http/metricasTypes';
import {
  getAvaliacaoExecutivaLabel,
  getDiagnosticoPastoralLabel,
  getNivelDemandaLabel,
  getRecomendacaoCaeLabel,
  getStatusSlaLabel,
} from '../statusMeta/metricasEstrategicasLabels';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateStructuredPDF = async (
  metrics: DashboardMetrics,
  filename: string = 'relatorio-gerencial.pdf'
): Promise<boolean> => {
  try {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const primaryColor: [number, number, number] = [26, 35, 126]; // #1a237e

    // Header institucional
    doc.setFillColor(...primaryColor);
    doc.rect(0, 0, 210, 24, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(15);
    doc.setFont('helvetica', 'bold');
    doc.text('PARÓQUIA NOSSA SENHORA DE FÁTIMA', 14, 12);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Relatório Gerencial & Operacional Paroquial', 14, 18);

    const now = new Date().toLocaleString('pt-BR');
    doc.setFontSize(8);
    doc.text(`Gerado em: ${now}`, 196, 18, { align: 'right' });

    let currentY = 32;

    // Resumo Geral (KPIs)
    doc.setTextColor(...primaryColor);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('1. Resumo Geral de Indicadores', 14, currentY);
    currentY += 4;

    autoTable(doc, {
      startY: currentY,
      head: [['Indicador', 'Valor']],
      body: [
        ['Total de Eventos no Mês / Período', String(metrics.resumoGeral.totalEventosPeriodo)],
        ['Projetos Pastorais Ativos', String(metrics.resumoGeral.projetosAtivos)],
        ['Solicitações Pendentes de Aprovação', String(metrics.resumoGeral.solicitacoesPendentes)],
      ],
      headStyles: { fillColor: primaryColor, textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 9, cellPadding: 3 },
      theme: 'grid',
    });

    currentY = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

    // Eventos por Organização
    doc.setTextColor(...primaryColor);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('2. Distribuição de Eventos por Organização / Pastoral', 14, currentY);
    currentY += 4;

    const orgRows = metrics.eventosPorOrganizacao?.map((item) => [
      item.organizacaoNome,
      String(item.quantidadeEventos),
    ]) || [['Nenhuma organização registrada', '0']];

    autoTable(doc, {
      startY: currentY,
      head: [['Organização / Pastoral', 'Quantidade de Eventos']],
      body: orgRows,
      headStyles: { fillColor: primaryColor, textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 9, cellPadding: 3 },
      theme: 'grid',
    });

    currentY = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

    // Projetos Ativos
    doc.setTextColor(...primaryColor);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('3. Acompanhamento de Projetos Pastorais', 14, currentY);
    currentY += 4;

    const projRows = metrics.projetosAtivosDetalhes?.map((proj) => [
      proj.nome,
      proj.status || '-',
      `${Math.round(proj.percentualTempoDecorrido)}%`,
      `${proj.eventosRealizados} / ${proj.totalEventos}`,
      proj.emRisco ? 'EM RISCO' : 'Normal',
    ]) || [['Nenhum projeto ativo', '-', '0%', '0/0', 'Normal']];

    autoTable(doc, {
      startY: currentY,
      head: [['Projeto', 'Status', 'Tempo Decorrido', 'Eventos (Realizados/Total)', 'Situação']],
      body: projRows,
      headStyles: { fillColor: primaryColor, textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 3 },
      theme: 'grid',
    });

    currentY = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

    // Atividades e Eventos no Período
    if (metrics.eventosSemana && metrics.eventosSemana.length > 0) {
      if (currentY > 230) {
        doc.addPage();
        currentY = 20;
      }

      doc.setTextColor(...primaryColor);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('4. Lista de Atividades e Eventos no Período', 14, currentY);
      currentY += 4;

      const eventRows = metrics.eventosSemana.map((ev) => [
        ev.titulo,
        ev.organizacaoNome || 'Paróquia',
        ev.localNome || 'Sem Local',
        ev.inicio
          ? new Date(ev.inicio).toLocaleString('pt-BR', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })
          : '-',
      ]);

      autoTable(doc, {
        startY: currentY,
        head: [['Título do Evento', 'Organização', 'Local', 'Data / Horário']],
        body: eventRows,
        headStyles: { fillColor: primaryColor, textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 8, cellPadding: 2.5 },
        theme: 'grid',
      });
    }

    // Numeração de páginas no rodapé
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `Página ${i} de ${totalPages} — Sistema de Gestão Paroquial`,
        105,
        290,
        { align: 'center' }
      );
    }

    doc.save(filename);
    return true;
  } catch {
    return false;
  }
};

/**
 * Gera PDF vetorial estruturado das Métricas Estratégicas & Preditivas.
 */
export const generateStrategicStructuredPDF = async (
  data: MetricasEstrategicasPainelResponse,
  filename: string = 'metricas-estrategicas.pdf'
): Promise<boolean> => {
  try {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const primaryColor: [number, number, number] = [26, 35, 126];

    // Header institucional
    doc.setFillColor(...primaryColor);
    doc.rect(0, 0, 210, 24, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(15);
    doc.setFont('helvetica', 'bold');
    doc.text('PARÓQUIA NOSSA SENHORA DE FÁTIMA', 14, 12);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Relatório Executivo — Métricas Estratégicas & Preditivas', 14, 18);

    const now = new Date().toLocaleString('pt-BR');
    doc.setFontSize(8);
    doc.text(`Gerado em: ${now}`, 196, 18, { align: 'right' });

    let currentY = 32;

    // 1. Sazonalidade Litúrgica
    doc.setTextColor(...primaryColor);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('1. Sazonalidade Litúrgica (Predictive Analytics)', 14, currentY);
    currentY += 4;

    const sazRows = data.sazonalidadeLiturgica?.map((s) => [
      s.cicloNome,
      `${s.fatorDemanda}x`,
      String(s.quantidadeEventosHistoricos),
      String(s.quantidadeEventosPrevistos),
      getNivelDemandaLabel(s.nivelDemanda),
    ]) || [];

    autoTable(doc, {
      startY: currentY,
      head: [['Ciclo Litúrgico', 'Fator Demanda', 'Histórico', 'Projeção', 'Nível Demanda']],
      body: sazRows,
      headStyles: { fillColor: primaryColor, textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 8.5, cellPadding: 2.5 },
      theme: 'grid',
    });

    currentY = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

    // 2. Conclusão & Abandono de Projetos
    doc.setTextColor(...primaryColor);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('2. Conclusão & Abandono de Projetos (CPP/CAE)', 14, currentY);
    currentY += 4;

    autoTable(doc, {
      startY: currentY,
      head: [['Indicador', 'Valor']],
      body: [
        ['Total de Projetos Registrados', String(data.taxaProjetos?.totalProjetos ?? 0)],
        ['Projetos Concluídos com Sucesso', String(data.taxaProjetos?.projetosConcluidos ?? 0)],
        ['Projetos Cancelados / Abandonados', String(data.taxaProjetos?.projetosCancelados ?? 0)],
        ['Taxa de Conclusão %', `${data.taxaProjetos?.taxaConclusaoPercentual ?? 0}%`],
        ['Avaliação Executiva CPP/CAE', getAvaliacaoExecutivaLabel(data.taxaProjetos?.avaliacaoExecutiva ?? 'N/A')],
      ],
      headStyles: { fillColor: primaryColor, textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 8.5, cellPadding: 2.5 },
      theme: 'grid',
    });

    currentY = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

    // 3. SLA, Impacto Social, Concorrência & Ociosidade
    doc.setTextColor(...primaryColor);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('3. SLA Pastoral, Impacto Social & Patrimônio', 14, currentY);
    currentY += 4;

    autoTable(doc, {
      startY: currentY,
      head: [['Indicador', 'Resultado', 'Meta / Classificação']],
      body: [
        ['SLA Médio de Aprovação Pastoral', `${data.slaDespacho?.tempoMedioAprovacaoHoras ?? 0}h`, `Meta: ${data.slaDespacho?.slaMetaHoras ?? 0}h (${getStatusSlaLabel(data.slaDespacho?.statusSla ?? 'N/A')})`],
        ['Percentual de Aprovações no Prazo', `${data.slaDespacho?.percentualDentroSla ?? 0}%`, getStatusSlaLabel(data.slaDespacho?.statusSla ?? 'N/A')],
        ['Índice de Ação Missionária (Social)', `${data.impactoSocial?.coeficienteImpactoSocialPercentual ?? 0}%`, getDiagnosticoPastoralLabel(data.impactoSocial?.diagnosticoPastoral ?? 'N/A')],
        ['Ociosidade Patrimonial (Salas/Capelas)', `${data.ociosidadePatrimonial?.indiceOciosidadePercentual ?? 0}% (${data.ociosidadePatrimonial?.horasOciosasSemana ?? 0}h/sem)`, getRecomendacaoCaeLabel(data.ociosidadePatrimonial?.recomendacaoCae ?? 'N/A')],
      ],
      headStyles: { fillColor: primaryColor, textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 8.5, cellPadding: 2.5 },
      theme: 'grid',
    });

    // Numeração de páginas no rodapé
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `Página ${i} de ${totalPages} — Sistema de Gestão Paroquial`,
        105,
        290,
        { align: 'center' }
      );
    }

    doc.save(filename);
    return true;
  } catch {
    return false;
  }
};

/**
 * Gera um documento Microsoft Word (.docx) nativo formatado com tabelas e cabeçalhos estilizados.
 */
