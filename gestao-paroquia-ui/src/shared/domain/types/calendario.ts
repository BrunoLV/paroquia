import type { SetorPastoral } from './organizacao';

export interface Projeto {
  id: string;
  nome: string;
  descricao: string | null;
  inicio: string;
  fim: string;
  organizacaoResponsavelId: string;
  status: "ABERTO" | "EM_ANDAMENTO" | "CANCELADO" | "CONCLUIDO";
  /** Flag de UI: marca que o registro acabou de ser atualizado, para destacar/realçar na lista. */
  updated?: boolean;
}

export type CategoriaEvento =
  | "SOLENIDADE"
  | "PASTORAL"
  | "SOCIAL"
  | "LITURGICO"
  | "ADMINISTRATIVO"
  | "SACRAMENTAL"
  | "FORMATIVO"
  | "ASSISTENCIAL"
  | "MOVIMENTO";

export type TipoHorarioEvento =
  | 'PERSONALIZADO'
  | 'DIA_INTEIRO'
  | 'MADRUGADA'
  | 'MANHA'
  | 'TARDE'
  | 'NOITE';

export type FormatoEvento = 'PRESENCIAL' | 'ONLINE' | 'HIBRIDO';

export const FORMATO_EVENTO_LABELS: Record<FormatoEvento, string> = {
  PRESENCIAL: 'Presencial',
  ONLINE: 'Online / Remoto',
  HIBRIDO: 'Híbrido',
};

/**
 * Evento de calendário — a entidade mais conectada do domínio. Além dos dados básicos
 * de agendamento, carrega sinais opcionais de conflito de agenda (`estadoConflito`/
 * `motivoConflito`) e de aprovação pendente (`aprovacaoPendenteId` e campos relacionados),
 * populados pela UI (ver `src/api/eventos.ts` e `Calendario.tsx`) a partir de uma
 * `AprovacaoResponse` associada, para evitar uma segunda chamada à API.
 */
export interface Evento {
  id: string;
  titulo: string;
  descricao: string;
  categoria: CategoriaEvento | string;
  organizacaoResponsavelId: string;
  /** Projeto ao qual este evento pertence, ou `null` se for um evento avulso. */
  projetoId: string | null;
  nomeProjeto: string | null;
  localId: string | null;
  /** IDs de todos os espaços físicos vinculados ao evento (permite múltiplos locais). */
  localIds?: string[];
  inicio: string;
  fim: string;
  status: string;
  /** Formato de realização (Presencial, Online, Híbrido). */
  formato?: FormatoEvento;
  /** Formato de horário (Personalizado, Dia Inteiro, Madrugada, Manhã, Tarde, Noite). */
  tipoHorario?: TipoHorarioEvento;
  /** Turnos múltiplos selecionados para o evento (ex: Manhã e Noite). */
  periodos?: TipoHorarioEvento[];
  /** IDs dos membros/participantes convidados/vinculados ao evento. */
  participantes?: string[];
  /**
   * ID da série de recorrência à qual este evento pertence, ou `null`/ausente se não foi gerado
   * por uma regra de recorrência. A regra completa (frequência, dias, limite) não vem aqui —
   * busque separadamente via `getRecorrencia(eventoId)` (`GET /eventos/{id}/recorrencia`).
   */
  recorrenciaId?: string | null;
  /**
   * Nome de `EstadoConflitoAgenda` — hoje o único valor possível é `"PENDENTE"` — quando a
   * política de integridade do calendário detecta sobreposição de agenda no mesmo
   * espaço/período para este evento; `null` quando não há conflito detectado. A resolução
   * do conflito (aprovação/rejeição) é tratada pelo fluxo de aprovação, não por este campo.
   */
  estadoConflito: string | null;
  /** Descrição textual do conflito de agenda detectado; preenchido apenas quando `estadoConflito` não é `null`. */
  motivoConflito: string | null;
  adicionadoExtraJustificativa?: string | null;
  igrejaVinculoId?: string | null;
  /**
   * ID da solicitação de aprovação (`AprovacaoEntity`) criada quando uma alteração a este
   * evento foi desviada para o fluxo de aprovação em vez de ser aplicada de imediato
   * (o ator não tinha autoridade suficiente). Roda em PARALELO ao `status` efetivo do
   * evento — não é, em si, um valor de status. Ausente quando não há solicitação pendente.
   */
  aprovacaoPendenteId?: string;
  /** ID do usuário que fez a solicitação pendente referenciada por `aprovacaoPendenteId`. */
  solicitantePendenteId?: string;
  /** Tipo da solicitação pendente (ex: `CRIACAO_EVENTO`, `EDICAO_EVENTO`, `CANCELAMENTO`) — ver {@link AprovacaoResponse.tipoSolicitacao}. */
  tipoSolicitacaoPendente?: string;
  /** Mesmo valor de `tipoSolicitacaoPendente`, duplicado para uso onde a UI trata a solicitação como uma "ação" pendente sobre o evento. */
  tipoAcaoPendente?: string;
  /** Nível de prioridade da agenda (1=Solenidade, 2=Preceito, 3=Pastoral, 4=Movimento) */
  nivelPrioridade?: 1 | 2 | 3 | 4;
  /** Liberado pelo Conselho Pastoral Paroquial (CPP) para conflitos de agenda */
  autorizadoPeloCpp?: boolean;
  setorPastoral?: SetorPastoral | null;
  /** IDs dos ativos patrimoniais alocados para o evento */
  ativoIds?: string[];
}

