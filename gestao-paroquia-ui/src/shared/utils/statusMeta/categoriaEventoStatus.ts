import React from 'react';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import HandshakeIcon from '@mui/icons-material/Handshake';
import GroupsIcon from '@mui/icons-material/Groups';
import ChurchIcon from '@mui/icons-material/Church';
import DescriptionIcon from '@mui/icons-material/Description';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import SchoolIcon from '@mui/icons-material/School';
import Diversity1Icon from '@mui/icons-material/Diversity1';
import HelpIcon from '@mui/icons-material/Help';
import type { ChipProps, SvgIconProps } from '@mui/material';
import type { CategoriaEvento } from '@/shared/domain/types/types';

export type { CategoriaEvento };

interface CategoriaEventoMeta {
  label: string;
  color: ChipProps['color'];
  icon: React.ReactElement<SvgIconProps>;
  tooltip: string;
}

const CATEGORIA_EVENTO_META: Record<CategoriaEvento, CategoriaEventoMeta> = {
  SOLENIDADE: { label: 'Solenidade', color: 'secondary', icon: React.createElement(AutoAwesomeIcon), tooltip: 'Solenidade' },
  PASTORAL: { label: 'Pastoral', color: 'success', icon: React.createElement(VolunteerActivismIcon), tooltip: 'Pastoral' },
  SOCIAL: { label: 'Social', color: 'warning', icon: React.createElement(GroupsIcon), tooltip: 'Social' },
  LITURGICO: { label: 'Litúrgico', color: 'secondary', icon: React.createElement(ChurchIcon), tooltip: 'Litúrgico' },
  ADMINISTRATIVO: { label: 'Administrativo', color: 'default', icon: React.createElement(DescriptionIcon), tooltip: 'Administrativo' },
  SACRAMENTAL: { label: 'Sacramental', color: 'info', icon: React.createElement(MenuBookIcon), tooltip: 'Sacramental' },
  FORMATIVO: { label: 'Formativo', color: 'primary', icon: React.createElement(SchoolIcon), tooltip: 'Formativo' },
  ASSISTENCIAL: { label: 'Assistencial', color: 'info', icon: React.createElement(HandshakeIcon), tooltip: 'Assistencial' },
  MOVIMENTO: { label: 'Movimento', color: 'primary', icon: React.createElement(Diversity1Icon), tooltip: 'Movimento' },
};

const DEFAULT_META: CategoriaEventoMeta = { label: 'Outro', color: 'default', icon: React.createElement(HelpIcon), tooltip: 'Categoria não classificada' };

export const getCategoriaEventoMeta = (categoria: string): CategoriaEventoMeta =>
  CATEGORIA_EVENTO_META[categoria as CategoriaEvento] ?? DEFAULT_META;
