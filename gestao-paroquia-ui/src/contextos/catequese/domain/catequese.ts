import type { SacramentoDeclarado } from '@/shared/domain/types/fiel';
export type ModalidadeCatequese = 'INFANTIL_EUCARISTIA' | 'PERSEVERANCA' | 'CRISMA_JOVENS' | 'ADULTOS_IVC';
export type ModeloItinerario = 'IVC_RICA' | 'PLANEJAMENTO_PROPRIO';
export type StatusPlanoCatequese = 'RASCUNHO' | 'VIGENTE' | 'ENCERRADO' | 'ARQUIVADO';
export type TempoCatecumenal = 'PRE_CATECUMENATO' | 'CATECUMENATO' | 'PURIFICACAO_ILUMINACAO' | 'MISTAGOGIA';
export type TarefaCatequese = 'CONHECIMENTO_FE' | 'EDUCACAO_LITURGICA' | 'FORMACAO_MORAL' | 'ENSINAR_ORAR' | 'EDUCACAO_VIDA_COMUNITARIA' | 'INICIACAO_MISSAO';
export type TipoMaterialDidatico = 'LIVRO_CATEQUIZANDO' | 'MANUAL_CATEQUISTA' | 'BIBLIA_CATECISMO' | 'SUBSIDIO_FAMILIA' | 'APOSTILA_PAROQUIAL' | 'OUTRO';
export type StatusTurmaCatequese = 'PLANEJADA' | 'INSCRICOES_ABERTAS' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'CANCELADA';
export type QualificacaoCatequista = 'MEMBRO_PASTORAL_CATEQUESE' | 'MINISTRO_CATEQUISTA';
export type TipoEventoTurma = 'ENCONTRO_REGULAR' | 'ENCONTRO_FAMILIAS' | 'RETIRO' | 'EVENTO_EXTRA';
export type StatusEncontroTurma = 'AGENDADO' | 'REALIZADO' | 'CANCELADO';
export type StatusCoberturaConteudo = 'TRABALHADO' | 'ADAPTADO' | 'DISPENSADO';
export type StatusPresencaEncontro = 'PRESENTE' | 'AUSENTE' | 'JUSTIFICADA';
export type CondicaoCatecumenal = 'CATECUMENO' | 'BATIZADO_EM_INICIACAO';
export type StatusInscricaoCatequese =
  | 'FILA_ESPERA'
  | 'INSCRITA'
  | 'EM_DISCERNIMENTO_ADMISSAO_TARDIA'
  | 'EM_CAMINHADA'
  | 'PRONTO_CELEBRACAO'
  | 'PRORROGAR_CAMINHADA'
  | 'TRANSFERIDA_TURMA'
  | 'CONCLUIDA'
  | 'DESLIGADA';
export type TipoCelebracaoCatequese =
  | 'BATISMO'
  | 'PRIMEIRA_EUCARISTIA'
  | 'CONFIRMACAO'
  | 'CELEBRACAO_PENITENCIA_COMUNITARIA'
  | 'RITO_ADMISSAO'
  | 'ENTREGA_CREDO'
  | 'ENTREGA_PAI_NOSSO'
  | 'ESCRUTINIO'
  | 'ENVIO_MISTAGOGICO';
export type StatusCelebracaoCatequese = 'PLANEJADA' | 'CONFIRMADA' | 'REALIZADA' | 'CANCELADA';

export interface ContextoAcessoCatequese {
  nivel: string;
  podeGerenciarPlanos: boolean;
  podeHomologarPlano: boolean;
  podeGerenciarMinistros: boolean;
  podeGerenciarItinerarios: boolean;
  podeGerenciarTurmas: boolean;
  podeGerenciarInscricoes: boolean;
  podeDecidirAdmissaoTardia: boolean;
  podeGerenciarCelebracoes: boolean;
  podeGerarRascunhosSacramentos: boolean;
  podeVerRelatorioGerencial: boolean;
  turmasDoCatequista: string[];
}

export interface PlanoCatequese {
  id: string;
  anoReferencia: number;
  unidadeTerritorialId: string | null;
  unidadeTerritorialNome: string;
  titulo: string;
  diretrizDiocesana: string | null;
  objetivosPastorais: string | null;
  planoFormacaoCatequistas: string | null;
  planoEncontrosFamilias: string | null;
  idadeMinimaInfantil: number;
  idadeMinimaCrisma: number;
  idadeMinimaAdultos: number;
  status: StatusPlanoCatequese;
  homologadoPor: string | null;
  homologadoEmUtc: string | null;
}

