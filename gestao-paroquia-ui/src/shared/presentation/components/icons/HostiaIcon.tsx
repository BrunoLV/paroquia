import React from 'react';
import { SvgIcon, type SvgIconProps } from '@mui/material';

/** Hóstia consagrada — disco sólido com cruz vazada (estilo Filled), símbolo da Eucaristia e do Sacrário. */
const HostiaIcon: React.FC<SvgIconProps> = (props) => (
  <SvgIcon {...props} viewBox="0 0 24 24">
    <path
      fillRule="evenodd"
      d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-1.1 4h2.2v3.9H17v2.2h-3.9V17h-2.2v-3.9H7v-2.2h3.9V7Z"
    />
  </SvgIcon>
);

export default HostiaIcon;
