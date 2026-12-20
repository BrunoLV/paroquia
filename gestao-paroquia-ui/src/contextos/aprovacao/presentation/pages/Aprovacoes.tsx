import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Box, Card, Container, Tab, Tabs, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import EventNoteIcon from '@mui/icons-material/EventNote';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import {
  decideAprovacao,
  getAprovacaoOcorrencias,
  getAprovacoes,
  reexecutarAprovacao,
} from '@/contextos/aprovacao/infrastructure/http/aprovacoes';
import { AprovacaoEventoDrawer } from '@/contextos/aprovacao/presentation/components/AprovacaoEventoDrawer';
import { AprovacaoProjetoDrawer } from '@/contextos/aprovacao/presentation/components/AprovacaoProjetoDrawer';
import { AprovacoesEventosTabela } from '@/contextos/aprovacao/presentation/components/AprovacoesEventosTabela';
import { AprovacoesProjetosTabela } from '@/contextos/aprovacao/presentation/components/AprovacoesProjetosTabela';
import { AprovacoesUsuariosTabela } from '@/contextos/aprovacao/presentation/components/AprovacoesUsuariosTabela';
import {
  parsePayload,
  TipoAprovacaoTab,
} from '@/contextos/aprovacao/presentation/components/aprovacaoUtils';
import { approveUsuario, getUsuarios } from '@/contextos/iam/infrastructure/http/usuarios';
import { useAuth } from '@/contextos/iam/presentation/auth/AuthContext';
import {
  canApproveUsuario,
  canHomologarSacramento,
} from '@/contextos/iam/presentation/auth/permissions';
import { getLocais } from '@/contextos/local/infrastructure/http/locais';
import { getAtivos } from '@/contextos/patrimonio/infrastructure/http/ativos';
import {
  decidirAprovacaoProjeto,
  obterAprovacoesProjeto,
} from '@/contextos/projeto/infrastructure/http/projetos';
import { useProjetos } from '@/contextos/projeto/presentation/hooks/useProjetosQueries';
import VinculosPendentesPanel from '@/contextos/sacramento/presentation/components/VinculosPendentesPanel';
import { AprovacaoResponse, ProjetoAprovacaoResponse } from '@/shared/domain/types/types';
import logger from '@/shared/infrastructure/logging/logger';
import PageHeader from '@/shared/presentation/components/PageHeader';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { extractErrorMessage } from '@/shared/utils/errorUtils';

const STATUSES: ('PENDENTE' | 'APROVADA' | 'REPROVADA' | 'FALHA_EXECUCAO')[] = [
  'PENDENTE',
  'APROVADA',
  'REPROVADA',
  'FALHA_EXECUCAO',
];

/**
 * Caixa de entrada de aprovações pastorais (eventos, projetos, usuários e vínculos sacramentais).
 * Delega tabelas e drawers aos componentes em `components/`.
 */