/**
 * Payload para criação de um {@link Evento}. Pode resultar tanto na criação direta do
 * evento quanto no roteamento para o fluxo de aprovação, dependendo da autoridade do ator.
 */
export interface CreateEventoPayload {
  titulo: string;
  descricao?: string;
  categoria: string;
  organizacaoResponsavelId: string;
  projetoId?: string | null;
  localId?: string | null;
  /** Lista de múltiplos locais/espaços físicos alocados simultaneamente */
  localIds?: string[];
  inicio: string;
  fim: string;
  formato?: FormatoEvento;
  tipoHorario?: TipoHorarioEvento;
  periodos?: TipoHorarioEvento[];
  status?: string;
  participantes?: string[];
  adicionadoExtraJustificativa?: string | null;
  igrejaVinculoId?: string | null;
  /** Permite ao ator liberar/forçar a criação apesar de um conflito de agenda detectado (restrito a papéis com essa autoridade). */
  liberarConflitoAgenda?: boolean;
  /** IDs dos ativos patrimoniais alocados para o evento */
  ativoIds?: string[];
}

/**
 * Payload para edição de um {@link Evento} existente. Assim como na criação, a alteração
 * pode ser aplicada de imediato ou desviada para o fluxo de aprovação conforme a
 * autoridade do ator sobre o evento/organização.
 */
export interface UpdateEventoPayload {
  titulo?: string;
  descricao?: string;
  categoria?: string;
  inicio?: string;
  fim?: string;
  formato?: FormatoEvento;
  tipoHorario?: TipoHorarioEvento;
  periodos?: TipoHorarioEvento[];
  status?: string;
  adicionadoExtraJustificativa?: string | null;
  /** Motivo textual exigido ao transicionar `status` para cancelado. */
  canceladoMotivo?: string | null;
  organizacaoResponsavelId?: string;
  participantes?: string[];
  /** Escopo da edição quando o evento pertence a uma série recorrente: só esta ocorrência, esta e as futuras, ou toda a série. */
  escopoEdicao?: "SOMENTE_ESTE" | "ESTE_E_PROXIMOS" | "TODOS";
  projetoId?: string | null;
  localId?: string | null;
  /** Lista de múltiplos locais/espaços físicos alocados simultaneamente */
  localIds?: string[];
  igrejaVinculoId?: string | null;
  liberarConflitoAgenda?: boolean;
  /** IDs dos ativos patrimoniais alocados para o evento */
  ativoIds?: string[];
}

/**
 * Solicitação de aprovação de uma ação sobre um {@link Evento} (criação, edição, alteração
 * de horário, cancelamento, etc.) quando o ator que a originou não tinha autoridade
 * suficiente para aplicá-la diretamente. Consultada pela página de Aprovações e mesclada
 * em campos `*Pendente*` no objeto `Evento` exibido no calendário.
 */
