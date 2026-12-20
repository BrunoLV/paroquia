import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Paper,
  Stack,
} from '@mui/material';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import AddHomeWorkIcon from '@mui/icons-material/AddHomeWork';
import ChurchIcon from '@mui/icons-material/Church';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import ActionButton from '@/shared/presentation/components/ActionButton';
import PageHeader from '@/shared/presentation/components/PageHeader';
import SearchField from '@/shared/presentation/components/SearchField';
import { useAuth } from '@/contextos/iam/presentation/auth/AuthContext';
import { canManageUnidadesTerritoriais } from '@/contextos/iam/presentation/auth/permissions';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { extractErrorMessage } from '@/shared/utils/errorUtils';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { UnidadeTerritorial } from '@/shared/domain/types/types';
import {
  getUnidadesTerritoriais,
  createUnidadeTerritorial,
  updateUnidadeTerritorial,
  deleteUnidadeTerritorial,
  UnidadeTerritorialFormData,
} from '@/contextos/organizacao/infrastructure/http/unidadesTerritoriais';
import {
  getGovernoEclesiastico,
  saveGovernoEclesiastico,
  getDioceses,
  createDiocese,
  DioceseFormData,
  GovernoEclesiasticoFormData,
} from '@/contextos/clero/infrastructure/http/governoEclesiastico';
import { listarClerigos } from '@/contextos/clero/infrastructure/http/clerigos';
import { GovernoEclesiasticoCard } from '../components/unidadesTerritoriais/GovernoEclesiasticoCard';
import { UnidadesTerritoriaisTabela } from '../components/unidadesTerritoriais/UnidadesTerritoriaisTabela';
import UnidadeTerritorialFormModal from '../components/unidadesTerritoriais/UnidadeTerritorialFormModal';
import UnidadeTerritorialViewModal from '../components/unidadesTerritoriais/UnidadeTerritorialViewModal';
import GovernoEclesiasticoModal from '@/contextos/clero/presentation/components/governoEclesiastico/GovernoEclesiasticoModal';
import DioceseFormModal from '@/contextos/clero/presentation/components/governoEclesiastico/DioceseFormModal';

/**
 * Página do Módulo Governo & Território.
 *
 * ARQUITETURA DE DOMÍNIO & DESIGN SYSTEM:
 * - Contêiner raiz Stack spacing={3} (padrão canônico DESIGN_SYSTEM.md).
 * - PageHeader com ícone institucional e botões semânticos ActionButton.
 * - Card de Governo Eclesiástico estruturado com grid responsivo.
 * - Tabela de Unidades Territoriais com busca (SearchField), paginação (TablePagination),
 *   Skeletons de carregamento e linhas clicáveis abrindo UnidadeTerritorialViewModal.
 * - Indicadores visuais de Tipo, Sacrário, Pia Batismal e AVCB padronizados com StatusIcon.
 * - Ações da linha estritamente padronizadas com TableActionMenu (DESIGN_SYSTEM.md).
 */
