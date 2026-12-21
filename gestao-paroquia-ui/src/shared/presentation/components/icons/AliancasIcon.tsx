import React from 'react';
import { SvgIcon, type SvgIconProps } from '@mui/material';

/** Alianças entrelaçadas — símbolo do Sacramento do Matrimônio. */
const AliancasIcon: React.FC<SvgIconProps> = (props) => (
  <SvgIcon {...props} viewBox="0 0 24 24">
    <path
      fillRule="evenodd"
      d="M8.5 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm0 2.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM15.5 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm0 2.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"
    />
  </SvgIcon>
);

export default AliancasIcon;
