import React from 'react';
import { SvgIcon, type SvgIconProps } from '@mui/material';

/**
 * Dalmática / busto clerical com estola diaconal a tiracolo (do ombro esquerdo ao lado direito),
 * símbolo próprio do Diaconato (1º grau do Sacramento da Ordem).
 */
const EstolaDiaconalIcon: React.FC<SvgIconProps> = (props) => (
  <SvgIcon {...props} viewBox="0 0 24 24">
    <circle cx="12" cy="6" r="3.5" />
    <path d="M8.8 11.5H16c2.4 0 4 1.6 4 4v3.7L8.8 11.5Z" />
    <path d="M6.3 12.6L16.8 21H5a1 1 0 0 1-1-1v-3.7c0-1.6.9-3 2.3-3.7Z" />
  </SvgIcon>
);

export default EstolaDiaconalIcon;
