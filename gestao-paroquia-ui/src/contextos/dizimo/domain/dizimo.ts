export type StatusDizimista = 'ATIVO' | 'PAUSADO' | 'ENCERRADO';
export type StatusDevolucao = 'CONFIRMADA' | 'ESTORNADA';
export type TipoDevolucao = 'MENSAL' | 'DECIMO_TERCEIRO' | 'OFERTA_EXTRA';
export type MeioDevolucao = 'PIX' | 'DINHEIRO' | 'TRANSFERENCIA' | 'CARTAO_DEBITO' | 'CHEQUE' | 'ENVELOPE';
export type SituacaoAssiduidade = 'NOVO' | 'ASSIDUO' | 'IRREGULAR' | 'SEM_DEVOLUCAO_RECENTE';
export type CriterioElegibilidadeSorteio = 'COM_DEVOLUCAO_NA_COMPETENCIA' | 'TODOS_ATIVOS_AUTORIZADOS';
export type StatusEntregaSorteio = 'PENDENTE_ENTREGA' | 'ENTREGUE';
export type TipoAniversario = 'NATALICIO' | 'MATRIMONIO';

export interface DizimistaResumo {
  id: string;
  fielId: string;
  codigoDizimista: string;
  nomeExibicao: string;
  nomeParaIntencao: string | null;
  unidadeTerritorialId: string;
  unidadeNome: string;
  dataAniversarioMatrimonio: string | null;
  dataNascimento: string | null;
  emailContato: string | null;
  celularContato: string | null;
  diaPreferencial: number | null;
  valorCompromisso: number | null;
  meioPreferencial: MeioDevolucao | null;
  status: StatusDizimista;
  dataAdesao: string;
  autorizarIntencaoAniversario: boolean;
  autorizarParticipacaoSorteio: boolean;
  permitirDivulgacaoAniversarioFiel: boolean;
  motivoStatus: string | null;
  devolveuNaCompetencia: boolean;
  mesesConsecutivosSemDevolucao: number;
  situacaoAssiduidade: SituacaoAssiduidade;
  incluiValoresFinanceiros: boolean;
}

export interface DevolucaoDizimo {
  id: string;
  dizimistaId: string;
  codigoDizimista: string;
  nomeDizimista: string;
  competencia: string;
  tipoDevolucao: TipoDevolucao;
  valor: number | null;
  dataDevolucao: string;
  meioPagamento: MeioDevolucao;
  unidadeTerritorialId: string;
  unidadeNome: string;
  numeroRecibo: string;
  status: StatusDevolucao;
  observacaoInterna: string | null;
  motivoEstorno: string | null;
  estornadoEmUtc: string | null;
  estornadoPor: string | null;
  podeEstornar: boolean;
}

export interface DizimistaDetalhe {
  dizimista: DizimistaResumo;
  historico12Meses: Record<string, boolean>;
  devolucoes: DevolucaoDizimo[];
}

export interface AssiduidadeResumo {
  competencia: string;
  totalAtivos: number;
  totalComDevolucao: number;
  totalSemDevolucao: number;
  totalAtencaoPastoral: number;
  percentualCobertura: number;
  totalValorConfirmado: number | null;
  itens: DizimistaResumo[];
}

export interface AniversarianteDizimo {
  dizimistaId: string;
  nomeExibicao: string;
  dia: number;
  mes: number;
  tipoAniversario: TipoAniversario;
  unidadeTerritorialId: string;
  unidadeNome: string;
}

export interface PreviaSorteio {
  competencia: string;
  criterioElegibilidade: CriterioElegibilidadeSorteio;
  excluirGanhadoresMeses: number;
  totalElegiveis: number;
  codigosElegiveis: string[];
}

export interface SorteioDizimo {
  id: string;
  competencia: string;
  unidadeTerritorialId: string | null;
  unidadeNome: string;
  descricaoPresente: string;
  criterioElegibilidade: CriterioElegibilidadeSorteio;
  excluirGanhadoresMeses: number;
  totalElegiveis: number;
  dizimistaGanhadorId: string;
  nomeGanhadorExibicao: string;
  statusEntrega: StatusEntregaSorteio;
  dataEntrega: string | null;
  entreguePor: string | null;
  observacaoEntrega: string | null;
  realizadoEmUtc: string;
  realizadoPor: string;
}

