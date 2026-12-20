import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  Box,
  Card,
  Container,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import EditIcon from '@mui/icons-material/Edit';
import PostAddIcon from '@mui/icons-material/PostAdd';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useAuth } from '@/contextos/iam/presentation/auth/AuthContext';
import PageHeader from '@/shared/presentation/components/PageHeader';
import ActionButton from '@/shared/presentation/components/ActionButton';
import TableActionMenu from '@/shared/presentation/components/TableActionMenu';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import { getProjetoStatusMeta } from '@/shared/utils/statusMeta/projetoStatus';
import {
  canManageProjetos as userCanManageProjetos,
  canTransitionProjeto as userCanTransitionProjeto,
  isGlobalCreator as userIsGlobalCreator,
} from '@/contextos/iam/presentation/auth/permissions';
import { getOrganizacoes } from '@/contextos/organizacao/infrastructure/http/organizacoes';
import { Projeto } from '@/shared/domain/types/types';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { extractErrorMessage } from '@/shared/utils/errorUtils';
import {
  cancelarProjeto,
  concluirProjeto,
  iniciarProjeto,
  salvarProjeto,
} from '@/contextos/projeto/infrastructure/http/projetos';
import { useProjetoResumo, useProjetos } from '@/contextos/projeto/presentation/hooks/useProjetosQueries';
import { ProjetoFormModal } from '@/contextos/projeto/presentation/components/projetos/ProjetoFormModal';
import { ProjetoDetalheDrawer } from '@/contextos/projeto/presentation/components/projetos/ProjetoDetalheDrawer';
import { ProjetoTransicaoDialog } from '@/contextos/projeto/presentation/components/projetos/ProjetoTransicaoDialog';

