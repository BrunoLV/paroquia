import BusinessIcon from '@mui/icons-material/Business';
import CalendarIcon from '@mui/icons-material/CalendarToday';
import CancelIcon from '@mui/icons-material/Cancel';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import EditIcon from '@mui/icons-material/Edit';
import InfoIcon from '@mui/icons-material/Info';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import WarningIcon from '@mui/icons-material/Warning';
import {
  Alert,
  Box,
  CircularProgress,
  Divider,
  Drawer,
  Grid,
  LinearProgress,
  Paper,
  Typography,
} from '@mui/material';
import ActionButton from '@/shared/presentation/components/ActionButton';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import { getProjetoStatusMeta } from '@/shared/utils/statusMeta/projetoStatus';
import { Projeto } from '@/shared/domain/types/types';
import { ProjetoResumo } from '@/contextos/projeto/infrastructure/http/projetos';

interface ProjetoDetalheDrawerProps {
  project: Projeto | null;
  resumo: ProjetoResumo | null;
  isLoadingResumo: boolean;
  orgName: string;
  canManage: boolean;
  canTransition: boolean;
  formatDate: (isoStr: string | null) => string;
  onClose: () => void;
  onEdit: (project: Projeto) => void;
  onTransition: (type: 'INICIAR' | 'CONCLUIR' | 'CANCELAR') => void;
}

