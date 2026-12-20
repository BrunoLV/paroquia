import React from 'react';
import { Stack } from '@mui/material';
import { DpoContatoSection } from './dpo/DpoContatoSection';
import { DpoIncidentesSection } from './dpo/DpoIncidentesSection';
import { DpoRopaSection } from './dpo/DpoRopaSection';
import { DpoSolicitacoesSection } from './dpo/DpoSolicitacoesSection';

/** Aba de Privacidade e DPO (LGPD): orquestra contato, ROPA, solicitações DSAR e incidentes. */
export const PrivacidadeDpoTab: React.FC = () => (
  <Stack spacing={4}>
    <DpoContatoSection />
    <DpoRopaSection />
    <DpoSolicitacoesSection />
    <DpoIncidentesSection />
  </Stack>
);