const Projetos = () => {
  const { user } = useAuth();
  const { showError, showSuccess } = useNotification();

  const projetosQuery = useProjetos();
  const organizacoesQuery = useQuery({ queryKey: ['organizacoes'], queryFn: getOrganizacoes });
  const projects = projetosQuery.data ?? [];
  const organizations = useMemo(() => organizacoesQuery.data ?? [], [organizacoesQuery.data]);
  const isLoading = projetosQuery.isLoading || organizacoesQuery.isLoading;

  // Drawer states (Project Details & Summary)
  const [selectedProject, setSelectedProject] = useState<Projeto | null>(null);
  const resumoQuery = useProjetoResumo(selectedProject?.id);
  const resumo = resumoQuery.data ?? null;
  const isLoadingResumo = resumoQuery.isFetching;

  // Dialog states (Create / Edit Form)
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formId, setFormId] = useState('');
  const [formNome, setFormNome] = useState('');
  const [formDescricao, setFormDescricao] = useState('');
  const [formOrgId, setFormOrgId] = useState('');
  const [formInicio, setFormInicio] = useState('');
  const [formFim, setFormFim] = useState('');
  const [formStatus, setFormStatus] = useState<Projeto['status']>('ABERTO');

  // Status transition states
  const [transitionDialogOpen, setTransitionDialogOpen] = useState(false);
  const [transitionType, setTransitionType] = useState<'INICIAR' | 'CONCLUIR' | 'CANCELAR' | null>(null);
  const [cancelarEventos, setCancelarEventos] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);



  // 1. Permission checks
  const canManageProjetos = () => {
    return userCanManageProjetos(user);
  };

  const canTransitionProjeto = (project: Projeto) =>
    userCanTransitionProjeto(user, project.organizacaoResponsavelId);

  const getSelectableOrgs = useCallback(() => {
    if (userIsGlobalCreator(user)) {
      return organizations;
    }
    if (user && Array.isArray(user.organizations)) {
      return user.organizations;
    }
    return [];
  }, [organizations, user]);

  const [page, setPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);

  // Refetch manual dos projetos (ex.: após criar/editar/transicionar status) — o resumo
  // do projeto selecionado já refaz sozinho via `queryKey` quando `selectedProject` muda.
  const refetchProjetos = () => projetosQuery.refetch();

  const handleRowClick = (project: Projeto) => {
    setSelectedProject(project);
  };

  // 4. Form Actions
  const handleOpenCreate = useCallback(() => {
    setFormId('');
    setFormNome('');
    setFormDescricao('');

    // Auto-select first available organization if limited
    const selectable = getSelectableOrgs();
    setFormOrgId(selectable.length > 0 ? selectable[0].id : '');

    // Set default dates (today to +3 months)
    const today = new Date().toISOString().split('T')[0];
    const threeMonthsLater = new Date();
    threeMonthsLater.setMonth(threeMonthsLater.getMonth() + 3);
    const endDate = threeMonthsLater.toISOString().split('T')[0];

    setFormInicio(today);
    setFormFim(endDate);
    setFormStatus('ABERTO');
    setIsEditMode(false);
    setDialogOpen(true);
  }, [getSelectableOrgs]);

  // Abre o formulário de criação automaticamente quando chega de "Novo Projeto" no dashboard
  // (`/projects?novo=1`), depois limpa o parâmetro para não reabrir em refresh/voltar.
  const abriuPorParametro = useRef(false);
  useEffect(() => {
    if (isLoading || abriuPorParametro.current) return;
    if (new URLSearchParams(window.location.search).get('novo') !== '1') return;
    abriuPorParametro.current = true;
    handleOpenCreate();
    window.history.replaceState({}, '', window.location.pathname);
  }, [isLoading, handleOpenCreate]);

  const handleOpenEdit = (project: Projeto) => {
    // TableCell já chama e.stopPropagation() antes de disparar o onClick da TableRow
    setFormId(project.id);
    setFormNome(project.nome);
    setFormDescricao(project.descricao || '');
    setFormOrgId(project.organizacaoResponsavelId);

    // Format dates to YYYY-MM-DD
    setFormInicio(project.inicio ? project.inicio.split('T')[0] : '');
    setFormFim(project.fim ? project.fim.split('T')[0] : '');
    setFormStatus(project.status);
    setIsEditMode(true);



    setDialogOpen(true);
  };

  const saveProjetoMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      salvarProjeto(isEditMode ? formId : null, payload),
  });

  const handleSave = async () => {
    if (!formNome.trim()) {
      showError('O nome do projeto é obrigatório.');
      return;
    }
    if (!formOrgId) {
      showError('A organização responsável é obrigatória.');
      return;
    }
    if (!formInicio) {
      showError('A data de início é obrigatória.');
      return;
    }
    if (!formFim) {
      showError('A data de término é obrigatória.');
      return;
    }
    if (formInicio && formFim && new Date(formInicio) > new Date(formFim)) {
      showError('A data de início não pode ser posterior à data de término.');
      return;
    }

    const payload: Record<string, unknown> = {
      nome: formNome,
      descricao: formDescricao || null,
      organizacaoResponsavelId: formOrgId,
      inicio: new Date(formInicio).toISOString(),
      fim: new Date(formFim).toISOString(),
    };

    if (isEditMode) {
      payload.status = formStatus;
    }

    try {
      if (isEditMode) {
        await saveProjetoMutation.mutateAsync(payload);
        showSuccess('Projeto atualizado com sucesso!');
      } else {
        const response = await saveProjetoMutation.mutateAsync(payload);
        if (response.status === 202) {
          showSuccess('Solicitação de criação de projeto encaminhada para aprovação (Ano Paroquial bloqueado).');
        } else {
          showSuccess('Projeto criado com sucesso!');
        }
      }
      setDialogOpen(false);
      refetchProjetos();
    } catch (err: unknown) {
      showError(extractErrorMessage(err, 'Erro ao salvar projeto.'));
    }
  };

  const handleOpenTransition = (type: 'INICIAR' | 'CONCLUIR' | 'CANCELAR') => {
    setTransitionType(type);
    setCancelarEventos(false);
    setTransitionDialogOpen(true);
  };

  const handleTransitionSubmit = async () => {
    if (!selectedProject || !transitionType) return;
    setIsTransitioning(true);
    try {
      if (transitionType === 'INICIAR') {
        const updated = await iniciarProjeto(selectedProject.id);
        showSuccess('Projeto iniciado com sucesso!');
        setSelectedProject(updated);
      } else if (transitionType === 'CONCLUIR') {
        const updated = await concluirProjeto(selectedProject.id);
        showSuccess('Projeto concluído com sucesso!');
        setSelectedProject(updated);
      } else if (transitionType === 'CANCELAR') {
        const res = await cancelarProjeto(selectedProject.id, cancelarEventos);
        if (res.status === 'PENDENTE' || ('tipoSolicitacao' in res && res.tipoSolicitacao === 'CANCELAMENTO')) {
          showSuccess('Solicitação de cancelamento encaminhada para aprovação.');
        } else {
          showSuccess('Projeto cancelado com sucesso!');
        }
        setSelectedProject(null);
      }
      setTransitionDialogOpen(false);
      refetchProjetos();
    } catch (err: unknown) {
      showError(extractErrorMessage(err, 'Erro ao processar transição de status.'));
    } finally {
      setIsTransitioning(false);
    }
  };

  // 5. Utility formatting
  const getOrgName = (orgId: string) => {
    const org = organizations.find((o) => o.id === orgId);
    return org ? org.nome : 'N/A';
  };

  const formatDate = (isoStr: string | null) => {
    if (!isoStr) return '-';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
    } catch {
      return '-';
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <PageHeader
        icon={<AssignmentTurnedInIcon sx={{ fontSize: 32, color: 'primary.main' }} />}
        title="Projetos Paroquiais"
        subtitle="Gerencie a criação, acompanhamento e prazos dos projetos pastorais e paroquiais."
        actions={
          canManageProjetos() && (
            <ActionButton title="Novo Projeto" icon={<PostAddIcon />} color="primary" onClick={handleOpenCreate} />
          )
        }
      />

      {isLoading ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Skeleton variant="rectangular" height={56} />
          <Skeleton variant="rectangular" height={56} />
          <Skeleton variant="rectangular" height={56} />
          <Skeleton variant="rectangular" height={56} />
        </Box>
      ) : projects.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center', bgcolor: 'background.paper' }}>
          <Typography variant="h6" color="textSecondary" gutterBottom>
            Nenhum projeto cadastrado.
          </Typography>
          {canManageProjetos() && (
            <ActionButton title="Cadastrar Novo Projeto" icon={<PostAddIcon />} color="primary" onClick={handleOpenCreate} />
          )}
        </Card>
      ) : (
        <TableContainer component={Paper}>
            <Table>
              <TableHead sx={{ backgroundColor: 'action.hover' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Nome</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Responsável</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Início</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Término</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700, textAlign: 'right' }}>Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {projects
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((project) => (
                    <TableRow
                      key={project.id}
                      hover
                      tabIndex={0}
                      role="button"
                      onClick={() => handleRowClick(project)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleRowClick(project);
                        }
                      }}
                      sx={{ cursor: 'pointer', '&:last-child td, &:last-child th': { border: 0 } }}
                    >
                      <TableCell sx={{ fontWeight: 600 }}>{project.nome}</TableCell>
                      <TableCell>{getOrgName(project.organizacaoResponsavelId)}</TableCell>
                      <TableCell>{formatDate(project.inicio)}</TableCell>
                      <TableCell>{formatDate(project.fim)}</TableCell>
                      <TableCell>
                        <StatusIcon {...getProjetoStatusMeta(project.status)} variant="outlined" />
                      </TableCell>
                      <TableCell sx={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                        <TableActionMenu
                          actions={[
                            { label: 'Visualizar detalhes', icon: <VisibilityIcon fontSize="small" color="primary" />, onClick: () => handleRowClick(project) },
                            ...(canManageProjetos()
                              ? [{ label: 'Editar projeto', icon: <EditIcon fontSize="small" color="primary" />, onClick: () => handleOpenEdit(project) }]
                              : []),
                          ]}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
              <SearchableTablePagination colSpan={6}
                rowsPerPageOptions={[5, 10, 25]}
                count={projects.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={(_, newPage) => setPage(newPage)}
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value, 10));
                  setPage(0);
                }}
                labelRowsPerPage="Linhas por página:"
                labelDisplayedRows={({ from, to, count }) =>
                  `${from}–${to} de ${count !== -1 ? count : `mais de ${to}`}`
                }
              />
            </Table>
          </TableContainer>
      )}

      <ProjetoFormModal
        open={dialogOpen}
        isEditMode={isEditMode}
        formNome={formNome}
        formDescricao={formDescricao}
        formOrgId={formOrgId}
        formInicio={formInicio}
        formFim={formFim}
        formStatus={formStatus}
        organizacoes={getSelectableOrgs()}
        onClose={() => setDialogOpen(false)}
        onSave={handleSave}
        onNomeChange={setFormNome}
        onDescricaoChange={setFormDescricao}
        onOrgIdChange={setFormOrgId}
        onInicioChange={setFormInicio}
        onFimChange={setFormFim}
        onStatusChange={setFormStatus}
      />

      <ProjetoDetalheDrawer
        project={selectedProject}
        resumo={resumo}
        isLoadingResumo={isLoadingResumo}
        orgName={selectedProject ? getOrgName(selectedProject.organizacaoResponsavelId) : ''}
        canManage={canManageProjetos()}
        canTransition={selectedProject ? canTransitionProjeto(selectedProject) : false}
        formatDate={formatDate}
        onClose={() => setSelectedProject(null)}
        onEdit={handleOpenEdit}
        onTransition={handleOpenTransition}
      />

      <ProjetoTransicaoDialog
        open={transitionDialogOpen}
        transitionType={transitionType}
        cancelarEventos={cancelarEventos}
        isTransitioning={isTransitioning}
        onClose={() => setTransitionDialogOpen(false)}
        onCancelarEventosChange={setCancelarEventos}
        onConfirm={handleTransitionSubmit}
      />
    </Container>
  );
};

export default Projetos;