export interface SalvarPlanoPayload {
  anoReferencia: number;
  unidadeTerritorialId?: string | null;
  titulo: string;
  diretrizDiocesana?: string;
  objetivosPastorais?: string;
  planoFormacaoCatequistas?: string;
  planoEncontrosFamilias?: string;
  idadeMinimaInfantil: number;
  idadeMinimaCrisma: number;
  idadeMinimaAdultos: number;
}

export interface EncontroConteudo {
  id?: string;
  etapaId?: string;
  ordem: number;
  tema: string;
  tempoCatecumenal?: TempoCatecumenal | null;
  tarefaCatequese?: TarefaCatequese | null;
  referenciaBiblica?: string | null;
  objetivoPastoral?: string | null;
  atividadeFamilia?: string | null;
  ritoSugerido?: string | null;
}

export interface EtapaItinerario {
  id?: string;
  itinerarioId?: string;
  ordem: number;
  nome: string;
  tempoCatecumenal?: TempoCatecumenal | null;
  sacramentosAlvo?: string | null;
  descricao?: string | null;
  conteudos: EncontroConteudo[];
}

export interface MaterialDidaticoItinerario {
  id?: string;
  itinerarioId?: string;
  etapaId?: string | null;
  titulo: string;
  editora?: string | null;
  autorOrganizador?: string | null;
  edicaoIsbn?: string | null;
  tipoMaterial: TipoMaterialDidatico;
  observacao?: string | null;
}

export interface ItinerarioCatequetico {
  id: string;
  codigo: string;
  nome: string;
  modalidade: ModalidadeCatequese;
  modeloItinerario: ModeloItinerario;
  descricao?: string | null;
  ativo: boolean;
  etapas: EtapaItinerario[];
  materiais: MaterialDidaticoItinerario[];
}

export interface SalvarItinerarioPayload {
  codigo: string;
  nome: string;
  modalidade: ModalidadeCatequese;
  modeloItinerario: ModeloItinerario;
  descricao?: string;
  ativo: boolean;
  etapas: EtapaItinerario[];
  materiais: MaterialDidaticoItinerario[];
}

export interface MinistroCatequista {
  id: string;
  fielId: string;
  fielNome: string;
  dataInstituicao: string;
  dioceseInstituicao: string;
  referenciaDecreto?: string | null;
  termoProtecaoMenoresEm?: string | null;
  termoProtecaoMenoresValidoAte?: string | null;
  termoVigente: boolean;
  ativo: boolean;
}

export interface SalvarMinistroPayload {
  fielId: string;
  dataInstituicao: string;
  dioceseInstituicao: string;
  referenciaDecreto?: string;
  termoProtecaoMenoresEm?: string | null;
  termoProtecaoMenoresValidoAte?: string | null;
  ativo: boolean;
}

export interface CatequistaAlocado {
  id: string;
  fielId: string;
  fielNome: string;
  qualificacao: QualificacaoCatequista;
  papelNaTurma: string;
}

export interface TurmaCatequese {
  id: string;
  planoCatequeseId: string;
  itinerarioId: string | null;
  itinerarioNome: string | null;
  etapaItinerarioId: string | null;
  semItinerarioVinculado: boolean;
  unidadeTerritorialId: string;
  unidadeTerritorialNome: string;
  organizacaoId: string;
  localId: string | null;
  codigo: string;
  nome: string;
  modalidade: ModalidadeCatequese;
  modeloItinerario: ModeloItinerario;
  diaSemana: string | null;
  horarioInicio: string | null;
  horarioFim: string | null;
  dataInicio: string;
  dataFimPrevista: string | null;
  capacidadeVagas: number;
  totalInscritosAtivos: number;
  status: StatusTurmaCatequese;
  catequistas: CatequistaAlocado[];
}

export interface SalvarTurmaPayload {
  planoCatequeseId: string;
  itinerarioId?: string | null;
  etapaItinerarioId?: string | null;
  unidadeTerritorialId: string;
  organizacaoId: string;
  localId?: string | null;
  codigo: string;
  nome: string;
  modalidade: ModalidadeCatequese;
  modeloItinerario: ModeloItinerario;
  diaSemana?: string | null;
  horarioInicio?: string | null;
  horarioFim?: string | null;
  dataInicio: string;
  dataFimPrevista?: string | null;
  capacidadeVagas: number;
  status: StatusTurmaCatequese;
}

export interface ResultadoAlocacaoCatequista {
  turma: TurmaCatequese;
  alerta: string | null;
}