const Aprovacoes = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { showError, showSuccess } = useNotification();

  const [tipoAprovacao, setTipoAprovacao] = useState<TipoAprovacaoTab>('EVENTOS');
  const [tabValue, setTabValue] = useState(0);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [projPage, setProjPage] = useState(0);
  const [projRowsPerPage, setProjRowsPerPage] = useState(10);
  const [usersPage, setUsersPage] = useState(0);
  const [usersRowsPerPage, setUsersRowsPerPage] = useState(10);
  const [aprovacaoSelecionada, setAprovacaoSelecionada] = useState<AprovacaoResponse | null>(null);
  const [aprovacaoProjetoSelecionada, setAprovacaoProjetoSelecionada] =
    useState<ProjetoAprovacaoResponse | null>(null);
  const [observacao, setObservacao] = useState('');
  const projetosQuery = useProjetos();

  const projectsMap = useMemo(() => {
    const mapping: Record<string, string> = {};
    (projetosQuery.data ?? []).forEach((p) => {
      mapping[p.id] = p.nome;
    });
    return mapping;
  }, [projetosQuery.data]);

  const currentStatus = STATUSES[tabValue];
  const projectStatus = (tabValue === 3 ? 'PENDENTE' : STATUSES[tabValue]) as
    | 'PENDENTE'
    | 'APROVADA'
    | 'REPROVADA';

  const { data, isLoading, isError } = useQuery({
    queryKey: ['aprovacoes', currentStatus, page, size],
    queryFn: () => getAprovacoes(currentStatus, page, size),
    enabled: tipoAprovacao === 'EVENTOS',
  });

  const {
    data: projectData,
    isLoading: isProjectLoading,
    isError: isProjectError,
  } = useQuery({
    queryKey: ['aprovacoesProjeto', projectStatus],
    queryFn: () => obterAprovacoesProjeto(projectStatus),
    enabled: tipoAprovacao === 'PROJETOS',
  });

  const {
    data: usersData = [],
    isLoading: isUsersLoading,
    isError: isUsersError,
  } = useQuery({
    queryKey: ['usuarios'],
    queryFn: getUsuarios,
    enabled: tipoAprovacao === 'USUARIOS',
  });

  const { data: ocorrenciasFilhas } = useQuery<AprovacaoResponse[]>({
    queryKey: ['aprovacao-ocorrencias', aprovacaoSelecionada?.id],
    queryFn: () => getAprovacaoOcorrencias(aprovacaoSelecionada!.id),
    enabled: Boolean(
      aprovacaoSelecionada?.id &&
        aprovacaoSelecionada?.totalOcorrenciasFilhas &&
        aprovacaoSelecionada.totalOcorrenciasFilhas > 0,
    ),
  });

  const { data: locaisList = [] } = useQuery({ queryKey: ['locais'], queryFn: getLocais });
  const { data: ativosList = [] } = useQuery({ queryKey: ['ativos'], queryFn: getAtivos });

  const locaisMap = useMemo(() => {
    const map = new Map<string, string>();
    if (Array.isArray(locaisList)) locaisList.forEach((loc) => map.set(loc.id, loc.nome));
    return map;
  }, [locaisList]);

  const ativosMap = useMemo(() => {
    const map = new Map<string, string>();
    if (Array.isArray(ativosList)) ativosList.forEach((at) => map.set(at.id, at.nome));
    return map;
  }, [ativosList]);

  const todasFilhasDecididas = Boolean(
    aprovacaoSelecionada?.totalOcorrenciasFilhas &&
      aprovacaoSelecionada.totalOcorrenciasFilhas > 0 &&
      ocorrenciasFilhas &&
      ocorrenciasFilhas.length > 0 &&
      ocorrenciasFilhas.every((item) => item.status !== 'PENDENTE'),
  );

  const temConflitoRecurso = useMemo(() => {
    if (!aprovacaoSelecionada?.conflitosJson) return false;
    try {
      const list = JSON.parse(aprovacaoSelecionada.conflitosJson);
      if (!Array.isArray(list)) return false;
      return list.some((c: { tipo?: string; tipoConflito?: string }) => {
        const t = (c.tipo || c.tipoConflito || '').toUpperCase();
        return t === 'LOCAL' || t === 'ATIVO';
      });
    } catch {
      return false;
    }
  }, [aprovacaoSelecionada]);

  const approveUserMutation = useMutation({
    mutationFn: (userId: string) => approveUsuario(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usuarios'] });
      showSuccess('Usuário aprovado com sucesso!');
    },
    onError: (error: unknown) => showError(extractErrorMessage(error, 'Erro ao aprovar usuário.')),
  });

  const decisionMutation = useMutation({
    mutationFn: (vars: { id: string; status: 'APROVADA' | 'REPROVADA'; observacao: string }) =>
      decideAprovacao(vars.id, { status: vars.status, observacao: vars.observacao }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['aprovacoes'] });
      queryClient.invalidateQueries({ queryKey: ['aprovacao-ocorrencias'] });
      showSuccess(
        variables.status === 'APROVADA'
          ? 'Solicitação aprovada com sucesso!'
          : 'Solicitação rejeitada com sucesso!',
      );
      setAprovacaoSelecionada((prev) => (prev ? { ...prev, status: variables.status } : null));
      setObservacao('');
    },
    onError: (error: unknown) =>
      showError(extractErrorMessage(error, 'Erro ao registrar decisão.')),
  });

  const decidirOcorrenciaMutation = useMutation({
    mutationFn: (vars: { id: string; status: 'APROVADA' | 'REPROVADA'; observacao: string }) =>
      decideAprovacao(vars.id, { status: vars.status, observacao: vars.observacao }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['aprovacao-ocorrencias'] });
      queryClient.invalidateQueries({ queryKey: ['aprovacoes'] });
      showSuccess(
        variables.status === 'APROVADA'
          ? 'Ocorrência aprovada com sucesso!'
          : 'Ocorrência rejeitada com sucesso!',
      );
    },
    onError: (error: unknown) =>
      showError(extractErrorMessage(error, 'Erro ao registrar decisão da ocorrência.')),
  });

  const projectDecisionMutation = useMutation({
    mutationFn: (vars: { id: string; aprovado: boolean; observacao: string }) =>
      decidirAprovacaoProjeto(vars.id, vars.aprovado, vars.observacao),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['aprovacoesProjeto'] });
      showSuccess(
        variables.aprovado
          ? 'Solicitação de projeto aprovada com sucesso!'
          : 'Solicitação de projeto rejeitada com sucesso!',
      );
      setAprovacaoProjetoSelecionada(null);
      setObservacao('');
    },
    onError: (error: unknown) =>
      showError(extractErrorMessage(error, 'Erro ao registrar decisão.')),
  });

  const reexecutarMutation = useMutation({
    mutationFn: (id: string) => reexecutarAprovacao(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['aprovacoes'] });
      showSuccess('Solicitação reexecutada e aprovada com sucesso!');
      setAprovacaoSelecionada((prev) =>
        prev
          ? {
              ...prev,
              status: 'APROVADA',
              mensagemErroExecucao: null,
              tipoFalhaExecucao: null,
              detalheErroExecucao: null,
            }
          : null,
      );
    },
    onError: (error: unknown) => {
      showError(extractErrorMessage(error, 'Falha ao reexecutar aprovação.'));
      queryClient.invalidateQueries({ queryKey: ['aprovacoes'] });
    },
  });

  const handleRecadastrar = () => {
    if (!aprovacaoSelecionada) return;
    const payload = parsePayload(aprovacaoSelecionada.actionPayloadJson);
    if (payload) {
      try {
        sessionStorage.setItem('recadastro_evento_payload', JSON.stringify(payload));
      } catch (err) {
        logger.debug('Não foi possível salvar payload de recadastro no sessionStorage.', {
          componente: 'Aprovacoes',
          detalhes: err instanceof Error ? err.message : String(err),
        });
      }
    }
    showSuccess('Dados da proposta carregados para recadastro. Redirecionando para o calendário...');
    navigate('/calendario');
  };

  const sectionMeta = {
    EVENTOS: {
      icon: <EventNoteIcon sx={{ fontSize: 26, color: 'primary.main' }} />,
      title: 'Solicitações de Eventos Paroquiais',
      subtitle:
        'Gerencie e analise pedidos de inclusão, alteração e cancelamento de eventos no calendário.',
    },
    PROJETOS: {
      icon: <AssignmentTurnedInIcon sx={{ fontSize: 26, color: 'primary.main' }} />,
      title: 'Solicitações de Projetos Pastorais',
      subtitle: 'Analise as propostas de novos projetos pastorais submetidos para aprovação paroquial.',
    },
    USUARIOS: {
      icon: <PersonAddIcon sx={{ fontSize: 26, color: 'primary.main' }} />,
      title: 'Solicitações de Cadastro de Usuários',
      subtitle:
        'Homologue cadastros de usuários submetidos pela secretaria paroquial para liberar o acesso ao sistema.',
    },
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <PageHeader
        icon={<FactCheckIcon sx={{ fontSize: 32, color: 'primary.main' }} />}
        title="Solicitações de Aprovação"
        subtitle="Gerencie e analise as solicitações de alteração e novos eventos ou projetos no calendário paroquial."
      />

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs
          value={tipoAprovacao}
          onChange={(_, val: TipoAprovacaoTab) => {
            setTipoAprovacao(val);
            setTabValue(0);
            setPage(0);
            setAprovacaoSelecionada(null);
            setAprovacaoProjetoSelecionada(null);
          }}
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab label="Solicitações de Eventos" value="EVENTOS" sx={{ textTransform: 'none', fontWeight: 600 }} />
          <Tab label="Solicitações de Projetos" value="PROJETOS" sx={{ textTransform: 'none', fontWeight: 600 }} />
          {canApproveUsuario(user) && (
            <Tab label="Solicitações de Usuários" value="USUARIOS" sx={{ textTransform: 'none', fontWeight: 600 }} />
          )}
          {canHomologarSacramento(user) && (
            <Tab
              label="Vínculos Sacramentais"
              value="VINCULOS_SACRAMENTAIS"
              sx={{ textTransform: 'none', fontWeight: 600 }}
            />
          )}
        </Tabs>
      </Box>

      {tipoAprovacao === 'VINCULOS_SACRAMENTAIS' ? (
        <VinculosPendentesPanel />
      ) : (
        <Card sx={{ width: '100%', mb: 4, overflow: 'hidden' }}>
          <Tabs
            value={tabValue}
            onChange={(_, newValue: number) => {
              setTabValue(newValue);
              setPage(0);
            }}
            indicatorColor="primary"
            textColor="primary"
            sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}
          >
            <Tab label="Pendentes" />
            <Tab label={tipoAprovacao === 'USUARIOS' ? 'Ativos' : 'Aprovadas'} />
            {tipoAprovacao !== 'USUARIOS' && <Tab label="Rejeitadas" />}
            {tipoAprovacao === 'EVENTOS' && <Tab label="Falhas" />}
          </Tabs>

          <Box
            sx={{
              p: 2.5,
              pb: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              borderBottom: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Box sx={{ p: 1.2, bgcolor: 'rgba(26, 35, 126, 0.08)', display: 'flex' }}>
              {sectionMeta[tipoAprovacao].icon}
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 600, color: 'primary.main' }}>
                {sectionMeta[tipoAprovacao].title}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.2 }}>
                {sectionMeta[tipoAprovacao].subtitle}
              </Typography>
            </Box>
          </Box>

          {tipoAprovacao === 'EVENTOS' && (
            <AprovacoesEventosTabela
              data={data}
              isLoading={isLoading}
              isError={isError}
              page={page}
              size={size}
              onPageChange={(_, newPage) => setPage(newPage)}
              onRowsPerPageChange={(e) => {
                setSize(parseInt(e.target.value, 10));
                setPage(0);
              }}
              onSelecionar={setAprovacaoSelecionada}
            />
          )}

          {tipoAprovacao === 'PROJETOS' && (
            <AprovacoesProjetosTabela
              projectData={projectData}
              projectsMap={projectsMap}
              isLoading={isProjectLoading}
              isError={isProjectError}
              page={projPage}
              rowsPerPage={projRowsPerPage}
              onPageChange={setProjPage}
              onRowsPerPageChange={(newSize) => {
                setProjRowsPerPage(newSize);
                setProjPage(0);
              }}
              onSelecionar={setAprovacaoProjetoSelecionada}
            />
          )}

          {tipoAprovacao === 'USUARIOS' && (
            <AprovacoesUsuariosTabela
              usersData={usersData}
              tabValue={tabValue}
              isLoading={isUsersLoading}
              isError={isUsersError}
              podeAprovar={canApproveUsuario(user)}
              isPending={approveUserMutation.isPending}
              page={usersPage}
              rowsPerPage={usersRowsPerPage}
              onPageChange={setUsersPage}
              onRowsPerPageChange={(newSize) => {
                setUsersRowsPerPage(newSize);
                setUsersPage(0);
              }}
              onAprovar={(userId) => approveUserMutation.mutate(userId)}
            />
          )}
        </Card>
      )}

      <AprovacaoEventoDrawer
        aprovacao={aprovacaoSelecionada}
        observacao={observacao}
        temConflitoRecurso={temConflitoRecurso}
        todasFilhasDecididas={todasFilhasDecididas}
        isDecidindo={decisionMutation.isPending}
        isDecidindoOcorrencia={decidirOcorrenciaMutation.isPending}
        isReexecutando={reexecutarMutation.isPending}
        obterNomeLocal={(id) => locaisMap.get(id) || id}
        obterNomeAtivo={(id) => ativosMap.get(id) || id}
        onClose={() => setAprovacaoSelecionada(null)}
        onObservacaoChange={setObservacao}
        onDecidir={(id, status) => decisionMutation.mutate({ id, status, observacao })}
        onDecidirOcorrencia={(id, status) =>
          decidirOcorrenciaMutation.mutate({
            id,
            status,
            observacao: observacao || 'Decisão pontual da ocorrência da série',
          })
        }
        onReexecutar={(id) => reexecutarMutation.mutate(id)}
        onRecadastrar={handleRecadastrar}
      />

      <AprovacaoProjetoDrawer
        aprovacao={aprovacaoProjetoSelecionada}
        projectsMap={projectsMap}
        observacao={observacao}
        isDecidindo={projectDecisionMutation.isPending}
        onClose={() => setAprovacaoProjetoSelecionada(null)}
        onObservacaoChange={setObservacao}
        onDecidir={(id, aprovado) => projectDecisionMutation.mutate({ id, aprovado, observacao })}
      />
    </Container>
  );
};

export default Aprovacoes;