export interface TotalPorChave {
  chave: string;
  quantidade: number;
  valorTotal: number;
}

export interface EvolucaoMensal {
  competencia: string;
  quantidadeDevolucoes: number;
  contribuintesUnicos: number;
  valorConfirmado: number;
  valorEstornado: number;
}

export interface RelatorioSinteticoDizimo {
  ano: number;
  unidadeTerritorialId: string | null;
  unidadeNome: string;
  totalArrecadado: number;
  totalEstornado: number;
  totalDevolucoesConfirmadas: number;
  contribuintesUnicosNoAno: number;
  ticketMedio: number;
  evolucaoMensal: EvolucaoMensal[];
  porTipoDevolucao: TotalPorChave[];
  porMeioPagamento: TotalPorChave[];
  porComunidade: TotalPorChave[];
}

export interface AssiduidadePorComunidade {
  unidadeTerritorialId: string;
  unidadeNome: string;
  ativos: number;
  comDevolucao: number;
  semDevolucao: number;
  atencaoPastoral: number;
  percentualCobertura: number;
  valorRealizado: number;
  valorCompromissoEstimado: number;
}

export interface RelatorioGerencialDizimo {
  competencia: string;
  unidadeTerritorialId: string | null;
  unidadeNome: string;
  totalAtivos: number;
  totalPausados: number;
  totalEncerrados: number;
  novasAdesoesNoMes: number;
  taxaAssiduidadePercentual: number;
  totalRealizado: number;
  totalCompromissoEstimado: number;
  variacaoMesAnterior: number;
  variacaoAnoAnterior: number;
  ticketMedio: number;
  qtdAssiduos: number;
  qtdIrregulares: number;
  qtdSemDevolucaoRecente: number;
  qtdNovos: number;
  totalAniversariantesNoMes: number;
  totalSorteiosNoMes: number;
  totalLembrancasEntregues: number;
  porComunidade: AssiduidadePorComunidade[];
  porMeioPagamento: TotalPorChave[];
  atencaoPastoral: DizimistaResumo[];
}

export interface MeuDizimo {
  cadastrado: boolean;
  dizimista: DizimistaResumo | null;
  historico12Meses: Record<string, boolean>;
  devolucoes: DevolucaoDizimo[];
  resumoComunitario: RelatorioSinteticoDizimo;
}

export interface CadastrarDizimistaPayload {
  fielId: string;
  unidadeTerritorialId: string;
  nomeParaIntencao?: string | null;
  dataAniversarioMatrimonio?: string | null;
  diaPreferencial?: number | null;
  valorCompromisso?: number | null;
  meioPreferencial?: MeioDevolucao | null;
  dataAdesao?: string | null;
  consentimentoAceito: boolean;
  autorizarIntencaoAniversario: boolean;
  autorizarParticipacaoSorteio: boolean;
}

export interface AtualizarDizimistaPayload {
  unidadeTerritorialId: string;
  nomeParaIntencao?: string | null;
  dataAniversarioMatrimonio?: string | null;
  diaPreferencial?: number | null;
  valorCompromisso?: number | null;
  meioPreferencial?: MeioDevolucao | null;
  autorizarIntencaoAniversario: boolean;
  autorizarParticipacaoSorteio: boolean;
}

export interface RegistrarDevolucaoPayload {
  dizimistaId: string;
  competencia: string;
  tipoDevolucao: TipoDevolucao;
  valor: number;
  dataDevolucao?: string | null;
  meioPagamento: MeioDevolucao;
  unidadeTerritorialId?: string | null;
  observacaoInterna?: string | null;
}

export interface ExecutarSorteioPayload {
  competencia: string;
  unidadeTerritorialId?: string | null;
  descricaoPresente: string;
  criterioElegibilidade: CriterioElegibilidadeSorteio;
  excluirGanhadoresMeses: number;
}
