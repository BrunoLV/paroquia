import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Grid,
  TextField,
  Typography,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import SecurityIcon from '@mui/icons-material/Security';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { useConfiguracaoParoquia } from '@/contextos/governanca/presentation/hooks/useConfiguracaoParoquia';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { extractErrorMessage } from '@/shared/utils/errorUtils';

/** Seção de configuração dos canais oficiais do Encarregado de Dados (DPO - Art. 41 LGPD). */
export const DpoContatoSection: React.FC = () => {
  const { configuracao, atualizarDpo } = useConfiguracaoParoquia();
  const { showSuccess, showError } = useNotification();

  const [dpoNome, setDpoNome] = useState('');
  const [dpoEmail, setDpoEmail] = useState('');
  const [dpoTelefone, setDpoTelefone] = useState('');
  const [dpoSuccess, setDpoSuccess] = useState(false);

  useEffect(() => {
    if (configuracao) {
      setDpoNome(configuracao.dpoNome || '');
      setDpoEmail(configuracao.dpoEmail || '');
      setDpoTelefone(configuracao.dpoTelefone || '');
    }
  }, [configuracao]);

  const handleSalvarDpo = async (e: React.FormEvent) => {
    e.preventDefault();
    setDpoSuccess(false);
    try {
      await atualizarDpo.mutateAsync({
        dpoNome: dpoNome.trim() || null,
        dpoEmail: dpoEmail.trim().toLowerCase() || null,
        dpoTelefone: dpoTelefone.trim() || null,
      });
      setDpoSuccess(true);
      showSuccess('Canais de contato do DPO atualizados com sucesso.');
    } catch (err) {
      showError(extractErrorMessage(err, 'Falha ao salvar dados do DPO.'));
    }
  };

  return (
    <Card variant="outlined" sx={{ borderRadius: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <SecurityIcon color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Encarregado pelo Tratamento de Dados Pessoais (DPO - Art. 41 LGPD)
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          A identidade e as informações de contato do Encarregado devem ser divulgadas publicamente,
          de forma clara e objetiva (Art. 41, § 1º). Esses dados são exibidos no rodapé do sistema e
          nos diálogos públicos de transparência.
        </Typography>

        {dpoSuccess && (
          <Alert severity="success" sx={{ mb: 3 }}>
            Canais de contato do Encarregado de Dados salvos com sucesso!
          </Alert>
        )}

        <form onSubmit={handleSalvarDpo} noValidate>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                size="small"
                label="Nome do Encarregado / Comitê"
                value={dpoNome}
                onChange={(e) => setDpoNome(e.target.value)}
                placeholder="Ex: Pe. João Silva / Comitê LGPD"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                size="small"
                type="email"
                label="E-mail de Contato Oficial (DPO)"
                value={dpoEmail}
                onChange={(e) => setDpoEmail(e.target.value)}
                placeholder="privacidade@paroquia.org.br"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                size="small"
                label="Telefone / WhatsApp de Contato"
                value={dpoTelefone}
                onChange={(e) => setDpoTelefone(e.target.value)}
                placeholder="(00) 00000-0000"
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
            <ActionButton
              type="submit"
              title="Salvar Configurações do DPO"
              icon={<SaveIcon />}
              disabled={atualizarDpo.isPending}
              color="primary"
            />
          </Box>
        </form>
      </CardContent>
    </Card>
  );
};
