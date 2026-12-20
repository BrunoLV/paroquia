export type AtivoCategoria =
  "ELETRONICO" | "MOBILIARIO" | "PARAMENTO" | "INFRAESTRUTURA";

export type AtivoStatus = "DISPONIVEL" | "RESERVADO" | "EM_MANUTENCAO";

/**
 * Bem patrimonial móvel da paróquia, pertencente de forma fixa a uma unidade territorial.
 * Após o cadastro, apenas `descricao` é editável (imutabilidade estrutural). O uso temporário
 * do bem é feito pelo módulo de Reservas; o descarte é exclusão lógica (`deletedAt`).
 */
export interface AtivoPatrimonial {
  id: string;
  nome: string;
  /** Código de tombamento patrimonial gerado pelo sistema (padrão PAT-AAAA-NNNN); imutável. */
  codigoTombamento: string;
  descricao?: string | null;
  /** Tipo do bem: eletrônico, mobiliário, paramento litúrgico ou infraestrutura. */
  categoria: AtivoCategoria;
  status: AtivoStatus;
  /** Elegível para reserva no módulo de Reservas; imutável após o cadastro. */
  isReservavel: boolean;
  organizacaoId: string;
  dataAquisicao: string;
  valorAquisicao: number;
  cadastradoPorId?: string | null;
  criadoEmUtc: string;
  atualizadoEmUtc: string;
}

/** Payload de cadastro de um novo {@link AtivoPatrimonial}. */
export interface CadastrarAtivoPayload {
  nome: string;
  descricao?: string | null;
  categoria: AtivoCategoria;
  organizacaoId: string;
  isReservavel: boolean;
  dataAquisicao: string;
  valorAquisicao: number;
}

/** Edição do ativo — apenas a descrição é mutável. */
export interface EditarDescricaoAtivoPayload {
  descricao?: string | null;
}

/** Envio de um ativo para manutenção por um período determinado. */
export interface EnviarManutencaoPayload {
  descricaoReparo: string;
  /** ISO-8601 (datetime). */
  dataInicio: string;
  /** ISO-8601 (datetime). */
  dataFimPrevista: string;
}

/** Registro de manutenção de um ativo. `dataFimReal` nula = manutenção em aberto. */
export interface AtivoManutencao {
  id: string;
  ativoId: string;
  descricaoReparo: string;
  dataInicio: string;
  dataFimPrevista: string;
  dataFimReal?: string | null;
  registradoPorId: string;
  criadoEmUtc: string;
}

/** Reserva que impede o envio de um ativo para manutenção no período consultado. */
export interface ReservaImpeditiva {
  reservaId: string;
  descricao: string;
  inicio: string;
  fim: string;
  status: string;
  solicitanteNome: string;
}

/** Métricas agregadas de ociosidade do acervo patrimonial. */
export interface MetricasOciosidade {
  totalAtivos: number;
  totalDisponiveis: number;
  totalReservados: number;
  totalEmManutencao: number;
  /** Proporção de bens DISPONIVEL (sem uso) sobre o total incorporado. */
  taxaOciosidade: number;
}

