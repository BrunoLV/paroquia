import React from 'react';
import { Box, Divider, Drawer, TextField, Typography, useTheme } from '@mui/material';
import CancelIcon from '@mui/icons-material/Cancel';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import ActionButton from '@/shared/presentation/components/ActionButton';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import { ProjetoAprovacaoResponse } from '@/shared/domain/types/types';
import {
  getAprovacaoStatusMeta,
  getAprovacaoTipoMeta,
} from '@/shared/utils/statusMeta/aprovacaoStatus';
import { parsePayload } from './aprovacaoUtils';

interface AprovacaoProjetoDrawerProps {
  aprovacao: ProjetoAprovacaoResponse | null;
  projectsMap: Record<string, string>;
  observacao: string;
  isDecidindo: boolean;
  onClose: () => void;
  onObservacaoChange: (value: string) => void;
  onDecidir: (id: string, aprovado: boolean) => void;
}

/** Drawer de inspeção e decisão de solicitações de criação/cancelamento de projetos. */
export const AprovacaoProjetoDrawer: React.FC<AprovacaoProjetoDrawerProps> = ({
  aprovacao,
  projectsMap,
  observacao,
  isDecidindo,
  onClose,
  onObservacaoChange,
  onDecidir,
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
          sx: { width: { xs: '100%', sm: 580, md: 680 }, p: { xs: 2.5, sm: 3.5 } },
        },
      }}
    >
      {aprovacao && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Detalhes da Solicitação de Projeto
            </Typography>
            <ActionButton
              title="Fechar painel"
              icon={<CloseIcon />}
              color="secondary"
              onClick={onClose}
            />
          </Box>
          <Divider sx={{ mb: 3 }} />

          <Typography variant="subtitle2" color="textSecondary" gutterBottom>
            INFORMAÇÕES GERAIS
          </Typography>
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2">
              <strong>Solicitante:</strong> {aprovacao.solicitanteId}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <Typography variant="body2">
                <strong>Tipo:</strong>
              </Typography>
              <StatusIcon {...getAprovacaoTipoMeta(aprovacao.tipoSolicitacao)} />
            </Box>
            <Typography variant="body2">
              <strong>Criado em:</strong> {new Date(aprovacao.criadoEmUtc).toLocaleString()}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
              <Typography variant="body2">
                <strong>Status:</strong>
              </Typography>
              <StatusIcon {...getAprovacaoStatusMeta(aprovacao.status)} />
            </Box>
          </Box>

          <Typography variant="subtitle2" color="textSecondary" gutterBottom sx={{ mt: 2 }}>
            DETALHES DA PROPOSTA
          </Typography>
          <Box sx={{ mb: 3, p: 2, bgcolor: theme.custom?.subtlePanelBg ?? 'action.hover' }}>
            {aprovacao.tipoSolicitacao === 'CANCELAMENTO' ? (
              <>
                <Typography variant="body2" color="error" sx={{ fontWeight: 600, mb: 1 }}>
                  Solicitação de Cancelamento
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Projeto:</strong>{' '}
                  {projectsMap[aprovacao.projetoId || ''] || 'Projeto Solicitado'}
                </Typography>
                <Typography variant="body2">
                  <strong>Cancelar Eventos Vinculados:</strong>{' '}
                  {aprovacao.cancelarEventosVinculados ? 'Sim' : 'Não (Apenas desvincular)'}
                </Typography>
              </>
            ) : (
              <>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Nome do Projeto:</strong> {payload?.nome || 'Sem nome'}
                </Typography>
                {payload?.descricao && (
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Descrição:</strong> {payload.descricao}
                  </Typography>
                )}
                {payload?.inicio && (
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Início:</strong> {new Date(payload.inicio).toLocaleString()}
                  </Typography>
                )}
                {payload?.fim && (
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Fim:</strong> {new Date(payload.fim).toLocaleString()}
                  </Typography>
                )}
              </>
            )}
          </Box>

          {aprovacao.status === 'PENDENTE' && (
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
                <ActionButton
                  title="Aprovar solicitação de projeto"
                  icon={<CheckCircleIcon />}
                  color="success"
                  onClick={() => onDecidir(aprovacao.id, true)}
                  disabled={isDecidindo}
                  sx={{ border: '1px solid', borderColor: 'success.main' }}
                />
                <ActionButton
                  title="Rejeitar solicitação de projeto"
                  icon={<CancelIcon />}
                  color="error"
                  onClick={() => onDecidir(aprovacao.id, false)}
                  disabled={isDecidindo}
                  sx={{ border: '1px solid', borderColor: 'error.main' }}
                />
              </Box>
            </Box>
          )}
        </Box>
      )}
    </Drawer>
  );
};