export interface AprovacaoResponse {
  id: string;
  eventoId: string | null;
  tipoSolicitacao:
    | "CRIACAO_EVENTO"
    | "EDICAO_EVENTO"
    | "ALTERACAO_HORARIO"
    | "CANCELAMENTO"
    | "RECLASSIFICACAO"
    | "ALOCACAO_ATIVO_EMPRESTIMO"
    | "OUTRO"
    | "UNKNOWN_LEGACY";
  status: "PENDENTE" | "APROVADA" | "REPROVADA" | "FALHA_EXECUCAO";
  /** Papel exigido para decidir esta solicitação (ex: quem pode aprovar/reprovar), ou `null` se não restrito a um papel específico. */
  aprovadorPapel: string | null;
  criadoEmUtc: string;
  decididoEmUtc: string | null;
  solicitanteId: string;
  aprovadorId: string | null;
  /** Mensagem de erro quando a execução automática da ação aprovada falhou (`status` = `FALHA_EXECUCAO`). */
  mensagemErroExecucao: string | null;
  /** Natureza da falha de execução: 'NEGOCIO_CADASTRAL' (imutável, exige recadastro) ou 'SISTEMICA_APLICACAO' (permite reexecução). */
  tipoFalhaExecucao?: 'NEGOCIO_CADASTRAL' | 'SISTEMICA_APLICACAO' | null;
  /** Detalhe técnico da falha para troubleshooting e suporte. */
  detalheErroExecucao?: string | null;
  /** Payload JSON serializado com os dados da ação original (ex: campos do evento a criar/editar), reidratado na aprovação. */
  actionPayloadJson: string | null;
  /** Identificador da aprovação mestre agregadora em caso de série recorrente desmembrada */
  aprovacaoPaiId?: string | null;
  /** Compilação analítica de conflitos de local, ativos e agenda eclesial em JSON */
  conflitosJson?: string | null;
  /** Data da ocorrência no caso de item granular de recorrência */
  dataOcorrenciaUtc?: string | null;
  /** Justificativa formal do solicitante (mandatória para Secretário e ano fechado) */
  justificativa?: string | null;
  /** Total de ocorrências filhas vinculadas à solicitação mestre */
  totalOcorrenciasFilhas?: number | null;
}

export interface ConflitoEventoItem {
  tipo: 'LOCAL' | 'ATIVO' | 'AGENDA_ECLESIAL' | string;
  itemId?: string | null;
  itemNome?: string | null;
  eventoConflitanteId?: string | null;
  eventoConflitanteTitulo?: string | null;
  inicioOcupadoUtc?: string | null;
  fimOcupadoUtc?: string | null;
  solicitanteNome?: string | null;
  prioridadeExistente?: number | null;
  prioridadeSolicitada?: number | null;
  detalhe?: string | null;
}

/** Requisição para decidir (aprovar/reprovar) uma solicitação de aprovação pendente. */
export interface AprovacaoDecisionRequest {
  status: "APROVADA" | "REPROVADA";
  observacao?: string;
}

/** Resultado de uma decisão de aprovação, incluindo o desfecho da execução automática da ação quando aprovada. */
export interface AprovacaoDecisionResponse {
  id: string;
  status: string;
  /** Resultado da execução da ação aprovada sobre o evento; `null` quando a solicitação não envolveu execução automática (ex: foi reprovada). */
  actionExecution: {
    outcome: string;
    eventoId: string;
    eventStatus: string;
    errorCode: string | null;
  } | null;
}

export type AnoParoquialStatus = "EM_PLANEJAMENTO" | "FECHADO" | "CONCLUIDO";

/**
 * Ano paroquial — controla o ciclo de vida anual (planejamento, fechamento) que
 * habilita/bloqueia o provisionamento de solenidades e eventos para Matriz e Comunidades.
 */
export interface AnoParoquial {
  ano: number;
  status: AnoParoquialStatus;
  /** Data/hora em que o ano foi fechado; `null` enquanto ainda está em planejamento. */
  dataFechamentoUtc: string | null;
  updatedAt: string;
}

/**
 * Solicitação de aprovação de uma ação sobre um {@link Projeto} (criação ou cancelamento),
 * análoga à {@link AprovacaoResponse} de eventos, mas roteada pelo fluxo de aprovação de projetos.
 */
export interface ProjetoAprovacaoResponse {
  id: string;
  projetoId: string | null;
  tipoSolicitacao: "CRIACAO" | "CANCELAMENTO";
  status: "PENDENTE" | "APROVADA" | "REPROVADA";
  solicitanteId: string;
  criadoEmUtc: string;
  decididoEmUtc: string | null;
  actionPayloadJson: string | null;
  /** Quando `true`, o cancelamento do projeto arrasta consigo o cancelamento dos eventos vinculados a ele. */
  cancelarEventosVinculados: boolean;
}

/** Recorte temporal do filtro global do dashboard. */

export type TipoObservacao =
  | "NOTA"
  | "JUSTIFICATIVA"
  | "APROVACAO"
  | "REPROVACAO"
  | "CANCELAMENTO"
  | "AJUSTE_HORARIO";

/**
 * Anotação de auditoria/histórico registrada em um evento (nota livre, justificativa,
 * decisão de aprovação/reprovação, cancelamento ou ajuste de horário) — forma a trilha
 * de observações exibida no histórico do evento.
 */
export interface Observacao {
  id: string;
  eventoId: string;
  usuarioId: string;
  tipo: TipoObservacao;
  conteudo: string;
  criadoEmUtc: string;
}
/**
 * Nó da árvore renderizada pelo Organograma. Mistura nós de organização (paróquia,
 * organizações) com nós de membro/grupo — `type`/`subtype` distinguem o papel do nó
 * na árvore visual, que não é exatamente a mesma hierarquia de {@link Organizacao}.
 */
