import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Box, Card, CircularProgress, Stack, TextField, Typography } from '@mui/material';
import KeyIcon from '@mui/icons-material/Key';
import SaveIcon from '@mui/icons-material/Save';
import { alterarMinhaSenha } from '@/contextos/iam/infrastructure/http/auth';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { extractErrorMessage } from '@/shared/utils/errorUtils';

const SENHA_MIN_CARACTERES = 8;
const SENHA_MAX_BYTES = 72;

/** Aba de autoatendimento de alteração da própria senha respeitando a política @SenhaValida. */
export const MinhaSenhaTab: React.FC = () => {
  const { showError, showSuccess } = useNotification();
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmacaoNovaSenha, setConfirmacaoNovaSenha] = useState('');

  const alterarSenhaMutation = useMutation({
    mutationFn: (data: { senhaAtual: string; novaSenha: string }) => alterarMinhaSenha(data),
    onSuccess: () => {
      setSenhaAtual('');
      setNovaSenha('');
      setConfirmacaoNovaSenha('');
      showSuccess('Sua senha foi alterada com sucesso!');
    },
    onError: (err) => {
      showError(extractErrorMessage(err, 'Falha ao alterar senha. Verifique a senha atual.'));
    },
  });

  const handleSalvarSenha = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senhaAtual) {
      showError('Informe a senha atual.');
      return;
    }
    if (!novaSenha || novaSenha.length < SENHA_MIN_CARACTERES) {
      showError(`A nova senha deve ter no mínimo ${SENHA_MIN_CARACTERES} caracteres.`);
      return;
    }
    if (new TextEncoder().encode(novaSenha).length > SENHA_MAX_BYTES) {
      showError(`A nova senha deve ter no máximo ${SENHA_MAX_BYTES} bytes.`);
      return;
    }
    if (novaSenha !== confirmacaoNovaSenha) {
      showError('A nova senha e a confirmação não conferem.');
      return;
    }
    alterarSenhaMutation.mutate({ senhaAtual, novaSenha });
  };

  return (
    <Box sx={{ maxWidth: 500 }}>
      <Card variant="outlined" sx={{ borderRadius: 2, p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <KeyIcon color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Alterar Minha Senha
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Mantenha sua conta protegida atualizando sua senha periodicamente.
        </Typography>

        <Box component="form" onSubmit={handleSalvarSenha} noValidate>
          <Stack spacing={2.5}>
            <TextField
              label="Senha Atual"
              type="password"
              fullWidth
              size="small"
              required
              value={senhaAtual}
              onChange={(e) => setSenhaAtual(e.target.value)}
              autoComplete="current-password"
            />
            <TextField
              label="Nova Senha"
              type="password"
              fullWidth
              size="small"
              required
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              autoComplete="new-password"
              helperText={`Mínimo de ${SENHA_MIN_CARACTERES} caracteres`}
            />
            <TextField
              label="Confirmar Nova Senha"
              type="password"
              fullWidth
              size="small"
              required
              value={confirmacaoNovaSenha}
              onChange={(e) => setConfirmacaoNovaSenha(e.target.value)}
              autoComplete="new-password"
            />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 1 }}>
              <ActionButton
                title="Alterar Senha"
                type="submit"
                icon={
                  alterarSenhaMutation.isPending ? (
                    <CircularProgress size={20} color="inherit" />
                  ) : (
                    <SaveIcon />
                  )
                }
                color="primary"
                disabled={
                  !senhaAtual ||
                  !novaSenha ||
                  !confirmacaoNovaSenha ||
                  alterarSenhaMutation.isPending
                }
              />
            </Box>
          </Stack>
        </Box>
      </Card>
    </Box>
  );
};
