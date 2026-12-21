import React from 'react';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PauseCircleIcon from '@mui/icons-material/PauseCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import FiberNewIcon from '@mui/icons-material/FiberNew';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import UndoIcon from '@mui/icons-material/Undo';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import type { ChipProps, SvgIconProps } from '@mui/material';
import type {
  MeioDevolucao,
  SituacaoAssiduidade,
  StatusDevolucao,
  StatusDizimista,
  StatusEntregaSorteio,
  TipoDevolucao,
} from '@/contextos/dizimo/domain/dizimo';

export interface DizimoStatusMeta {
  label: string;
  color: ChipProps['color'];
  icon: React.ReactElement<SvgIconProps>;
  tooltip: string;
}

const STATUS_DIZIMISTA: Record<StatusDizimista, DizimoStatusMeta> = {
  ATIVO: { label: 'Ativo', color: 'success', icon: React.createElement(CheckCircleIcon), tooltip: 'Cadastro de dizimista ativo' },
  PAUSADO: { label: 'Pausado', color: 'warning', icon: React.createElement(PauseCircleIcon), tooltip: 'Contribuição temporariamente pausada a pedido do fiel' },
  ENCERRADO: { label: 'Encerrado', color: 'default', icon: React.createElement(CancelIcon), tooltip: 'Vínculo de dizimista encerrado' },
};

const SITUACAO_ASSIDUIDADE: Record<SituacaoAssiduidade, DizimoStatusMeta> = {
  ASSIDUO: { label: 'Assíduo', color: 'success', icon: React.createElement(CheckCircleIcon), tooltip: 'Devoluções regulares nos últimos 6 meses (≥ 80%)' },
  IRREGULAR: { label: 'Irregular', color: 'warning', icon: React.createElement(HourglassEmptyIcon), tooltip: 'Devoluções entre 40% e 79% dos meses elegíveis' },
  SEM_DEVOLUCAO_RECENTE: { label: 'Atenção pastoral', color: 'info', icon: React.createElement(WarningAmberIcon), tooltip: 'Sugestão de contato fraterno e acolhedor (CNBB Doc. 106)' },
  NOVO: { label: 'Novo', color: 'primary', icon: React.createElement(FiberNewIcon), tooltip: 'Adesão recente na competência atual' },
};

const STATUS_DEVOLUCAO: Record<StatusDevolucao, DizimoStatusMeta> = {
  CONFIRMADA: { label: 'Confirmada', color: 'success', icon: React.createElement(CheckCircleIcon), tooltip: 'Devolução contabilizada no caixa paroquial' },
  ESTORNADA: { label: 'Estornada', color: 'error', icon: React.createElement(UndoIcon), tooltip: 'Lançamento estornado formalmente (Cân. 1284)' },
};

const STATUS_ENTREGA: Record<StatusEntregaSorteio, DizimoStatusMeta> = {
  PENDENTE_ENTREGA: { label: 'Pendente entrega', color: 'warning', icon: React.createElement(CardGiftcardIcon), tooltip: 'Lembrança sorteada aguardando retirada/entrega' },
  ENTREGUE: { label: 'Entregue', color: 'success', icon: React.createElement(CheckCircleIcon), tooltip: 'Lembrança entregue ao dizimista sorteado' },
};

export const TIPO_DEVOLUCAO_LABELS: Record<TipoDevolucao, string> = {
  MENSAL: 'Mensal',
  DECIMO_TERCEIRO: '13º / Gratidão',
  OFERTA_EXTRA: 'Oferta Extra',
};

export const MEIO_DEVOLUCAO_LABELS: Record<MeioDevolucao, string> = {
  PIX: 'PIX',
  DINHEIRO: 'Dinheiro',
  TRANSFERENCIA: 'Transferência',
  CARTAO_DEBITO: 'Cartão de Débito',
  CHEQUE: 'Cheque',
  ENVELOPE: 'Envelope',
};

export const getStatusDizimistaMeta = (status: StatusDizimista): DizimoStatusMeta => STATUS_DIZIMISTA[status];
export const getSituacaoAssiduidadeMeta = (situacao: SituacaoAssiduidade): DizimoStatusMeta => SITUACAO_ASSIDUIDADE[situacao];
export const getStatusDevolucaoMeta = (status: StatusDevolucao): DizimoStatusMeta => STATUS_DEVOLUCAO[status];
export const getStatusEntregaMeta = (status: StatusEntregaSorteio): DizimoStatusMeta => STATUS_ENTREGA[status];