export interface EncontroTurma {
  id: string;
  turmaId: string;
  tipoEventoTurma: TipoEventoTurma;
  titulo: string;
  descricao: string | null;
  dataHoraInicioUtc: string;
  dataHoraFimUtc: string;
  localId: string | null;
  ativoIds: string[];
  eventoCalendarioId: string | null;
  encontroConteudoId: string | null;
  status: StatusEncontroTurma;
  statusCalendario: string | null;
  mensagemCalendario: string | null;
}

export interface AgendarEncontroPayload {
  tipoEventoTurma: TipoEventoTurma;
  titulo: string;
  descricao?: string;
  dataHoraInicioUtc: string;
  dataHoraFimUtc: string;
  localId?: string | null;
  ativoIds: string[];
  encontroConteudoId?: string | null;
  repeticoesSemanais: number;
}

export interface ConteudoTrabalhado {
  encontroConteudoId: string;
  statusCobertura: StatusCoberturaConteudo;
  nota?: string | null;
}

export interface PresencaView {
  inscricaoId: string;
  catequizandoNome: string;
  statusPresenca: StatusPresencaEncontro;
}

export interface DiarioBordo {
  id: string;
  turmaId: string;
  encontroTurmaId: string | null;
  dataAtividade: string;
  tituloAtividade: string;
  resumoAtividades: string;
  materiaisUtilizados: string | null;
  encaminhamentosProximoEncontro: string | null;
  observacoesPastorais: string | null;
  conteudosTrabalhados: ConteudoTrabalhado[];
  presencas: PresencaView[];
}

export interface RegistrarDiarioPayload {
  encontroTurmaId?: string | null;
  dataAtividade: string;
  tituloAtividade: string;
  resumoAtividades: string;
  materiaisUtilizados?: string;
  encaminhamentosProximoEncontro?: string;
  observacoesPastorais?: string;
  conteudosTrabalhados: ConteudoTrabalhado[];
  presencas: { inscricaoId: string; statusPresenca: StatusPresencaEncontro }[];
}

export interface ResumoFrequencia {
  totalEncontros: number;
  presentes: number;
  justificadas: number;
  ausentes: number;
  percentualParticipacao: number;
  faltasConsecutivasAtuais: number;
  atencaoPastoral: boolean;
  motivoAtencao: string | null;
}

export interface InscricaoCatequese {
  id: string;
  turmaId: string | null;
  turmaNome: string | null;
  catequizandoFielId: string;
  catequizandoNome: string;
  modalidade: ModalidadeCatequese;
  unidadeTerritorialId: string;
  unidadeTerritorialNome: string;
  dataInscricao: string;
  jaBatizado: boolean;
  jaFezPrimeiraEucaristia: boolean;
  jaCrismado: boolean;
  condicaoCatecumenal: CondicaoCatecumenal;
  paroquiaBatismo: string | null;
  dioceseBatismo: string | null;
  responsavelNome: string | null;
  responsavelCpfMascarado: string | null;
  parentescoResponsavel: string | null;
  consentimentoLgpdAceito: boolean;
  necessidadeAdaptacaoPedagogica: string | null;
  observacaoAcompanhamento: string | null;
  admissaoTardia: boolean;
  motivoAdmissaoTardia: string | null;
  parecerDiscernimento: string | null;
  discernimentoDecididoPor: string | null;
  discernimentoDecididoEmUtc: string | null;
  status: StatusInscricaoCatequese;
  frequencia: ResumoFrequencia;
  /** Sacramentos declarados na inscrição e ainda não comprovados no cadastro do fiel. */
  pendenciasSacramentais: SacramentoDeclarado[];
}

export interface CriarInscricaoPayload {
  turmaId?: string | null;
  catequizandoFielId: string;
  modalidade: ModalidadeCatequese;
  unidadeTerritorialId: string;
  dataInscricao: string;
  jaBatizado: boolean;
  jaFezPrimeiraEucaristia: boolean;
  jaCrismado: boolean;
  condicaoCatecumenal: CondicaoCatecumenal;
  paroquiaBatismo?: string;
  dioceseBatismo?: string;
  livroBatismo?: string;
  folhaBatismo?: string;
  termoBatismo?: string;
  responsavelFielId?: string | null;
  responsavelNome?: string;
  responsavelCpf?: string;
  parentescoResponsavel?: string;
  consentimentoLgpdAceito: boolean;
  necessidadeAdaptacaoPedagogica?: string;
  observacaoAcompanhamento?: string;
  motivoAdmissaoTardia?: string;
}

