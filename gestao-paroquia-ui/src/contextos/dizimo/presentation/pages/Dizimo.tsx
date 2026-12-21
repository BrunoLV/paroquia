import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Paper, Stack, Tab, Tabs } from '@mui/material';
import SavingsIcon from '@mui/icons-material/Savings';
import PageHeader from '@/shared/presentation/components/PageHeader';
import { useAuth } from '@/contextos/iam/presentation/auth/AuthContext';
import {
  canExecuteSorteioDizimo,
  canManageCadastroFieis,
  canManageDizimo,
  canViewDizimo,
  canViewDizimoAniversariantes,
  canViewDizimoGerencial,
  isDizimoOnlyFiel,
} from '@/contextos/iam/presentation/auth/permissions';
import { FielCadastroDialog } from '@/contextos/fiel/presentation/components/fieis/FielCadastroDialog';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { extractErrorMessage } from '@/shared/utils/errorUtils';
import { getFieis } from '@/contextos/fiel/infrastructure/http/fieis';
import { getUnidadesTerritoriais } from '@/contextos/organizacao/infrastructure/http/unidadesTerritoriais';
import { useDizimistas, useDizimoMutations } from '@/contextos/dizimo/presentation/hooks/useDizimo';
import type {
  AtualizarDizimistaPayload,
  CadastrarDizimistaPayload,
  DevolucaoDizimo,
  DizimistaResumo,
  RegistrarDevolucaoPayload,
  StatusDizimista,
} from '@/contextos/dizimo/domain/dizimo';
import { AssiduidadeTab } from '@/contextos/dizimo/presentation/components/AssiduidadeTab';
import { DizimistasTab } from '@/contextos/dizimo/presentation/components/DizimistasTab';
import { DevolucoesTab } from '@/contextos/dizimo/presentation/components/DevolucoesTab';
import { AniversariantesSorteiosTab } from '@/contextos/dizimo/presentation/components/AniversariantesSorteiosTab';
import { RelatoriosDizimoTab } from '@/contextos/dizimo/presentation/components/RelatoriosDizimoTab';
import { MeuDizimoView } from '@/contextos/dizimo/presentation/components/MeuDizimoView';
import { DizimistaFormModal } from '@/contextos/dizimo/presentation/components/DizimistaFormModal';
import { DizimistaViewModal } from '@/contextos/dizimo/presentation/components/DizimistaViewModal';
import { DizimistaStatusDialog } from '@/contextos/dizimo/presentation/components/DizimistaStatusDialog';
import { DevolucaoFormModal } from '@/contextos/dizimo/presentation/components/DevolucaoFormModal';
import { EstornoDevolucaoDialog } from '@/contextos/dizimo/presentation/components/EstornoDevolucaoDialog';
import { ReciboDevolucaoModal } from '@/contextos/dizimo/presentation/components/ReciboDevolucaoModal';

type AbaDizimo = 'ASSIDUIDADE' | 'DIZIMISTAS' | 'DEVOLUCOES' | 'ANIVERSARIANTES' | 'RELATORIOS';

