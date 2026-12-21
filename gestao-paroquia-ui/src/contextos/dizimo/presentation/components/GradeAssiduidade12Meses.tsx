import { Box, Chip, Stack, Typography } from '@mui/material';

interface GradeAssiduidade12MesesProps {
  historico12Meses: Record<string, boolean>;
}

const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

const formatarRotulo = (competencia: string): string => {
  const [ano, mes] = competencia.split('-');
  const idx = Number(mes) - 1;
  return `${MESES[idx] ?? mes}/${(ano ?? '').slice(-2)}`;
};

/** Grade visual dos últimos 12 meses indicando presença de devolução mensal confirmada. */
export const GradeAssiduidade12Meses = ({ historico12Meses }: GradeAssiduidade12MesesProps) => {
  const entradas = Object.entries(historico12Meses);
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 1 }}>
        Assiduidade nos últimos 12 meses
      </Typography>
      <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap', gap: 0.75 }}>
        {entradas.map(([comp, devolveu]) => (
          <Chip
            key={comp}
            size="small"
            label={formatarRotulo(comp)}
            color={devolveu ? 'success' : 'default'}
            variant={devolveu ? 'filled' : 'outlined'}
            title={devolveu ? `${comp}: devolução confirmada` : `${comp}: sem devolução registrada`}
          />
        ))}
      </Stack>
    </Box>
  );
};
