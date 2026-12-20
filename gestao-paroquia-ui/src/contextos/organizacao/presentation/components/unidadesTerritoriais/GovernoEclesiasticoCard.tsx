import ChurchIcon from '@mui/icons-material/Church';
import { Card, CardContent, Grid, Skeleton, Stack, Typography } from '@mui/material';
import type { GovernoEclesiastico } from '@/shared/domain/types/types';
import { formatDateBr } from '@/shared/utils/masks';

interface GovernoEclesiasticoCardProps {
  governo?: GovernoEclesiastico | null;
  isLoading: boolean;
}

/** Card resumo da estrutura canônica de governo paroquial (Diocese, Pároco e Ereção). */
export const GovernoEclesiasticoCard = ({ governo, isLoading }: GovernoEclesiasticoCardProps) => (
  <Card variant="outlined" sx={{ borderRadius: 2 }}>
    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
        <ChurchIcon color="primary" fontSize="small" />
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
          Estrutura Canônica de Governo Paroquial
        </Typography>
      </Stack>

      {isLoading ? (
        <Skeleton height={80} />
      ) : governo ? (
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 600 }}>
              Diocese Circunscricional
            </Typography>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              {governo.dioceseNome || 'Diocese não identificada'}
            </Typography>
            {governo.bispoDiocesano && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                Bispo: {governo.bispoDiocesano}
              </Typography>
            )}
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 600 }}>
              Pároco (Administrador Canônico)
            </Typography>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              {governo.parocoNome || governo.parocoNomeEclesiastico || 'Pároco não vinculado'}
            </Typography>
            {governo.dataPosseParoco && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                Posse Canônica: {formatDateBr(governo.dataPosseParoco)}
              </Typography>
            )}
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 600 }}>
              Ereção e Instalação Paroquial
            </Typography>
            <Typography variant="body2">
              <strong>Decreto:</strong> {governo.decretoErecaoParoquia || 'Não registrado'}
            </Typography>
            {governo.dataInstalacaoParoquia && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                Instalada em: {formatDateBr(governo.dataInstalacaoParoquia)}
              </Typography>
            )}
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 600 }}>
              Registro Eclesiástico
            </Typography>
            <Typography variant="body2">
              <strong>Livro Tombo:</strong> {governo.livroTomboNumero || 'Não informado'}
            </Typography>
          </Grid>
        </Grid>
      ) : (
        <Typography variant="body2" color="text.secondary">
          O Governo Eclesiástico ainda não foi configurado para esta paróquia. Clique em &quot;Governo Eclesiástico&quot; para associar a Diocese e o Pároco.
        </Typography>
      )}
    </CardContent>
  </Card>
);
