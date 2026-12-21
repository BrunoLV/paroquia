import React from 'react';
import { SvgIcon, type SvgIconProps } from '@mui/material';

/** Cruz pastoral latina — símbolo do Clero, do Presbitério e do Sacramento da Ordem. */
const CruzPastoralIcon: React.FC<SvgIconProps> = (props) => (
  <SvgIcon {...props} viewBox="0 0 24 24">
    <path d="M10.5 2.5h3v5H19v3h-5.5v11h-3v-11H5v-3h5.5v-5Z" />
  </SvgIcon>
);

export default CruzPastoralIcon;
