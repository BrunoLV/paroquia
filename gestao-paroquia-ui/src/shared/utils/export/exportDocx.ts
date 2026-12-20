import { DashboardMetrics } from '@/shared/domain/types/types';
import { MetricasEstrategicasPainelResponse } from '@/contextos/painel/infrastructure/http/metricasTypes';
import {
  getAvaliacaoExecutivaLabel,
  getDiagnosticoPastoralLabel,
  getNivelDemandaLabel,
  getRecomendacaoCaeLabel,
  getStatusSlaLabel,
} from '../statusMeta/metricasEstrategicasLabels';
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

const createTableHeaderCell = (text: string): TableCell =>
  new TableCell({
    children: [new Paragraph({ children: [new TextRun({ text, bold: true })] })],
  });

export const generateWordDocument = async (
  metrics: DashboardMetrics,
  filename: string = 'relatorio-gerencial.docx'
): Promise<boolean> => {
  try {
    const doc = new Document({
      sections: [
        {
          properties: {},
          children: [
            new Paragraph({
              text: 'PARÓQUIA NOSSA SENHORA DE FÁTIMA',
              heading: HeadingLevel.HEADING_1,
              alignment: AlignmentType.CENTER,
              spacing: { after: 100 },
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: 'Relatório Gerencial & Operacional Paroquial',
                  bold: true,
                  size: 24,
                  color: '1A237E',
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Gerado em: ${new Date().toLocaleString('pt-BR')}`,
                  italics: true,
                  size: 18,
                  color: '666666',
                }),
              ],
              alignment: AlignmentType.RIGHT,
              spacing: { after: 300 },
            }),

            // 1. Resumo Geral
            new Paragraph({
              text: '1. Resumo Geral de Indicadores',
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 200, after: 100 },
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    createTableHeaderCell('Indicador'),
                    createTableHeaderCell('Valor'),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph('Total de Eventos no Mês / Período')] }),
                    new TableCell({ children: [new Paragraph(String(metrics.resumoGeral.totalEventosPeriodo))] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph('Projetos Pastorais Ativos')] }),
                    new TableCell({ children: [new Paragraph(String(metrics.resumoGeral.projetosAtivos))] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph('Solicitações Pendentes de Aprovação')] }),
                    new TableCell({ children: [new Paragraph(String(metrics.resumoGeral.solicitacoesPendentes))] }),
                  ],
                }),
              ],
            }),

            // 2. Distribuição de Eventos
            new Paragraph({
              text: '2. Distribuição de Eventos por Organização / Pastoral',
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 300, after: 100 },
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    createTableHeaderCell('Organização / Pastoral'),
                    createTableHeaderCell('Quantidade de Eventos'),
                  ],
                }),
                ...(metrics.eventosPorOrganizacao && metrics.eventosPorOrganizacao.length > 0
                  ? metrics.eventosPorOrganizacao.map(
                      (item) =>
                        new TableRow({
                          children: [
                            new TableCell({ children: [new Paragraph(item.organizacaoNome)] }),
                            new TableCell({ children: [new Paragraph(String(item.quantidadeEventos))] }),
                          ],
                        })
                    )
                  : [
                      new TableRow({
                        children: [
                          new TableCell({ children: [new Paragraph('Nenhuma organização registrada')] }),
                          new TableCell({ children: [new Paragraph('0')] }),
                        ],
                      }),
                    ]),
              ],
            }),

            // 3. Projetos Ativos
            new Paragraph({
              text: '3. Acompanhamento de Projetos Pastorais',
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 300, after: 100 },
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    createTableHeaderCell('Projeto'),
                    createTableHeaderCell('Status'),
                    createTableHeaderCell('Tempo Decorrido'),
                    createTableHeaderCell('Eventos (Realizados/Total)'),
                    createTableHeaderCell('Situação'),
                  ],
                }),
                ...(metrics.projetosAtivosDetalhes && metrics.projetosAtivosDetalhes.length > 0
                  ? metrics.projetosAtivosDetalhes.map(
                      (proj) =>
                        new TableRow({
                          children: [
                            new TableCell({ children: [new Paragraph(proj.nome)] }),
                            new TableCell({ children: [new Paragraph(proj.status || '-')] }),
                            new TableCell({ children: [new Paragraph(`${Math.round(proj.percentualTempoDecorrido)}%`)] }),
                            new TableCell({ children: [new Paragraph(`${proj.eventosRealizados} / ${proj.totalEventos}`)] }),
                            new TableCell({ children: [new Paragraph(proj.emRisco ? 'EM RISCO' : 'Normal')] }),
                          ],
                        })
                    )
                  : [
                      new TableRow({
                        children: [
                          new TableCell({ children: [new Paragraph('Nenhum projeto ativo')] }),
                          new TableCell({ children: [new Paragraph('-')] }),
                          new TableCell({ children: [new Paragraph('0%')] }),
                          new TableCell({ children: [new Paragraph('0/0')] }),
                          new TableCell({ children: [new Paragraph('Normal')] }),
                        ],
                      }),
                    ]),
              ],
            }),

            // 4. Lista de Atividades e Eventos no Período
            ...(metrics.eventosSemana && metrics.eventosSemana.length > 0
              ? [
                  new Paragraph({
                    text: '4. Lista de Atividades e Eventos no Período',
                    heading: HeadingLevel.HEADING_2,
                    spacing: { before: 300, after: 100 },
                  }),
                  new Table({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    rows: [
                      new TableRow({
                        children: [
                          createTableHeaderCell('Título do Evento'),
                          createTableHeaderCell('Organização'),
                          createTableHeaderCell('Local'),
                          createTableHeaderCell('Data / Horário'),
                        ],
                      }),
                      ...metrics.eventosSemana.map(
                        (ev) =>
                          new TableRow({
                            children: [
                              new TableCell({ children: [new Paragraph(ev.titulo)] }),
                              new TableCell({ children: [new Paragraph(ev.organizacaoNome || 'Paróquia')] }),
                              new TableCell({ children: [new Paragraph(ev.localNome || 'Sem Local')] }),
                              new TableCell({
                                children: [
                                  new Paragraph(
                                    ev.inicio
                                      ? new Date(ev.inicio).toLocaleString('pt-BR', {
                                          day: '2-digit',
                                          month: '2-digit',
                                          year: 'numeric',
                                          hour: '2-digit',
                                          minute: '2-digit',
                                        })
                                      : '-'
                                  ),
                                ],
                              }),
                            ],
                          })
                      ),
                    ],
                  }),
                ]
              : []),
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
    return true;
  } catch {
    return false;
  }
};

/**
 * Gera documento Word (.docx) nativo das Métricas Estratégicas & Preditivas.
 */
export const generateStrategicWordDocument = async (
  data: MetricasEstrategicasPainelResponse,
  filename: string = 'metricas-estrategicas.docx'
): Promise<boolean> => {
  try {
    const doc = new Document({
      sections: [
        {
          properties: {},
          children: [
            new Paragraph({
              text: 'PARÓQUIA NOSSA SENHORA DE FÁTIMA',
              heading: HeadingLevel.HEADING_1,
              alignment: AlignmentType.CENTER,
              spacing: { after: 100 },
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: 'Relatório Executivo — Métricas Estratégicas & Preditivas',
                  bold: true,
                  size: 24,
                  color: '1A237E',
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Gerado em: ${new Date().toLocaleString('pt-BR')}`,
                  italics: true,
                  size: 18,
                  color: '666666',
                }),
              ],
              alignment: AlignmentType.RIGHT,
              spacing: { after: 300 },
            }),

            // 1. Sazonalidade Litúrgica
            new Paragraph({
              text: '1. Sazonalidade Litúrgica (Predictive Analytics)',
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 200, after: 100 },
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    createTableHeaderCell('Ciclo Litúrgico'),
                    createTableHeaderCell('Fator Demanda'),
                    createTableHeaderCell('Histórico'),
                    createTableHeaderCell('Projeção'),
                    createTableHeaderCell('Nível Demanda'),
                  ],
                }),
                ...(data.sazonalidadeLiturgica
                  ? data.sazonalidadeLiturgica.map(
                      (s) =>
                        new TableRow({
                          children: [
                            new TableCell({ children: [new Paragraph(s.cicloNome)] }),
                            new TableCell({ children: [new Paragraph(`${s.fatorDemanda}x`)] }),
                            new TableCell({ children: [new Paragraph(String(s.quantidadeEventosHistoricos))] }),
                            new TableCell({ children: [new Paragraph(String(s.quantidadeEventosPrevistos))] }),
                            new TableCell({ children: [new Paragraph(getNivelDemandaLabel(s.nivelDemanda))] }),
                          ],
                        })
                    )
                  : []),
              ],
            }),

            // 2. Conclusão de Projetos & SLA
            new Paragraph({
              text: '2. Projetos Pastorais, SLA & Impacto Social',
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 300, after: 100 },
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    createTableHeaderCell('Indicador'),
                    createTableHeaderCell('Valor'),
                    createTableHeaderCell('Avaliação Executiva'),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph('Taxa de Conclusão de Projetos')] }),
                    new TableCell({ children: [new Paragraph(`${data.taxaProjetos?.taxaConclusaoPercentual ?? 0}% (${data.taxaProjetos?.projetosConcluidos ?? 0}/${data.taxaProjetos?.totalProjetos ?? 0})`)] }),
                    new TableCell({ children: [new Paragraph(getAvaliacaoExecutivaLabel(data.taxaProjetos?.avaliacaoExecutiva ?? 'N/A'))] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph('SLA Médio de Aprovação Pastoral')] }),
                    new TableCell({ children: [new Paragraph(`${data.slaDespacho?.tempoMedioAprovacaoHoras ?? 0}h (${data.slaDespacho?.percentualDentroSla ?? 0}% dentro do prazo)`)] }),
                    new TableCell({ children: [new Paragraph(getStatusSlaLabel(data.slaDespacho?.statusSla ?? 'N/A'))] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph('Coeficiente de Impacto Social (Caridade/Saída)')] }),
                    new TableCell({ children: [new Paragraph(`${data.impactoSocial?.coeficienteImpactoSocialPercentual ?? 0}% (${data.impactoSocial?.eventosSociaisCaridade ?? 0} sociais / ${data.impactoSocial?.reunioesInternas ?? 0} reuniões)`)] }),
                    new TableCell({ children: [new Paragraph(getDiagnosticoPastoralLabel(data.impactoSocial?.diagnosticoPastoral ?? 'N/A'))] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph('Ociosidade Patrimonial (Locais)')] }),
                    new TableCell({ children: [new Paragraph(`${data.ociosidadePatrimonial?.indiceOciosidadePercentual ?? 0}% (${data.ociosidadePatrimonial?.horasOciosasSemana ?? 0}h ociosas/sem)`)] }),
                    new TableCell({ children: [new Paragraph(getRecomendacaoCaeLabel(data.ociosidadePatrimonial?.recomendacaoCae ?? 'N/A'))] }),
                  ],
                }),
              ],
            }),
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
    return true;
  } catch {
    return false;
  }
};
