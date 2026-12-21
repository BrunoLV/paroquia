import React from 'react';
import {
  Alert,
  Box,
  Chip,
  Divider,
  Drawer,
  TextField,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import CancelIcon from '@mui/icons-material/Cancel';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined';
import ReplayIcon from '@mui/icons-material/Replay';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ActionButton from '@/shared/presentation/components/ActionButton';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import { AprovacaoResponse } from '@/shared/domain/types/types';
import {
  getFormatoEventoIcon,
  getFormatoEventoLabel,
} from '@/contextos/calendario/presentation/utils/formatoEventoUtils';
import {
  formatarHorarioEvento,
  obterLabelTurno,
} from '@/contextos/calendario/presentation/utils/horarioEventoUtils';
import { formatarResumoRecorrencia } from '@/contextos/calendario/presentation/utils/recorrenciaFormatUtils';
import {
  getAprovacaoStatusMeta,
  getAprovacaoTipoMeta,
} from '@/shared/utils/statusMeta/aprovacaoStatus';
import OcorrenciasRecorrenciaAprovacao from './OcorrenciasRecorrenciaAprovacao';
import PainelConflitosAprovacao from './PainelConflitosAprovacao';
import { parsePayload } from './aprovacaoUtils';

interface AprovacaoEventoDrawerProps {
  aprovacao: AprovacaoResponse | null;
  observacao: string;
  temConflitoRecurso: boolean;
  todasFilhasDecididas: boolean;
  isDecidindo: boolean;
  isDecidindoOcorrencia: boolean;
  isReexecutando: boolean;
  obterNomeLocal: (id: string) => string;
  obterNomeAtivo: (id: string) => string;
  onClose: () => void;
  onObservacaoChange: (value: string) => void;
  onDecidir: (id: string, status: 'APROVADA' | 'REPROVADA') => void;
  onDecidirOcorrencia: (id: string, status: 'APROVADA' | 'REPROVADA') => void;
  onReexecutar: (id: string) => void;
  onRecadastrar: () => void;
}

/** Drawer de inspeção, deliberação e tratamento de falhas de solicitações de evento/ativo. */
export const AprovacaoEventoDrawer: React.FC<AprovacaoEventoDrawerProps> = ({
  aprovacao,
  observacao,
  temConflitoRecurso,
  todasFilhasDecididas,
  isDecidindo,
  isDecidindoOcorrencia,
  isReexecutando,
  obterNomeLocal,
  obterNomeAtivo,
  onClose,
  onObservacaoChange,
  onDecidir,
  onDecidirOcorrencia,
  onReexecutar,
  onRecadastrar,
}) => {
  const theme = useTheme();
  const payload = aprovacao ? parsePayload(aprovacao.actionPayloadJson) : null;

  return (
    <Drawer
      anchor="right"
      open={Boolean(aprovacao)}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: { xs: '100%', sm: 580, md: 680 },
            p: { xs: 2.5, sm: 3.5 },
            overflowY: 'auto',
          },
        },
      }}
    >
      {aprovacao && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Detalhes da Solicitação
            </Typography>
            <ActionButton title="Fechar" icon={<CloseIcon />} color="secondary" onClick={onClose} />
          </Box>
          <Divider sx={{ mb: 3 }} />

          {aprovacao.aprovacaoPaiId && (
            <Alert severity="info" sx={{ mb: 2.5, borderRadius: 2 }}>
              Esta solicitação é uma ocorrência individual vinculada a uma série recorrente.
            </Alert>
          )}

          {Boolean(aprovacao.totalOcorrenciasFilhas && aprovacao.totalOcorrenciasFilhas > 0) && (
            <Alert severity="info" sx={{ mb: 2.5, borderRadius: 2 }}>
              <strong>Série Recorrente:</strong> Esta solicitação agregadora abrange{' '}
              {aprovacao.totalOcorrenciasFilhas} ocorrências programadas.
            </Alert>
          )}

          <Typography variant="subtitle2" color="textSecondary" gutterBottom sx={{ fontWeight: 700 }}>
            INFORMAÇÕES GERAIS
          </Typography>
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" sx={{ mb: 0.75 }}>
              <strong>Solicitante:</strong> {aprovacao.solicitanteId}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
              <Typography variant="body2">
                <strong>Tipo:</strong>
              </Typography>
              <StatusIcon {...getAprovacaoTipoMeta(aprovacao.tipoSolicitacao)} />
            </Box>
            <Typography variant="body2" sx={{ mb: 0.75 }}>
              <strong>Criado em:</strong> {new Date(aprovacao.criadoEmUtc).toLocaleString('pt-BR')}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.75 }}>
              <Typography variant="body2">
                <strong>Status:</strong>
              </Typography>
              <StatusIcon {...getAprovacaoStatusMeta(aprovacao.status)} />
            </Box>
          </Box>

          {aprovacao.justificativa && (
            <Box
              sx={{
                mb: 2.5,
                p: 2,
                bgcolor: 'action.hover',
                borderRadius: 2,
                borderLeft: '4px solid',
                borderColor: 'primary.main',
              }}
            >
              <Typography
                variant="caption"
                sx={{ fontWeight: 700, color: 'primary.main', textTransform: 'uppercase' }}
              >
                Justificativa Formal do Solicitante
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5, fontStyle: 'italic' }}>
                &quot;{aprovacao.justificativa}&quot;
              </Typography>
            </Box>
          )}

          <Typography
            variant="subtitle2"
            color="textSecondary"
            gutterBottom
            sx={{ mt: 2, fontWeight: 700 }}
          >
            DETALHES DA PROPOSTA
          </Typography>
          <Box
            sx={{ mb: 3, p: 2.5, borderRadius: 2, bgcolor: theme.custom?.subtlePanelBg ?? 'action.hover' }}
          >
            {aprovacao.tipoSolicitacao === 'CANCELAMENTO' ? (
              <>
                <Typography variant="body2" color="error" sx={{ fontWeight: 600, mb: 1 }}>
                  Solicitação de Cancelamento
                </Typography>
                <Typography variant="body2">
                  <strong>Motivo:</strong> {payload?.motivo || 'Não informado'}
                </Typography>
              </>
            ) : aprovacao.tipoSolicitacao === 'ALOCACAO_ATIVO_EMPRESTIMO' ? (
              <>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                  Solicitação de Empréstimo de Ativo
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Ativo:</strong>{' '}
                  {payload?.ativoNome ||
                    (payload?.ativoId ? obterNomeAtivo(payload.ativoId) : 'Não informado')}
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Organização dona:</strong>{' '}
                  {payload?.organizacaoResponsavelId || 'Não informado'}
                </Typography>
                <Typography variant="body2">
                  <strong>Justificativa:</strong> {payload?.motivo || 'Não informado'}
                </Typography>
              </>
            ) : (
              <>
                <Typography variant="body2" sx={{ mb: 1.25 }}>
                  <strong>Título do Evento:</strong> {payload?.titulo || 'Sem título'}
                </Typography>
                {payload?.formato && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1.25 }}>
                    <Typography variant="body2" component="span">
                      <strong>Formato:</strong> {getFormatoEventoLabel(payload.formato)}
                    </Typography>
                    {getFormatoEventoIcon(payload.formato, 'small')}
                  </Box>
                )}
                {payload && (() => {
                  const rawData =
                    payload.inicio ||
                    payload.startDate ||
                    payload.dataInicio ||
                    aprovacao.dataOcorrenciaUtc;
                  let dataFormatada: string | null = null;
                  if (rawData) {
                    const dt = new Date(rawData);
                    if (!isNaN(dt.getTime())) {
                      const rawStr = dt.toLocaleDateString('pt-BR', {
                        weekday: 'long',
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                      });
                      dataFormatada = rawStr.charAt(0).toUpperCase() + rawStr.slice(1);
                    }
                  }
                  const regraRecorrencia = payload.regraRecorrencia || payload.recurrence;
                  const textoRecorrencia = regraRecorrencia
                    ? formatarResumoRecorrencia(regraRecorrencia, rawData)
                    : null;

                  return (
                    <Box sx={{ mb: 1.5 }}>
                      {dataFormatada && (
                        <Typography variant="body2" sx={{ mb: 0.75 }}>
                          <strong>Data do Evento:</strong> {dataFormatada}
                        </Typography>
                      )}
                      <Typography variant="body2" sx={{ mb: 0.5 }}>
                        <strong>Horário e Período(s):</strong>{' '}
                        {formatarHorarioEvento(payload, aprovacao.dataOcorrenciaUtc)}
                      </Typography>
                      {Array.isArray(payload.periodos) && payload.periodos.length > 0 && (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 0.75, mb: 1 }}>
                          {payload.periodos.map((p: string) => (
                            <Chip
                              key={p}
                              label={obterLabelTurno(p)}
                              size="small"
                              color="primary"
                              variant="outlined"
                            />
                          ))}
                        </Box>
                      )}
                      {textoRecorrencia && (
                        <Typography variant="body2" sx={{ mt: 0.75, mb: 0.5 }}>
                          <strong>Recorrência:</strong> {textoRecorrencia}
                        </Typography>
                      )}
                    </Box>
                  );
                })()}
                {payload?.descricao && (
                  <Typography variant="body2" sx={{ mb: 1.5 }}>
                    <strong>Descrição:</strong> {payload.descricao}
                  </Typography>
                )}
                {(() => {
                  const locaisList =
                    Array.isArray(payload?.localIds) && payload.localIds.length > 0
                      ? payload.localIds
                      : payload?.localId
                        ? [payload.localId]
                        : [];
                  if (locaisList.length === 0) return null;
                  return (
                    <Box sx={{ mt: 1.5, mb: 1.5 }}>
                      <Typography variant="body2" sx={{ mb: 0.75 }}>
                        <strong>
                          {locaisList.length > 1 ? 'Locais Solicitados:' : 'Local Solicitado:'}
                        </strong>
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {locaisList.map((locId: string) => (
                          <Chip
                            key={locId}
                            label={obterNomeLocal(locId)}
                            size="small"
                            variant="outlined"
                          />
                        ))}
                      </Box>
                    </Box>
                  );
                })()}
                {(() => {
                  const ativosList =
                    Array.isArray(payload?.ativoIds) && payload.ativoIds.length > 0
                      ? payload.ativoIds
                      : payload?.ativoId
                        ? [payload.ativoId]
                        : [];
                  if (ativosList.length === 0) return null;
                  return (
                    <Box sx={{ mt: 1.5, mb: 1 }}>
                      <Typography variant="body2" sx={{ mb: 0.75 }}>
                        <strong>
                          {ativosList.length > 1 ? 'Ativos Solicitados:' : 'Ativo Solicitado:'}
                        </strong>
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {ativosList.map((atId: string) => (
                          <Chip
                            key={atId}
                            label={obterNomeAtivo(atId)}
                            size="small"
                            variant="outlined"
                          />
                        ))}
                      </Box>
                    </Box>
                  );
                })()}
              </>
            )}
          </Box>

          <PainelConflitosAprovacao conflitosJson={aprovacao.conflitosJson} />

          {Boolean(aprovacao.totalOcorrenciasFilhas && aprovacao.totalOcorrenciasFilhas > 0) && (
            <OcorrenciasRecorrenciaAprovacao
              aprovacaoPaiId={aprovacao.id}
              totalOcorrencias={aprovacao.totalOcorrenciasFilhas}
              statusPai={aprovacao.status}
              onDecidirOcorrencia={onDecidirOcorrencia}
              disabled={isDecidindoOcorrencia || isDecidindo}
            />
          )}

          {aprovacao.status === 'PENDENTE' && !todasFilhasDecididas && (
            <Box sx={{ mt: 4 }}>
              <Divider sx={{ mb: 3 }} />
              <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                TOMADA DE DECISÃO
              </Typography>
              <TextField
                fullWidth
                label="Observações"
                multiline
                rows={4}
                value={observacao}
                onChange={(e) => onObservacaoChange(e.target.value.slice(0, 2000))}
                placeholder="Justificativa para aprovação ou rejeição (opcional)..."
                variant="outlined"
                sx={{ mb: 2 }}
                helperText={`${observacao.length}/2000 caracteres`}
              />
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Tooltip
                  title={
                    temConflitoRecurso
                      ? 'Não é permitido aprovar: existe conflito de espaço físico ou ativo patrimonial já reservado por outro evento aprovado.'
                      : ''
                  }
                >
                  <Box component="span">
                    <ActionButton
                      title={temConflitoRecurso ? 'Aprovação Bloqueada' : 'Aprovar solicitação'}
                      icon={<CheckCircleIcon />}
                      color="success"
                      onClick={() => onDecidir(aprovacao.id, 'APROVADA')}
                      disabled={isDecidindo || isDecidindoOcorrencia || temConflitoRecurso}
                      sx={{ border: '1px solid', borderColor: 'success.main' }}
                    />
                  </Box>
                </Tooltip>
                <ActionButton
                  title="Rejeitar solicitação"
                  icon={<CancelIcon />}
                  color="error"
                  onClick={() => onDecidir(aprovacao.id, 'REPROVADA')}
                  disabled={isDecidindo || isDecidindoOcorrencia}
                  sx={{ border: '1px solid', borderColor: 'error.main' }}
                />
              </Box>
            </Box>
          )}

          {aprovacao.status === 'FALHA_EXECUCAO' &&
            aprovacao.tipoFalhaExecucao === 'NEGOCIO_CADASTRAL' && (
              <Box sx={{ mt: 4 }}>
                <Divider sx={{ mb: 3 }} />
                <Alert severity="warning" icon={<WarningAmberIcon />} sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    Falha de Negócio / Conflito Cadastral
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    <strong>Causa:</strong>{' '}
                    {aprovacao.mensagemErroExecucao ||
                      'Conflito de espaço físico ou ativo patrimonial já reservado.'}
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 1, fontStyle: 'italic' }}>
                    Conflitos de agenda e regras de negócio são irremediáveis nesta solicitação. É
                    necessário realizar um novo cadastro.
                  </Typography>
                </Alert>
                <ActionButton
                  title="Recadastrar com Dados Desta Proposta"
                  icon={<AddCircleOutlineIcon />}
                  color="warning"
                  onClick={onRecadastrar}
                  sx={{ border: '1px solid', borderColor: 'warning.main' }}
                />
              </Box>
            )}

          {aprovacao.status === 'FALHA_EXECUCAO' &&
            aprovacao.tipoFalhaExecucao === 'SISTEMICA_APLICACAO' && (
              <Box sx={{ mt: 4 }}>
                <Divider sx={{ mb: 3 }} />
                <Alert severity="error" icon={<ErrorOutlineIcon />} sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    Falha Sistêmica / de Aplicação
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    <strong>Mensagem:</strong>{' '}
                    {aprovacao.mensagemErroExecucao || 'Erro inesperado durante a execução.'}
                  </Typography>
                  {aprovacao.detalheErroExecucao && (
                    <Typography
                      variant="body2"
                      sx={{
                        mt: 1,
                        fontFamily: 'monospace',
                        fontSize: '0.75rem',
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      <strong>Detalhes Técnicos:</strong> {aprovacao.detalheErroExecucao}
                    </Typography>
                  )}
                </Alert>
                <ActionButton
                  title="Reexecutar Aprovação"
                  icon={<ReplayIcon />}
                  color="primary"
                  onClick={() => onReexecutar(aprovacao.id)}
                  disabled={isReexecutando}
                  sx={{ border: '1px solid', borderColor: 'primary.main' }}
                />
              </Box>
            )}

          {aprovacao.status === 'PENDENTE' && todasFilhasDecididas && (
            <Box sx={{ mt: 3 }}>
              <Divider sx={{ mb: 2 }} />
              <Alert severity="info">
                Todas as ocorrências filhas desta série recorrente já foram deliberadas
                individualmente. A solicitação agregadora não requer decisão manual adicional.
              </Alert>
            </Box>
          )}
        </Box>
      )}
    </Drawer>
  );
};
