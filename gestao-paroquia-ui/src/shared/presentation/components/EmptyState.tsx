import type { ReactElement, ReactNode } from 'react';
import { Box, Stack, Typography, type SxProps, type Theme } from '@mui/material';

export interface EmptyStateProps {
  icon: ReactElement;
  title: string;
  description?: string;
  action?: ReactNode;
  sx?: SxProps<Theme>;
}

/**
 * Estado vazio canônico (DESIGN_SYSTEM.md §5): ícone contextual, título claro,
 * descrição orientativa e ação opcional para incentivar o próximo passo do usuário.
 */
const EmptyState = ({ icon, title, description, action, sx }: EmptyStateProps) => (
  <Stack
    spacing={1.5}
    sx={{
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      py: 5,
      px: 2,
      ...sx,
    }}
  >
    <Box
      aria-hidden="true"
      sx={{
        width: 56,
        height: 56,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: (theme) => theme.custom?.surfaceMuted ?? 'action.hover',
        color: 'text.secondary',
        '& > svg': { fontSize: 28 },
      }}
    >
      {icon}
    </Box>
    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
      {title}
    </Typography>
    {description && (
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420 }}>
        {description}
      </Typography>
    )}
    {action && <Box sx={{ pt: 0.5 }}>{action}</Box>}
  </Stack>
);

export default EmptyState;
