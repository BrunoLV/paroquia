import React from 'react';
import { Stack } from '@mui/material';
import { DpoContatoSection } from './dpo/DpoContatoSection';
import { DpoIncidentesSection } from './dpo/DpoIncidentesSection';
import { DpoRipdSection } from './dpo/DpoRipdSection';
import { DpoRopaSection } from './dpo/DpoRopaSection';
import { DpoSolicitacoesSection } from './dpo/DpoSolicitacoesSection';

/** Aba de Privacidade e DPO (LGPD): orquestra contato, ROPA, RIPD, solicitações DSAR e incidentes. */
export const PrivacidadeDpoTab: React.FC = () => (
  <Stack spacing={4}>
    <DpoContatoSection />
    <DpoRopaSection />
    <DpoRipdSection />
    <DpoSolicitacoesSection />
    <DpoIncidentesSection />
  </Stack>
);
