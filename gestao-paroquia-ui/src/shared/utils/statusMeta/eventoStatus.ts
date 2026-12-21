import React from 'react';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import EditNoteIcon from '@mui/icons-material/EditNote';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import ErrorIcon from '@mui/icons-material/Error';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import HelpIcon from '@mui/icons-material/Help';
import type { ChipProps, SvgIconProps } from '@mui/material';

interface EventoStatusMeta {
  label: string;
  color: ChipProps['color'];
  icon: React.ReactElement<SvgIconProps>;
  tooltip: string;
}

const DEFAULT_META: EventoStatusMeta = { label: 'Desconhecido', color: 'default', icon: React.createElement(HelpIcon), tooltip: 'Status não reconhecido' };

/** `status` do evento é string solta no contrato (types.ts) — sem enum enumerado, fallback neutro para valores desconhecidos. */
export const getEventoStatusMeta = (status: string): EventoStatusMeta => {
  switch (status.toUpperCase()) {
    case 'CONFIRMADO':
      return { label: 'Confirmado', color: 'success', icon: React.createElement(CheckCircleIcon), tooltip: 'Evento confirmado' };
    case 'ADICIONADO_EXTRA':
      return { label: 'Adicionado Extra', color: 'secondary', icon: React.createElement(AddCircleIcon), tooltip: 'Evento extra adicionado à agenda' };
    case 'RASCUNHO':
      return { label: 'Rascunho', color: 'warning', icon: React.createElement(EditNoteIcon), tooltip: 'Evento em rascunho' };
    case 'FALHA_EXECUCAO':
      return { label: 'Falha na Execução', color: 'error', icon: React.createElement(ErrorIcon), tooltip: 'Falha na execução ou colisão de recursos' };
    case 'PENDENTE_APROVACAO':
      return { label: 'Pendente Aprovação', color: 'warning', icon: React.createElement(HourglassEmptyIcon), tooltip: 'Aguardando deliberação de aprovação' };
    case 'CANCELADO':
      return { label: 'Cancelado', color: 'error', icon: React.createElement(EventBusyIcon), tooltip: 'Evento cancelado' };
    default:
      return DEFAULT_META;
  }
};