/** Orquestradora fina do módulo Dízimo (CNBB Doc. 106, CIC 1983 e LGPD). */
const Dizimo = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useNotification();
  const allowed = canViewDizimo(user);
  const onlyFiel = isDizimoOnlyFiel(user);
  const canManage = canManageDizimo(user);
  const canGerencial = canViewDizimoGerencial(user);
  const canAniv = canViewDizimoAniversariantes(user);
  const canSortear = canExecuteSorteioDizimo(user);
  const canListarGestao = canManage || canGerencial;
  const canCadastrarFiel = canManageCadastroFieis(user);

  const [aba, setAba] = useState<AbaDizimo>(canListarGestao ? 'ASSIDUIDADE' : canAniv ? 'ANIVERSARIANTES' : 'RELATORIOS');
  const [competencia, setCompetencia] = useState(() => new Date().toISOString().slice(0, 7));

  const [formOpen, setFormOpen] = useState(false);
  const [fielDialog, setFielDialog] = useState<{ open: boolean; fielId: string | null }>({ open: false, fielId: null });
  const [fielSelecionadoId, setFielSelecionadoId] = useState<string | null>(null);
  const [editing, setEditing] = useState<DizimistaResumo | null>(null);
  const [viewId, setViewId] = useState<string | null>(null);
  const [statusAlvo, setStatusAlvo] = useState<{ dizimista: DizimistaResumo; novoStatus: StatusDizimista } | null>(null);
  const [devFormOpen, setDevFormOpen] = useState(false);
  const [devDefaultDzId, setDevDefaultDzId] = useState<string | undefined>(undefined);
  const [devDefaultComp, setDevDefaultComp] = useState<string | undefined>(undefined);
  const [estornoAlvo, setEstornoAlvo] = useState<DevolucaoDizimo | null>(null);
  const [reciboAlvo, setReciboAlvo] = useState<DevolucaoDizimo | null>(null);

  const { data: unidadesData = [] } = useQuery({
    queryKey: ['unidades-territoriais'],
    queryFn: getUnidadesTerritoriais,
    enabled: allowed && !onlyFiel,
  });
  const { data: fieisData = [] } = useQuery({
    queryKey: ['fieis'],
    queryFn: getFieis,
    enabled: allowed && canManage && formOpen,
  });
  const { data: dizimistasLista = [] } = useDizimistas(undefined, allowed && canManage && devFormOpen);
  const mutations = useDizimoMutations();

  const unidades = unidadesData.map((u) => ({ id: u.id, nome: u.nome }));
  const fieis = fieisData
    .filter((f) => Boolean(f.nome))
    .map((f) => ({ id: f.fielId ?? f.id, nome: f.nome ?? '', dataNascimento: f.dataNascimento }));

  if (!allowed) {
    return (
      <Stack spacing={3}>
        <PageHeader icon={<SavingsIcon />} title="Dízimo" subtitle="Gestão pastoral e transparência comunitária" />
        <Alert severity="error">Acesso negado ao módulo Dízimo para o perfil atual (LGPD / CIC 1983).</Alert>
      </Stack>
    );
  }

  if (onlyFiel) {
    return (
      <Stack spacing={3}>
        <PageHeader icon={<SavingsIcon />} title="Meu Dízimo" subtitle="Seu histórico voluntário e prestação de contas comunitária" />
        <MeuDizimoView />
      </Stack>
    );
  }

  const handleCreate = async (payload: CadastrarDizimistaPayload) => {
    try {
      await mutations.cadastrar.mutateAsync(payload);
      showSuccess('Dizimista cadastrado com sucesso.');
      setFormOpen(false);
      setFielSelecionadoId(null);
    } catch (err: unknown) {
      showError(extractErrorMessage(err, 'Erro ao cadastrar dizimista.'));
    }
  };

  const handleUpdate = async (id: string, payload: AtualizarDizimistaPayload) => {
    try {
      await mutations.atualizar.mutateAsync({ id, payload });
      showSuccess('Dizimista atualizado com sucesso.');
      setFormOpen(false);
      setEditing(null);
    } catch (err: unknown) {
      showError(extractErrorMessage(err, 'Erro ao atualizar dizimista.'));
    }
  };

  const handleAlterarStatus = async (motivo?: string) => {
    if (!statusAlvo) return;
    try {
      await mutations.alterarStatus.mutateAsync({ id: statusAlvo.dizimista.id, status: statusAlvo.novoStatus, motivo });
      showSuccess('Status do dizimista atualizado.');
      setStatusAlvo(null);
    } catch (err: unknown) {
      showError(extractErrorMessage(err, 'Erro ao alterar status.'));
    }
  };

  const handleRegistrarDevolucao = async (payload: RegistrarDevolucaoPayload) => {
    try {
      await mutations.registrarDevolucao.mutateAsync(payload);
      showSuccess('Devolução registrada com sucesso.');
      setDevFormOpen(false);
    } catch (err: unknown) {
      showError(extractErrorMessage(err, 'Erro ao registrar devolução.'));
    }
  };

  const handleEstornar = async (id: string, motivo: string) => {
    try {
      await mutations.estornarDevolucao.mutateAsync({ id, motivo });
      showSuccess('Devolução estornada formalmente.');
      setEstornoAlvo(null);
    } catch (err: unknown) {
      showError(extractErrorMessage(err, 'Erro ao estornar devolução.'));
    }
  };

  const abrirDevolucao = (dizimistaId?: string, comp?: string) => {
    setDevDefaultDzId(dizimistaId);
    setDevDefaultComp(comp ?? competencia);
    setDevFormOpen(true);
  };

  return (
    <Stack spacing={3}>
      <PageHeader
        icon={<SavingsIcon />}
        title="Dízimo"
        subtitle="Acompanhamento pastoral, devoluções voluntárias, aniversariantes, sorteios e prestação de contas"
      />

      <Paper sx={{ px: 1 }}>
        <Tabs value={aba} onChange={(_, v: AbaDizimo) => setAba(v)} variant="scrollable" scrollButtons="auto">
          {canListarGestao && <Tab value="ASSIDUIDADE" label="Assiduidade" />}
          {canListarGestao && <Tab value="DIZIMISTAS" label="Dizimistas" />}
          {canListarGestao && <Tab value="DEVOLUCOES" label="Devoluções" />}
          {canAniv && <Tab value="ANIVERSARIANTES" label="Aniversariantes & Sorteios" />}
          <Tab value="RELATORIOS" label="Relatórios" />
        </Tabs>
      </Paper>

      {aba === 'ASSIDUIDADE' && canListarGestao && (
        <AssiduidadeTab
          competencia={competencia}
          onCompetenciaChange={setCompetencia}
          unidades={unidades}
          canManage={canManage}
          onVisualizar={setViewId}
          onRegistrarDevolucao={(id, comp) => abrirDevolucao(id, comp)}
        />
      )}
      {aba === 'DIZIMISTAS' && canListarGestao && (
        <DizimistasTab
          unidades={unidades}
          canManage={canManage}
          onNovo={() => { setEditing(null); setFormOpen(true); }}
          onVisualizar={setViewId}
          onEditar={(dz) => { setEditing(dz); setFormOpen(true); }}
          onAlterarStatus={(dizimista, novoStatus) => setStatusAlvo({ dizimista, novoStatus })}
          onRegistrarDevolucao={(id) => abrirDevolucao(id, competencia)}
        />
      )}
      {aba === 'DEVOLUCOES' && canListarGestao && (
        <DevolucoesTab
          competencia={competencia}
          onCompetenciaChange={setCompetencia}
          unidades={unidades}
          canManage={canManage}
          onRegistrar={() => abrirDevolucao(undefined, competencia)}
          onVerRecibo={setReciboAlvo}
          onEstornar={setEstornoAlvo}
        />
      )}
      {aba === 'ANIVERSARIANTES' && canAniv && (
        <AniversariantesSorteiosTab
          competencia={competencia}
          unidades={unidades}
          canExecuteSorteio={canSortear}
        />
      )}
      {aba === 'RELATORIOS' && (
        <RelatoriosDizimoTab competencia={competencia} unidades={unidades} canViewGerencial={canGerencial} />
      )}

      <DizimistaFormModal
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditing(null); setFielSelecionadoId(null); }}
        editing={editing}
        fieis={fieis}
        unidades={unidades}
        isPending={mutations.cadastrar.isPending || mutations.atualizar.isPending}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
        canCadastrarFiel={canCadastrarFiel}
        onNovoFiel={() => setFielDialog({ open: true, fielId: null })}
        onEditarFiel={(id) => setFielDialog({ open: true, fielId: id })}
        selecionarFielId={fielSelecionadoId}
      />
      {canCadastrarFiel && (
        <FielCadastroDialog
          open={fielDialog.open}
          fielId={fielDialog.fielId}
          onClose={() => setFielDialog({ open: false, fielId: null })}
          onSaved={(id) => { setFielSelecionadoId(id); setFielDialog({ open: false, fielId: null }); }}
        />
      )}
      <DizimistaViewModal
        dizimistaId={viewId}
        onClose={() => setViewId(null)}
        onRegistrarDevolucao={canManage ? (id) => { setViewId(null); abrirDevolucao(id, competencia); } : undefined}
      />
      <DizimistaStatusDialog
        open={Boolean(statusAlvo)}
        nomeDizimista={statusAlvo?.dizimista.nomeExibicao ?? ''}
        novoStatus={statusAlvo?.novoStatus ?? 'PAUSADO'}
        isPending={mutations.alterarStatus.isPending}
        onClose={() => setStatusAlvo(null)}
        onConfirm={handleAlterarStatus}
      />
      <DevolucaoFormModal
        open={devFormOpen}
        onClose={() => setDevFormOpen(false)}
        dizimistas={dizimistasLista}
        unidades={unidades}
        defaultDizimistaId={devDefaultDzId}
        defaultCompetencia={devDefaultComp}
        isPending={mutations.registrarDevolucao.isPending}
        onSubmitPayload={handleRegistrarDevolucao}
      />
      <EstornoDevolucaoDialog
        devolucao={estornoAlvo}
        isPending={mutations.estornarDevolucao.isPending}
        onClose={() => setEstornoAlvo(null)}
        onConfirm={handleEstornar}
      />
      <ReciboDevolucaoModal devolucao={reciboAlvo} onClose={() => setReciboAlvo(null)} />
    </Stack>
  );
};

export default Dizimo;
