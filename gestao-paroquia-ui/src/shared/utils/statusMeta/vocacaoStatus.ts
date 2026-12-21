import React from 'react';
import PersonIcon from '@mui/icons-material/Person';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import CruzPastoralIcon from '@/shared/presentation/components/icons/CruzPastoralIcon';
import EstolaDiaconalIcon from '@/shared/presentation/components/icons/EstolaDiaconalIcon';
import type { ChipProps, SvgIconProps } from '@mui/material';
import type { Vocacao } from '@/shared/domain/types/types';

export type { Vocacao };

interface VocacaoMeta {
  label: string;
  color: ChipProps['color'];
  icon: React.ReactElement<SvgIconProps>;
  tooltip: string;
}

const VOCACAO_META: Record<Vocacao, VocacaoMeta> = {
  LEIGO: { label: 'Leigo(a)', color: 'default', icon: React.createElement(PersonIcon), tooltip: 'Leigo(a)' },
  CATECUMENO: { label: 'Catecúmeno(a)', color: 'info', icon: React.createElement(MenuBookIcon), tooltip: 'Catecúmeno(a) em iniciação cristã (Cân. 206)' },
  SACERDOTE: { label: 'Sacerdote', color: 'primary', icon: React.createElement(CruzPastoralIcon), tooltip: 'Sacerdote' },
  DIACONO: { label: 'Diácono', color: 'primary', icon: React.createElement(EstolaDiaconalIcon), tooltip: 'Diácono (Ministro sagrado ordenado)' },
  RELIGIOSO: { label: 'Religioso(a)', color: 'primary', icon: React.createElement(AutoStoriesIcon), tooltip: 'Religioso(a)' },
};

export const getVocacaoMeta = (vocacao: Vocacao): VocacaoMeta => VOCACAO_META[vocacao];
