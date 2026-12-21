import type { ReactNode } from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';

export interface InfoFieldProps {
  label: string;
  value?: ReactNode;
  icon?: ReactNode;
}

/**
 * Campo canônico de exibição somente-leitura para fichas e modais de detalhe (DESIGN_SYSTEM.md §6.1).
 * Compartilhado em `shared/` para eliminar reimplementações locais e acoplamento cross-context.
 */
export const InfoField = ({ label, value, icon }: InfoFieldProps) => (
  <Paper
    variant="outlined"
    sx={{
      p: 1.5,
      borderRadius: 1.5,
      bgcolor: 'background.paper',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
    }}
  >
    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', mb: 0.5 }}>
      {icon && <Box sx={{ color: 'primary.main', display: 'flex', fontSize: 16 }}>{icon}</Box>}
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
        {label}
      </Typography>
    </Stack>
    <Typography variant="body2" sx={{ fontWeight: 500 }}>
      {value ?? '-'}
    </Typography>
  </Paper>
);

export default InfoField;