/** Painel lateral de detalhes e indicadores de execução de um projeto paroquial. */
export const ProjetoDetalheDrawer = ({
  project,
  resumo,
  isLoadingResumo,
  orgName,
  canManage,
  canTransition,
  formatDate,
  onClose,
  onEdit,
  onTransition,
}: ProjetoDetalheDrawerProps) => (
  <Drawer
    anchor="right"
    open={project !== null}
    onClose={onClose}
    sx={{
      '& .MuiDrawer-paper': { width: { xs: '100%', sm: 480, md: 540 }, p: 3, boxSizing: 'border-box' },
    }}
  >
    {project && (
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main', mb: 0.5 }}>
            Detalhes do Projeto
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Visão consolidada de dados e indicadores.
          </Typography>
        </Box>

        <Divider />

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box>
            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 700, display: 'block', mb: 0.5 }}>
              NOME
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>{project.nome}</Typography>
          </Box>

          {project.descricao && (
            <Box>
              <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 700, display: 'block', mb: 0.5 }}>
                DESCRIÇÃO
              </Typography>
              <Typography variant="body2">{project.descricao}</Typography>
            </Box>
          )}

          <Box sx={{ display: 'flex', gap: 3 }}>
            <Box>
              <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 700, display: 'block', mb: 0.5 }}>
                INÍCIO
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <CalendarIcon fontSize="small" color="action" sx={{ fontSize: '1rem' }} />
                <Typography variant="body2">{formatDate(project.inicio)}</Typography>
              </Box>
            </Box>
            <Box>
              <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 700, display: 'block', mb: 0.5 }}>
                TÉRMINO
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <CalendarIcon fontSize="small" color="action" sx={{ fontSize: '1rem' }} />
                <Typography variant="body2">{formatDate(project.fim)}</Typography>
              </Box>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 3 }}>
            <Box>
              <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 700, display: 'block', mb: 0.5 }}>
                RESPONSÁVEL
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <BusinessIcon fontSize="small" color="action" sx={{ fontSize: '1rem' }} />
                <Typography variant="body2">{orgName}</Typography>
              </Box>
            </Box>
            <Box>
              <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 700, display: 'block', mb: 0.5 }}>
                STATUS
              </Typography>
              <StatusIcon {...getProjetoStatusMeta(project.status)} variant="outlined" />
            </Box>
          </Box>
        </Box>

        <Divider />

        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', mb: 2 }}>
            Painel de Indicadores
          </Typography>

          {isLoadingResumo ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 5 }}>
              <CircularProgress size={30} />
            </Box>
          ) : resumo ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Saúde Temporal (Tempo Decorrido)
                  </Typography>
                  <Typography variant="body2" color="primary" sx={{ fontWeight: 700 }}>
                    {resumo.saudeTemporal.percentualTempoDecorrido.toFixed(1)}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(resumo.saudeTemporal.percentualTempoDecorrido, 100)}
                  color={resumo.saudeTemporal.emRisco ? 'error' : 'primary'}
                  sx={{ height: 8 }}
                />
                {resumo.saudeTemporal.emRisco && (
                  <Alert severity="warning" icon={<WarningIcon />} sx={{ mt: 1.5, py: 0.5 }}>
                    Projeto em risco: prazo apertado com pendências.
                  </Alert>
                )}
              </Box>

              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1.5 }}>
                  Status de Execução de Eventos
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 4 }}>
                    <Paper variant="outlined" sx={{ p: 1.5, textAlign: 'center' }}>
                      <Typography variant="caption" color="textSecondary" sx={{ display: 'block' }}>TOTAL</Typography>
                      <Typography variant="h5" sx={{ fontWeight: 700 }}>{resumo.statusExecucao.totalEventos}</Typography>
                    </Paper>
                  </Grid>
                  <Grid size={{ xs: 4 }}>
                    <Paper variant="outlined" sx={{ p: 1.5, textAlign: 'center', borderColor: 'success.light' }}>
                      <Typography variant="caption" color="success.main" sx={{ display: 'block' }}>REALIZADOS</Typography>
                      <Typography variant="h5" sx={{ fontWeight: 700, color: 'success.main' }}>
                        {resumo.statusExecucao.eventosRealizados}
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid size={{ xs: 4 }}>
                    <Paper variant="outlined" sx={{ p: 1.5, textAlign: 'center', borderColor: 'warning.light' }}>
                      <Typography variant="caption" color="warning.main" sx={{ display: 'block' }}>PENDENTES</Typography>
                      <Typography variant="h5" sx={{ fontWeight: 700, color: 'warning.main' }}>
                        {resumo.statusExecucao.eventosPendentes}
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </Box>

              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                  Mapa de Colaboração (Pastorais/Grupos)
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {resumo.mapaColaboracao.envolvidos.length === 0 ? (
                    <Typography variant="caption" color="textSecondary">
                      Nenhuma pastoral envolvida diretamente.
                    </Typography>
                  ) : (
                    resumo.mapaColaboracao.envolvidos.map((env) => (
                      <StatusIcon
                        key={env}
                        color="default"
                        icon={<InfoIcon />}
                        label={env}
                        tooltip="Pastoral/grupo envolvido no projeto"
                      />
                    ))
                  )}
                </Box>
              </Box>
            </Box>
          ) : (
            <Alert severity="error">Não foi possível carregar os indicadores do projeto.</Alert>
          )}
        </Box>

        <Divider />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, pt: 1 }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
            {canManage && project.status !== 'CANCELADO' && project.status !== 'CONCLUIDO' && (
              <ActionButton title="Editar" icon={<EditIcon />} color="primary" onClick={() => onEdit(project)} />
            )}
            {project.status === 'ABERTO' && canTransition && (
              <ActionButton title="Iniciar Projeto" icon={<PlayArrowIcon />} color="success" onClick={() => onTransition('INICIAR')} />
            )}
            {project.status === 'EM_ANDAMENTO' && canTransition && (
              <ActionButton title="Concluir Projeto" icon={<CheckCircleIcon />} color="primary" onClick={() => onTransition('CONCLUIR')} />
            )}
            {(project.status === 'ABERTO' || project.status === 'EM_ANDAMENTO') && canTransition && (
              <ActionButton title="Cancelar Projeto" icon={<CancelIcon />} color="error" onClick={() => onTransition('CANCELAR')} />
            )}
          </Box>
          <ActionButton title="Fechar" icon={<CloseIcon />} color="secondary" onClick={onClose} />
        </Box>
      </Box>
    )}
  </Drawer>
);
