import { DashboardMetrics } from '@/shared/domain/types/types';
import { MetricasEstrategicasPainelResponse } from '@/contextos/painel/infrastructure/http/metricasTypes';
import {
  getAvaliacaoExecutivaLabel,
  getDiagnosticoPastoralLabel,
  getNivelDemandaLabel,
  getNivelRiscoLabel,
  getRecomendacaoCaeLabel,
  getStatusSlaLabel,
} from '../statusMeta/metricasEstrategicasLabels';

export const generateMetricsCSV = (metrics: DashboardMetrics): string => {
  const lines: string[] = [];

  // Cabeçalho / UTF-8 BOM para garantir acentuação no Excel
  lines.push('RESUMO GERAL DE METRICAS');
  lines.push('Indicador,Valor');
  lines.push(`Total Eventos no Mes,${metrics.resumoGeral.totalEventosPeriodo}`);
  lines.push(`Projetos Ativos,${metrics.resumoGeral.projetosAtivos}`);
  lines.push(`Solicitacoes Pendentes,${metrics.resumoGeral.solicitacoesPendentes}`);
  lines.push('');

  // Distribuição de Eventos por Organização
  lines.push('DISTRIBUICAO DE EVENTOS POR ORGANIZACAO');
  lines.push('Organizacao,Quantidade de Eventos');
  if (metrics.eventosPorOrganizacao && metrics.eventosPorOrganizacao.length > 0) {
    metrics.eventosPorOrganizacao.forEach((item) => {
      lines.push(`"${item.organizacaoNome}",${item.quantidadeEventos}`);
    });
  } else {
    lines.push('Nenhuma organizacao registrada,0');
  }
  lines.push('');

  // Projetos Ativos
  lines.push('PROJETOS ATIVOS');
  lines.push('Nome do Projeto,Status,Percentual Concluido,Total Eventos,Eventos Realizados,Em Risco');
  if (metrics.projetosAtivosDetalhes && metrics.projetosAtivosDetalhes.length > 0) {
    metrics.projetosAtivosDetalhes.forEach((proj) => {
      const emRiscoText = proj.emRisco ? 'Sim' : 'Nao';
      lines.push(
        `"${proj.nome}",${proj.status},${proj.percentualTempoDecorrido}%,${proj.totalEventos},${proj.eventosRealizados},${emRiscoText}`
      );
    });
  } else {
    lines.push('Nenhum projeto ativo,N/A,0%,0,0,Nao');
  }

  return lines.join('\n');
};

/**
 * Converte o painel de métricas estratégicas em uma string CSV formatada.
 */
export const generateStrategicMetricsCSV = (data: MetricasEstrategicasPainelResponse): string => {
  const lines: string[] = [];

  lines.push('RELATORIO DE METRICAS ESTRATEGICAS E PREDITIVAS');
  lines.push('');

  // 1. Sazonalidade Litúrgica
  lines.push('1. SAZONALIDADE LITURGICA (PREDICTIVE ANALYTICS)');
  lines.push('Ciclo Liturgico,Fator Demanda,Eventos Historicos,Eventos Previstos,Nivel Demanda');
  if (data.sazonalidadeLiturgica && data.sazonalidadeLiturgica.length > 0) {
    data.sazonalidadeLiturgica.forEach((s) => {
      lines.push(`"${s.cicloNome}",${s.fatorDemanda}x,${s.quantidadeEventosHistoricos},${s.quantidadeEventosPrevistos},${getNivelDemandaLabel(s.nivelDemanda)}`);
    });
  }
  lines.push('');

  // 2. Taxa de Conclusão de Projetos
  lines.push('2. CONCLUSAO E ABANDONO DE PROJETOS (CPP/CAE)');
  lines.push('Indicador,Valor');
  lines.push(`Total Projetos,${data.taxaProjetos?.totalProjetos ?? 0}`);
  lines.push(`Projetos Concluidos,${data.taxaProjetos?.projetosConcluidos ?? 0}`);
  lines.push(`Projetos em Andamento,${data.taxaProjetos?.projetosEmAndamento ?? 0}`);
  lines.push(`Projetos Cancelados,${data.taxaProjetos?.projetosCancelados ?? 0}`);
  lines.push(`Taxa Conclusao %,${data.taxaProjetos?.taxaConclusaoPercentual ?? 0}%`);
  lines.push(`Taxa Abandono %,${data.taxaProjetos?.taxaAbandonoPercentual ?? 0}%`);
  lines.push(`Avaliacao Executiva,${getAvaliacaoExecutivaLabel(data.taxaProjetos?.avaliacaoExecutiva ?? 'N/A')}`);
  lines.push('');

  // 3. SLA de Despacho Pastoral
  lines.push('3. SLA DE DESPACHO PASTORAL');
  lines.push('Indicador,Valor');
  lines.push(`Tempo Medio Aprovacao (Horas),${data.slaDespacho?.tempoMedioAprovacaoHoras ?? 0}`);
  lines.push(`Meta SLA (Horas),${data.slaDespacho?.slaMetaHoras ?? 0}`);
  lines.push(`Percentual Dentro do SLA,${data.slaDespacho?.percentualDentroSla ?? 0}%`);
  lines.push(`Status SLA,${getStatusSlaLabel(data.slaDespacho?.statusSla ?? 'N/A')}`);
  lines.push('');

  // 4. Coeficiente de Impacto Social
  lines.push('4. COEFICIENTE DE IMPACTO SOCIAL (PASTORAL EM SAIDA)');
  lines.push('Indicador,Valor');
  lines.push(`Total Eventos Analisados,${data.impactoSocial?.totalEventos ?? 0}`);
  lines.push(`Eventos Sociais e Caridade,${data.impactoSocial?.eventosSociaisCaridade ?? 0}`);
  lines.push(`Reunioes Internas Burocraticas,${data.impactoSocial?.reunioesInternas ?? 0}`);
  lines.push(`Coeficiente de Acao Missionaria %,${data.impactoSocial?.coeficienteImpactoSocialPercentual ?? 0}%`);
  lines.push(`Diagnostico Pastoral,${getDiagnosticoPastoralLabel(data.impactoSocial?.diagnosticoPastoral ?? 'N/A')}`);
  lines.push('');

  // 5. Concorrência Interpastoral
  lines.push('5. CONCORRENCIA INTERPASTORAL');
  lines.push(`Conflitos Detectados,${data.concorrenciaInterpastoral?.totalConflitosDetectados ?? 0}`);
  lines.push(`Nivel de Risco,${getNivelRiscoLabel(data.concorrenciaInterpastoral?.nivelRiscoConcorrencia ?? 'BAIXO')}`);
  lines.push('');

  // 6. Ociosidade Patrimonial
  lines.push('6. OCIOSIDADE PATRIMONIAL (CAE)');
  lines.push('Indicador,Valor');
  lines.push(`Horas Ociosas por Semana,${data.ociosidadePatrimonial?.horasOciosasSemana ?? 0}`);
  lines.push(`Indice Ociosidade %,${data.ociosidadePatrimonial?.indiceOciosidadePercentual ?? 0}%`);
  lines.push(`Recomendacao CAE,${getRecomendacaoCaeLabel(data.ociosidadePatrimonial?.recomendacaoCae ?? 'N/A')}`);

  return lines.join('\n');
};

/**
 * Dispara o download de um conteúdo CSV no navegador.
 */
export const downloadCSV = (content: string, filename: string): void => {
  const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Gera um documento PDF vetorial estruturado com tabelas, cabeçalhos e numeração de páginas nativas.
 */