export const UnidadesTerritoriais: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { showNotification } = useNotification();
  const podeGerenciar = canManageUnidadesTerritoriais(user);

  // Estados de busca e paginação
  const [busca, setBusca] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Estados dos modais
  const [modalUnidadeOpen, setModalUnidadeOpen] = useState(false);
  const [unidadeSelecionada, setUnidadeSelecionada] = useState<UnidadeTerritorial | null>(null);
  const [unidadeVisualizando, setUnidadeVisualizando] = useState<UnidadeTerritorial | null>(null);

  const [modalGovernoOpen, setModalGovernoOpen] = useState(false);
  const [modalDioceseOpen, setModalDioceseOpen] = useState(false);

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [unidadeParaExcluir, setUnidadeParaExcluir] = useState<UnidadeTerritorial | null>(null);

  // Queries
  const { data: unidades = [], isLoading: isLoadingUnidades } = useQuery({
    queryKey: ['unidades-territoriais'],
    queryFn: getUnidadesTerritoriais,
  });

  const { data: governo, isLoading: isLoadingGoverno } = useQuery({
    queryKey: ['governo-eclesiastico'],
    queryFn: getGovernoEclesiastico,
  });

  const { data: dioceses = [] } = useQuery({
    queryKey: ['dioceses'],
    queryFn: getDioceses,
  });

  const { data: clerigos = [] } = useQuery({
    queryKey: ['clerigos-ativos'],
    queryFn: listarClerigos,
  });

  // Mutations
  const createUnidadeMutation = useMutation({
    mutationFn: createUnidadeTerritorial,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unidades-territoriais'] });
      showNotification('Unidade territorial criada com sucesso!', 'success');
      setModalUnidadeOpen(false);
    },
    onError: (err) => showNotification(extractErrorMessage(err, 'Erro ao criar unidade territorial'), 'error'),
  });

  const updateUnidadeMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UnidadeTerritorialFormData }) =>
      updateUnidadeTerritorial(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unidades-territoriais'] });
      showNotification('Unidade territorial atualizada com sucesso!', 'success');
      setModalUnidadeOpen(false);
      setUnidadeSelecionada(null);
    },
    onError: (err) => showNotification(extractErrorMessage(err, 'Erro ao atualizar unidade territorial'), 'error'),
  });

  const deleteUnidadeMutation = useMutation({
    mutationFn: deleteUnidadeTerritorial,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unidades-territoriais'] });
      showNotification('Unidade territorial excluída com sucesso!', 'success');
      setDeleteConfirmOpen(false);
      setUnidadeParaExcluir(null);
    },
    onError: (err) => showNotification(extractErrorMessage(err, 'Erro ao excluir unidade territorial'), 'error'),
  });

  const saveGovernoMutation = useMutation({
    mutationFn: saveGovernoEclesiastico,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['governo-eclesiastico'] });
      showNotification('Governo eclesiástico salvo com sucesso!', 'success');
      setModalGovernoOpen(false);
    },
    onError: (err) => showNotification(extractErrorMessage(err, 'Erro ao salvar governo eclesiástico'), 'error'),
  });

  const createDioceseMutation = useMutation({
    mutationFn: createDiocese,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dioceses'] });
      showNotification('Diocese cadastrada com sucesso!', 'success');
      setModalDioceseOpen(false);
    },
    onError: (err) => showNotification(extractErrorMessage(err, 'Erro ao cadastrar diocese'), 'error'),
  });

  const handleOpenNovaUnidade = () => {
    setUnidadeSelecionada(null);
    setModalUnidadeOpen(true);
  };

  const handleOpenEditarUnidade = (u: UnidadeTerritorial) => {
    setUnidadeSelecionada(u);
    setModalUnidadeOpen(true);
  };

  const handleOpenConfirmDelete = (u: UnidadeTerritorial) => {
    setUnidadeParaExcluir(u);
    setDeleteConfirmOpen(true);
  };

  const handleSaveUnidade = (data: UnidadeTerritorialFormData) => {
    if (unidadeSelecionada) {
      updateUnidadeMutation.mutate({ id: unidadeSelecionada.id, data });
    } else {
      createUnidadeMutation.mutate(data);
    }
  };

  const matrizesDisponiveis = useMemo(() => unidades.filter((u) => u.tipo === 'MATRIZ'), [unidades]);

  const unidadesFiltradas = useMemo(() => {
    if (!busca.trim()) return unidades;
    const termo = busca.toLowerCase();
    return unidades.filter(
      (u) =>
        (u.nome && u.nome.toLowerCase().includes(termo)) ||
        (u.padroeiro && u.padroeiro.toLowerCase().includes(termo)) ||
        (u.enderecoCidade && u.enderecoCidade.toLowerCase().includes(termo))
    );
  }, [unidades, busca]);

  const unidadesPaginadas = useMemo(() => {
    return unidadesFiltradas.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [unidadesFiltradas, page, rowsPerPage]);

  return (
    <Stack spacing={3}>
      <PageHeader
        title="Governo & Território"
        subtitle="Gestão canônica de circunscrição diocesana, provisão pastoral do Pároco e administração física de Igreja Matriz e Comunidades."
        icon={<ChurchIcon sx={{ fontSize: 32, color: 'primary.main' }} />}
        actions={
          podeGerenciar && (
            <Stack direction="row" spacing={1}>
              <ActionButton
                title="Nova Diocese"
                icon={<AccountBalanceIcon />}
                variant="outlined"
                color="secondary"
                onClick={() => setModalDioceseOpen(true)}
              />
              <ActionButton
                title="Governo Eclesiástico"
                icon={<ChurchIcon />}
                variant="outlined"
                color="primary"
                onClick={() => setModalGovernoOpen(true)}
              />
              <ActionButton
                title="Nova Unidade Territorial"
                icon={<AddHomeWorkIcon />}
                variant="contained"
                color="primary"
                onClick={handleOpenNovaUnidade}
              />
            </Stack>
          )
        }
      />

      <GovernoEclesiasticoCard governo={governo} isLoading={isLoadingGoverno} />

      {/* Pesquisa e Filtros */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ maxWidth: 400 }}>
          <SearchField
            value={busca}
            onChange={(val) => {
              setBusca(val);
              setPage(0);
            }}
            placeholder="Pesquisar por nome, padroeiro ou cidade..."
          />
        </Box>
      </Paper>

      <UnidadesTerritoriaisTabela
        unidades={unidadesPaginadas}
        totalCount={unidadesFiltradas.length}
        isLoading={isLoadingUnidades}
        podeGerenciar={podeGerenciar}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={setRowsPerPage}
        onVisualizar={setUnidadeVisualizando}
        onEditar={handleOpenEditarUnidade}
        onExcluir={handleOpenConfirmDelete}
      />

      {/* Modais */}
      {unidadeVisualizando && (
        <UnidadeTerritorialViewModal
          open={Boolean(unidadeVisualizando)}
          onClose={() => setUnidadeVisualizando(null)}
          unidade={unidadeVisualizando}
          clerigos={clerigos}
        />
      )}

      {modalUnidadeOpen && (
        <UnidadeTerritorialFormModal
          open={modalUnidadeOpen}
          onClose={() => setModalUnidadeOpen(false)}
          onSave={handleSaveUnidade}
          unidade={unidadeSelecionada}
          isPending={createUnidadeMutation.isPending || updateUnidadeMutation.isPending}
          matrizesDisponiveis={matrizesDisponiveis}
          clerigos={clerigos}
        />
      )}

      {modalGovernoOpen && (
        <GovernoEclesiasticoModal
          open={modalGovernoOpen}
          onClose={() => setModalGovernoOpen(false)}
          onSave={(data: GovernoEclesiasticoFormData) => saveGovernoMutation.mutate(data)}
          governo={governo}
          dioceses={dioceses}
          clerigos={clerigos}
          isPending={saveGovernoMutation.isPending}
        />
      )}

      {modalDioceseOpen && (
        <DioceseFormModal
          open={modalDioceseOpen}
          onClose={() => setModalDioceseOpen(false)}
          onSave={(data: DioceseFormData) => createDioceseMutation.mutate(data)}
          isPending={createDioceseMutation.isPending}
        />
      )}

      {/* Confirmação de Exclusão */}
      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Confirmar Exclusão</DialogTitle>
        <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
          <DialogContentText>
            Tem certeza de que deseja remover a unidade territorial{' '}
            <strong>{unidadeParaExcluir?.nome}</strong>? Essa operação não pode ser desfeita.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <ActionButton
            title="Cancelar"
            icon={<CloseIcon />}
            onClick={() => setDeleteConfirmOpen(false)}
            color="secondary"
          />
          <ActionButton
            title="Excluir"
            icon={<DeleteIcon />}
            onClick={() => unidadeParaExcluir && deleteUnidadeMutation.mutate(unidadeParaExcluir.id)}
            color="error"
            disabled={deleteUnidadeMutation.isPending}
          />
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default UnidadesTerritoriais;
