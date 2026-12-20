import ProjectIcon from '@mui/icons-material/Assignment';
import ListIcon from '@mui/icons-material/FormatListBulleted';
import WarningIcon from '@mui/icons-material/Warning';
import { alpha, Box, Card, Grid, LinearProgress, Stack, Typography } from '@mui/material';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import { getProjetoStatusMeta, type ProjetoStatus } from '@/shared/utils/statusMeta/projetoStatus';
import type { ProjectDetail } from '@/shared/domain/types/types';

interface RelatoriosProjetosSectionProps {
  projetos: ProjectDetail[];
  statusBreakdown: { status: string; count: number }[];
}

/** Seção de acompanhamento de projetos ativos e status nos relatórios gerenciais. */
export const RelatoriosProjetosSection = ({
  projetos,
  statusBreakdown,
}: RelatoriosProjetosSectionProps) => (
  <Grid container spacing={3} sx={{ mt: 1 }}>
    <Grid size={{ xs: 12 }}>
      <Card elevation={0} sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ProjectIcon sx={{ color: 'primary.main', fontSize: 20 }} />
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
              Acompanhamento de Projetos Ativos & Status
            </Typography>
          </Box>

          {statusBreakdown.length > 0 && (
            <Stack direction="row" spacing={1}>
              {statusBreakdown.map((b) => (
                <StatusIcon
                  key={b.status}
                  label={`${b.status}: ${b.count}`}
                  color="primary"
                  icon={<ListIcon />}
                  tooltip={`${b.count} projeto(s) com status ${b.status}`}
                  sx={{ fontWeight: 600 }}
                />
              ))}
            </Stack>
          )}
        </Box>

        {projetos.length > 0 ? (
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            {projetos.map((proj) => (
              <Grid key={proj.nome} size={{ xs: 12, md: 6 }}>
                <Box
                  sx={{
                    p: 2.25,
                    border: '1px solid',
                    borderColor: proj.emRisco ? 'error.light' : 'divider',
                    bgcolor: proj.emRisco ? (theme) => alpha(theme.palette.error.main, 0.08) : 'background.paper',
                    borderRadius: 1.5,
                    height: '100%',
                    boxSizing: 'border-box',
                    position: 'relative',
                    overflow: 'hidden',
                    '&::before': proj.emRisco
                      ? {
                          content: '""',
                          position: 'absolute',
                          left: 0,
                          top: 0,
                          bottom: 0,
                          width: '4px',
                          backgroundColor: 'error.main',
                        }
                      : undefined,
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main' }}>
                      {proj.nome}
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      {proj.emRisco && (
                        <StatusIcon
                          icon={<WarningIcon />}
                          label="Em Risco"
                          color="error"
                          tooltip="Projeto com prazo ou entrega em risco"
                        />
                      )}
                      <StatusIcon
                        {...getProjetoStatusMeta(proj.status as ProjetoStatus)}
                        size="small"
                        sx={{ height: 22, fontSize: '0.7rem' }}
                      />
                    </Stack>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.8 }}>
                    <Typography variant="caption" color="text.secondary">
                      Eventos: {proj.eventosRealizados} / {proj.totalEventos} realizados
                    </Typography>
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>
                      {Math.round(proj.percentualTempoDecorrido)}% tempo decorrido
                    </Typography>
                  </Box>

                  <LinearProgress
                    variant="determinate"
                    value={Math.min(100, Math.max(0, proj.percentualTempoDecorrido))}
                    sx={{
                      height: 8,
                      bgcolor: 'grey.300',
                      '& .MuiLinearProgress-bar': {
                        bgcolor: proj.emRisco ? 'error.main' : 'primary.main',
                      },
                    }}
                  />

                  {proj.envolvidos && proj.envolvidos.length > 0 && (
                    <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5 }}>
                        Envolvidos:
                      </Typography>
                      {proj.envolvidos.map((env) => (
                        <StatusIcon
                          key={env}
                          color="default"
                          icon={<ListIcon />}
                          label={env}
                          tooltip="Envolvido no projeto"
                        />
                      ))}
                    </Box>
                  )}
                </Box>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Box sx={{ py: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
            <ProjectIcon sx={{ fontSize: 36, color: 'action.disabled' }} />
            <Typography variant="body2" color="text.secondary">
              Nenhum projeto ativo no momento.
            </Typography>
          </Box>
        )}
      </Card>
    </Grid>
  </Grid>
);
