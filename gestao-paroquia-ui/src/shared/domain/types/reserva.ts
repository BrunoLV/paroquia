export type TipoItemReserva = 'LOCAL' | 'ATIVO';

export type StatusReserva =
  | 'PENDENTE'
  | 'CONFIRMADA'
  | 'RETIRADO'
  | 'FINALIZADA'
  | 'CANCELADA'
  | 'EXPIRADA';

export interface ReservaDetalhe {
  id: string;
  tipoItem: TipoItemReserva;
  itemId: string;
  itemNome: string;
  dataHoraInicio: string;
  dataHoraFim: string;
  bufferMinutos: number;
  fimComBuffer: string;
  descricao: string;
  solicitanteId: string;
  solicitanteNome: string;
  pastoralMovimentoId: string;
  pastoralMovimentoNome: string;
  eventoId?: string | null;
  eventoTitulo?: string | null;
  grupoRecorrenciaId?: string | null;
  status: StatusReserva;
  aprovadorId?: string | null;
  aprovadorNome?: string | null;
  aprovadoEm?: string | null;
  motivoCancelamento?: string | null;
  canceladoPorId?: string | null;
  canceladoPorNome?: string | null;
  checkAvarias?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CriarReservaPayload {
  tipoItem: TipoItemReserva;
  itemId: string;
  dataHoraInicio: string;
  dataHoraFim: string;
  bufferMinutos?: number;
  descricao: string;
  pastoralMovimentoId: string;
}

export interface CriarReservaRecorrentePayload {
  tipoItem: TipoItemReserva;
  itemId: string;
  dataHoraInicio: string;
  dataHoraFim: string;
  bufferMinutos?: number;
  descricao: string;
  pastoralMovimentoId: string;
  tipoRecorrencia: 'SEMANAL' | 'QUINZENAL' | 'MENSAL';
  quantidadeOcorrencias: number;
}

export interface CancelarReservaPayload {
  motivo: string;
}

export interface DevolverAtivoPayload {
  checkAvarias: string;
}

export interface ReservaConflitoDetalhe {
  itemId?: string;
  itemNome?: string;
  tipoItem?: TipoItemReserva | string;
  dataHoraInicio?: string;
  fimComBuffer?: string;
  responsavelId?: string;
  responsavelNome?: string;
  motivo?: string;
  // Propriedades adicionais retornadas pelo backend
  tipoConflito?: string;
  recursoId?: string;
  recursoNome?: string;
  eventoConcorrenteId?: string;
  eventoConcorrenteTitulo?: string;
  inicioUtc?: string;
  fimUtc?: string;
  solicitanteOuResponsavel?: string;
  prioridadeConcorrente?: number;
  prioridadeSolicitada?: number;
  detalhe?: string;
  inicioOcupado?: string;
  fimOcupadoComBuffer?: string;
  solicitanteId?: string;
  solicitanteNome?: string;
  descricaoReserva?: string;
}

export interface ReservaMetricas {
  totalHoje: number;
  totalPendentes: number;
  totalEmUso: number;
  totalConflitosPrevenidos: number;
}

export interface DisponibilidadeSlot {
  inicio: string;
  fim: string;
  disponivel: boolean;
  reservaId?: string | null;
  descricao?: string | null;
}

