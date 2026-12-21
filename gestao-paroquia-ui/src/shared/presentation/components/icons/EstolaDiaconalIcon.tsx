import React from 'react';
import { SvgIcon, type SvgIconProps } from '@mui/material';

/** Estola diaconal diagonal — símbolo do Diaconato (1º grau do Sacramento da Ordem). */
const EstolaDiaconalIcon: React.FC<SvgIconProps> = (props) => (
  <SvgIcon {...props} viewBox="0 0 24 24">
    <path d="M5.5 2.5 9.5 2.5 18.5 16.5V21.5H14.5L5.5 7.5V2.5Zm10.7 12.1L12.7 9.1l-1.5 1.1 3.5 5.5 1.5-1.1Z" />
  </SvgIcon>
);

export default EstolaDiaconalIcon;
