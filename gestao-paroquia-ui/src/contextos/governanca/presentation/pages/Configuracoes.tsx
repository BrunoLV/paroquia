import React, { useState } from 'react';
import { Box, Container, Tab, Tabs } from '@mui/material';
import UploadIcon from '@mui/icons-material/CloudUpload';
import SettingsIcon from '@mui/icons-material/Settings';
import { AnoParoquialTab } from '@/contextos/governanca/presentation/components/configuracoes/AnoParoquialTab';
import { CatalogoOficialTab } from '@/contextos/governanca/presentation/components/configuracoes/CatalogoOficialTab';
import { IdentidadeVisualTab } from '@/contextos/governanca/presentation/components/configuracoes/IdentidadeVisualTab';
import { MinhaSenhaTab } from '@/contextos/governanca/presentation/components/configuracoes/MinhaSenhaTab';
import { PrivacidadeDpoTab } from '@/contextos/governanca/presentation/components/configuracoes/PrivacidadeDpoTab';
import { UsuariosConfigTab } from '@/contextos/governanca/presentation/components/configuracoes/UsuariosConfigTab';
import { useAuth } from '@/contextos/iam/presentation/auth/AuthContext';
import {
  canManageIdentidadeVisual,
  canManageUsuarios,
  isAdmin,
} from '@/contextos/iam/presentation/auth/permissions';
import ImportModal from '@/contextos/importacao/presentation/components/ImportModal';
import ActionButton from '@/shared/presentation/components/ActionButton';
import PageHeader from '@/shared/presentation/components/PageHeader';

interface TabPanelProps {
  children?: React.ReactNode;
  value: string;
  currentValue: string;
}

const CustomTabPanel = ({ children, value, currentValue }: TabPanelProps) => {
  if (value !== currentValue) return null;
  return (
    <Box
      role="tabpanel"
      id={`settings-tabpanel-${value}`}
      aria-labelledby={`settings-tab-${value}`}
      sx={{ py: 3 }}
    >
      {children}
    </Box>
  );
};

const a11yProps = (value: string) => ({
  id: `settings-tab-${value}`,
  'aria-controls': `settings-tabpanel-${value}`,
});

/** Orquestrador das abas de Configurações do Sistema. */
export const Configuracoes = () => {
  const { user } = useAuth();
  const isAuthorizedUsers = canManageUsuarios(user);
  const [tabValue, setTabValue] = useState<string>('ano');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <PageHeader
        icon={<SettingsIcon sx={{ fontSize: 32, color: 'primary.main' }} />}
        title="Configurações do Sistema"
        subtitle="Gerencie os parâmetros administrativos e técnicos do sistema."
        actions={
          isAdmin(user) && (
            <ActionButton
              title="Importar em Lote (CSV/Excel)"
              icon={<UploadIcon />}
              color="primary"
              onClick={() => setIsImportModalOpen(true)}
            />
          )
        }
      />

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
        <Tabs
          value={tabValue}
          onChange={(_, val) => setTabValue(val)}
          aria-label="Abas de Configurações"
        >
          <Tab value="ano" label="Ano Paroquial" {...a11yProps('ano')} sx={{ fontWeight: 600 }} />
          {canManageIdentidadeVisual(user) && (
            <Tab
              value="identidade-visual"
              label="Identidade Visual"
              {...a11yProps('identidade-visual')}
              sx={{ fontWeight: 600 }}
            />
          )}
          {canManageIdentidadeVisual(user) && (
            <Tab
              value="privacidade"
              label="Privacidade & DPO (LGPD)"
              {...a11yProps('privacidade')}
              sx={{ fontWeight: 600 }}
            />
          )}
          {isAuthorizedUsers && (
            <Tab
              value="usuarios"
              label="Membros / Usuários"
              {...a11yProps('usuarios')}
              sx={{ fontWeight: 600 }}
            />
          )}
          {isAdmin(user) && (
            <Tab
              value="catalogo"
              label="Catálogo Oficial"
              {...a11yProps('catalogo')}
              sx={{ fontWeight: 600 }}
            />
          )}
          <Tab
            value="minha-senha"
            label="Minha Senha"
            {...a11yProps('minha-senha')}
            sx={{ fontWeight: 600 }}
          />
        </Tabs>
      </Box>

      <CustomTabPanel value="ano" currentValue={tabValue}>
        <AnoParoquialTab />
      </CustomTabPanel>
      {canManageIdentidadeVisual(user) && (
        <CustomTabPanel value="identidade-visual" currentValue={tabValue}>
          <IdentidadeVisualTab />
        </CustomTabPanel>
      )}
      {canManageIdentidadeVisual(user) && (
        <CustomTabPanel value="privacidade" currentValue={tabValue}>
          <PrivacidadeDpoTab />
        </CustomTabPanel>
      )}
      {isAuthorizedUsers && (
        <CustomTabPanel value="usuarios" currentValue={tabValue}>
          <UsuariosConfigTab />
        </CustomTabPanel>
      )}
      {isAdmin(user) && (
        <CustomTabPanel value="catalogo" currentValue={tabValue}>
          <CatalogoOficialTab />
        </CustomTabPanel>
      )}
      <CustomTabPanel value="minha-senha" currentValue={tabValue}>
        <MinhaSenhaTab />
      </CustomTabPanel>

      <ImportModal open={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} />
    </Container>
  );
};

export default Configuracoes;