export interface ParticipanteCelebracao {
  id: string;
  inscricaoId: string;
  catequizandoNome: string;
  padrinhoNome: string | null;
  padrinhoConfirmado: boolean;
  presenteNaCelebracao: boolean;
  assentoSacramentalId: string | null;
}

export interface CelebracaoCatequese {
  id: string;
  turmaId: string;
  turmaNome: string;
  tipoCelebracao: TipoCelebracaoCatequese;
  titulo: string;
  dataHoraInicioUtc: string;
  dataHoraFimUtc: string;
  unidadeTerritorialId: string;
  unidadeTerritorialNome: string;
  localId: string | null;
  ativoIds: string[];
  ministroClerigoId: string | null;
  eventoCalendarioId: string | null;
  observacoesLiturgicas: string | null;
  status: StatusCelebracaoCatequese;
  permiteGerarRascunhoAssento: boolean;
  participantes: ParticipanteCelebracao[];
}

export interface AgendarCelebracaoPayload {
  turmaId: string;
  tipoCelebracao: TipoCelebracaoCatequese;
  titulo: string;
  dataHoraInicioUtc: string;
  dataHoraFimUtc: string;
  unidadeTerritorialId: string;
  localId?: string | null;
  ativoIds: string[];
  ministroClerigoId?: string | null;
  observacoesLiturgicas?: string;
  participantes: {
    inscricaoId: string;
    padrinhoNome?: string;
    padrinhoConfirmado: boolean;
    presenteNaCelebracao: boolean;
  }[];
}

export interface ResultadoGeracaoRascunhos {
  agendamentoId: string;
  rascunhosGerados: number;
  assentoIds: string[];
}

export interface MinhaCatequese {
  inscricoes: InscricaoCatequese[];
  proximosEncontros: EncontroTurma[];
  celebracoes: CelebracaoCatequese[];
}

export interface ContagemRotulo {
  chave: string;
  rotulo: string;
  total: number;
}

export interface ResumoPorComunidadeCatequese {
  unidadeTerritorialId: string;
  unidadeTerritorialNome: string;
  totalTurmas: number;
  turmasSemItinerario: number;
  totalInscritosAtivos: number;
  totalCelebracoes: number;
}

export interface RelatorioSinteticoCatequese {
  ano: number;
  unidadeTerritorialId: string | null;
  totalTurmas: number;
  turmasEmAndamento: number;
  turmasSemItinerario: number;
  totalInscritosAtivos: number;
  totalCatequistasAlocados: number;
  totalCelebracoes: number;
  inscritosPorModalidade: ContagemRotulo[];
  turmasPorModelo: ContagemRotulo[];
  porComunidade: ResumoPorComunidadeCatequese[];
  celebracoesPorTipo: ContagemRotulo[];
}

export interface TurmaCoberturaItem {
  turmaId: string;
  codigo: string;
  nome: string;
  modalidade: string;
  unidadeTerritorialNome: string;
  semItinerarioVinculado: boolean;
  inscritosAtivos: number;
  capacidadeVagas: number;
  encontrosAgendados: number;
  registrosDiario: number;
  conteudosTrabalhados: number;
}

export interface AtencaoPastoralCatequeseItem {
  inscricaoId: string;
  catequizandoNome: string;
  turmaNome: string;
  unidadeTerritorialNome: string;
  totalEncontros: number;
  faltasConsecutivasAtuais: number;
  percentualParticipacao: number;
  motivoAtencao: string;
}

export interface DiscernimentoPendenteItem {
  inscricaoId: string;
  catequizandoNome: string;
  turmaNome: string;
  unidadeTerritorialNome: string;
  dataInscricao: string;
  motivoAdmissaoTardia: string;
}

export interface CelebracaoRascunhosItem {
  celebracaoId: string;
  titulo: string;
  tipoCelebracao: string;
  turmaNome: string;
  dataCelebracao: string;
  totalParticipantes: number;
  rascunhosGerados: number;
}

export interface RelatorioGerencialCatequese {
  ano: number;
  unidadeTerritorialId: string | null;
  totalTurmasSemItinerario: number;
  totalDiscernimentosPendentes: number;
  totalAtencaoPastoral: number;
  totalRascunhosPendentes: number;
  turmas: TurmaCoberturaItem[];
  atencaoPastoral: AtencaoPastoralCatequeseItem[];
  discernimentosPendentes: DiscernimentoPendenteItem[];
  celebracoesSacramentais: CelebracaoRascunhosItem[];
}
