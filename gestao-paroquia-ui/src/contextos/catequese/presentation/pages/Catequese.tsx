import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Paper, Stack, Tab, Tabs } from '@mui/material';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import PageHeader from '@/shared/presentation/components/PageHeader';
import { useAuth } from '@/contextos/iam/presentation/auth/AuthContext';
import { canManageCadastroFieis, canViewCatequese } from '@/contextos/iam/presentation/auth/permissions';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { extractErrorMessage } from '@/shared/utils/errorUtils';
import { getUnidadesTerritoriais } from '@/contextos/organizacao/infrastructure/http/unidadesTerritoriais';
import { getOrganizacoes } from '@/contextos/organizacao/infrastructure/http/organizacoes';
import { getLocais } from '@/contextos/local/infrastructure/http/locais';
import { getAtivos } from '@/contextos/patrimonio/infrastructure/http/ativos';
import { getFiel, getFieis } from '@/contextos/fiel/infrastructure/http/fieis';
import { FielCadastroDialog } from '@/contextos/fiel/presentation/components/fieis/FielCadastroDialog';
import {
  useAcessoCatequese,
  useCatequeseMutations,
  useCelebracoesCatequese,
  useInscricoesCatequese,
  useItinerariosCatequese,
  useMinistrosCatequistas,
  usePlanosCatequese,
  useTurmasCatequese,
} from '@/contextos/catequese/presentation/hooks/useCatequese';
import type {
  CelebracaoCatequese,
  ItinerarioCatequetico,
  InscricaoCatequese,
  MinistroCatequista,
  PlanoCatequese,
  TurmaCatequese,
} from '@/contextos/catequese/domain/catequese';
import { TurmasCatequeseTab } from '@/contextos/catequese/presentation/components/TurmasCatequeseTab';
import { TurmaFormModal } from '@/contextos/catequese/presentation/components/TurmaFormModal';
import { TurmaWorkspaceModal } from '@/contextos/catequese/presentation/components/TurmaWorkspaceModal';
import { InscricoesCatequeseTab } from '@/contextos/catequese/presentation/components/InscricoesCatequeseTab';
import { InscricaoCatequeseFormModal } from '@/contextos/catequese/presentation/components/InscricaoCatequeseFormModal';
import { InscricaoCatequeseViewModal } from '@/contextos/catequese/presentation/components/InscricaoCatequeseViewModal';
import { DiscernimentoAdmissaoTardiaDialog } from '@/contextos/catequese/presentation/components/DiscernimentoAdmissaoTardiaDialog';
import { ItinerariosCatequeseTab } from '@/contextos/catequese/presentation/components/ItinerariosCatequeseTab';
import { ItinerarioFormModal } from '@/contextos/catequese/presentation/components/ItinerarioFormModal';
import { ItinerarioViewModal } from '@/contextos/catequese/presentation/components/ItinerarioViewModal';
import { PlanosCatequeseTab } from '@/contextos/catequese/presentation/components/PlanosCatequeseTab';
import { PlanoCatequeseFormModal } from '@/contextos/catequese/presentation/components/PlanoCatequeseFormModal';
import { PlanoCatequeseViewModal } from '@/contextos/catequese/presentation/components/PlanoCatequeseViewModal';
import { MinistroCatequistaModal } from '@/contextos/catequese/presentation/components/MinistroCatequistaModal';
import { MinistroCatequistaViewModal } from '@/contextos/catequese/presentation/components/MinistroCatequistaViewModal';
import { CelebracoesCatequeseTab } from '@/contextos/catequese/presentation/components/CelebracoesCatequeseTab';
import { CelebracaoCatequeseFormModal } from '@/contextos/catequese/presentation/components/CelebracaoCatequeseFormModal';
import { CelebracaoCatequeseViewModal } from '@/contextos/catequese/presentation/components/CelebracaoCatequeseViewModal';
import { RelatoriosCatequeseTab } from '@/contextos/catequese/presentation/components/RelatoriosCatequeseTab';
import { MinhaCatequeseView } from '@/contextos/catequese/presentation/components/MinhaCatequeseView';

type AbaCatequese = 'TURMAS' | 'INSCRICOES' | 'ITINERARIOS' | 'PLANOS' | 'CELEBRACOES' | 'RELATORIOS';

/** Orquestradora fina do módulo Catequese (CIC 1983, Antiquum Ministerium, CNBB Doc. 107 e LGPD). */
const Catequese = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useNotification();
  const allowed = canViewCatequese(user);
  const canCadastrarFiel = canManageCadastroFieis(user);
  const { data: acesso, isLoading: loadingAcesso } = useAcessoCatequese(allowed);
  const isOnlyFiel = acesso?.nivel === 'PROPRIO_FIEL';
  const habilitadoGestao = allowed && Boolean(acesso) && !isOnlyFiel;

  const [aba, setAba] = useState<AbaCatequese>('TURMAS');
  const [turmaFormOpen, setTurmaFormOpen] = useState(false);
  const [editingTurma, setEditingTurma] = useState<TurmaCatequese | null>(null);
  const [workspaceTurmaId, setWorkspaceTurmaId] = useState<string | null>(null);
  const [inscricaoFormOpen, setInscricaoFormOpen] = useState(false);
  // Cadastro civil é do módulo fiel: aqui só se guarda se o diálogo está aberto (e qual fiel) e o id a selecionar.
  const [fielDialog, setFielDialog] = useState<{ open: boolean; fielId: string | null }>({ open: false, fielId: null });
  const [fielSelecionadoId, setFielSelecionadoId] = useState<string | null>(null);
  const [viewingInscricao, setViewingInscricao] = useState<InscricaoCatequese | null>(null);
  const [discernimentoAlvo, setDiscernimentoAlvo] = useState<InscricaoCatequese | null>(null);
  const [itinerarioFormOpen, setItinerarioFormOpen] = useState(false);
  const [viewingItinerario, setViewingItinerario] = useState<ItinerarioCatequetico | null>(null);
  const [editingItinerario, setEditingItinerario] = useState<ItinerarioCatequetico | null>(null);
  const [planoFormOpen, setPlanoFormOpen] = useState(false);
  const [viewingPlano, setViewingPlano] = useState<PlanoCatequese | null>(null);
  const [editingPlano, setEditingPlano] = useState<PlanoCatequese | null>(null);
  const [ministroFormOpen, setMinistroFormOpen] = useState(false);
  const [viewingMinistro, setViewingMinistro] = useState<MinistroCatequista | null>(null);
  const [editingMinistro, setEditingMinistro] = useState<MinistroCatequista | null>(null);
  const [celebracaoFormOpen, setCelebracaoFormOpen] = useState(false);
  const [viewingCelebracao, setViewingCelebracao] = useState<CelebracaoCatequese | null>(null);

  const { data: planos = [] } = usePlanosCatequese(habilitadoGestao);
  const { data: itinerarios = [] } = useItinerariosCatequese(habilitadoGestao);
  const { data: ministros = [] } = useMinistrosCatequistas(habilitadoGestao);
  const { data: turmas = [] } = useTurmasCatequese(habilitadoGestao);
  const { data: inscricoes = [] } = useInscricoesCatequese(undefined, habilitadoGestao);
  const { data: celebracoes = [] } = useCelebracoesCatequese(undefined, habilitadoGestao);

  const { data: unidadesData = [] } = useQuery({ queryKey: ['unidades-territoriais'], queryFn: getUnidadesTerritoriais, enabled: habilitadoGestao });
  const { data: orgsData = [] } = useQuery({ queryKey: ['organizacoes'], queryFn: getOrganizacoes, enabled: habilitadoGestao });
  const { data: locaisData = [] } = useQuery({ queryKey: ['locais'], queryFn: getLocais, enabled: habilitadoGestao });
  const { data: ativosData = [] } = useQuery({ queryKey: ['ativos'], queryFn: getAtivos, enabled: habilitadoGestao && (Boolean(workspaceTurmaId) || celebracaoFormOpen) });
  const { data: fieisData = [] } = useQuery({ queryKey: ['fieis'], queryFn: getFieis, enabled: habilitadoGestao && (inscricaoFormOpen || ministroFormOpen || Boolean(workspaceTurmaId)) });

  const mutations = useCatequeseMutations();

  const { data: fielDetalhe } = useQuery({
    queryKey: ['fiel', fielSelecionadoId],
    queryFn: () => getFiel(fielSelecionadoId!),
    enabled: habilitadoGestao && inscricaoFormOpen && Boolean(fielSelecionadoId),
  });
  const fielOrigem = useMemo(() => (fielDetalhe && fielSelecionadoId ? {
    id: fielSelecionadoId,
    unidadeTerritorialId: fielDetalhe.igrejaFrequenta?.id ?? null,
    responsavelNome: fielDetalhe.responsavelMenorNome ?? null,
    responsavelCpf: fielDetalhe.responsavelMenorCpf ?? null,
    jaBatizado: fielDetalhe.batizado,
    jaFezPrimeiraEucaristia: fielDetalhe.primeiraComunhao,
    jaCrismado: fielDetalhe.crismado,
  } : null), [fielDetalhe, fielSelecionadoId]);

  const unidades = useMemo(() => unidadesData.map((u) => ({ id: u.id, nome: u.nome })), [unidadesData]);

  if (!allowed) {
    return (
      <Stack spacing={3}>
        <PageHeader icon={<AutoStoriesIcon />} title="Catequese" subtitle="Iniciação à Vida Cristã, turmas, itinerários e sacramentos" />
        <Alert severity="error">Acesso negado ao módulo Catequese para o perfil atual (LGPD / CIC 1983).</Alert>
      </Stack>
    );
  }

  if (loadingAcesso) {
    return (
      <Stack spacing={3}>
        <PageHeader icon={<AutoStoriesIcon />} title="Catequese" subtitle="Carregando permissões..." />
      </Stack>
    );
  }

  if (isOnlyFiel) {
    return (
      <Stack spacing={3}>
        <PageHeader icon={<AutoStoriesIcon />} title="Minha Catequese" subtitle="Suas inscrições, próximos encontros e celebrações" />
        <MinhaCatequeseView />
      </Stack>
    );
  }

  const organizacoes = orgsData.filter((o) => o.ativo).map((o) => ({ id: o.id, nome: o.nome }));
  const locais = locaisData.map((l) => ({ id: l.id, nome: l.nome }));
  const ativos = ativosData.map((a) => ({ id: a.id, nome: a.nome }));
  const fieis = fieisData.filter((f) => Boolean(f.nome)).map((f) => ({ id: f.fielId ?? f.id, nome: f.nome ?? '', dataNascimento: f.dataNascimento }));
  const workspaceTurma = turmas.find((t) => t.id === workspaceTurmaId) ?? null;

  const executar = async (fn: () => Promise<unknown>, okMsg: string, errMsg: string, onDone?: () => void) => {
    try {
      await fn();
      if (okMsg) showSuccess(okMsg);
      onDone?.();
    } catch (err: unknown) {
      showError(extractErrorMessage(err, errMsg));
    }
  };

  return (
    <Stack spacing={3}>
      <PageHeader
        icon={<AutoStoriesIcon />}
        title="Catequese"
        subtitle="Planos, itinerários e materiais, turmas com agenda vinculada, diário de bordo, inscrições e celebrações"
      />

      <Paper sx={{ px: 1 }}>
        <Tabs value={aba} onChange={(_, v: AbaCatequese) => setAba(v)} variant="scrollable" scrollButtons="auto">
          <Tab value="TURMAS" label="Turmas" />
          <Tab value="INSCRICOES" label="Inscrições" />
          <Tab value="ITINERARIOS" label="Itinerários" />
          <Tab value="PLANOS" label="Planos & Ministros" />
          <Tab value="CELEBRACOES" label="Celebrações" />
          <Tab value="RELATORIOS" label="Relatórios" />
        </Tabs>
      </Paper>

      {aba === 'TURMAS' && (
        <TurmasCatequeseTab
          turmas={turmas}
          canManage={Boolean(acesso?.podeGerenciarTurmas)}
          onNova={() => { setEditingTurma(null); setTurmaFormOpen(true); }}
          onEditar={(t) => { setEditingTurma(t); setTurmaFormOpen(true); }}
          onAbrirWorkspace={(t) => setWorkspaceTurmaId(t.id)}
        />
      )}
      {aba === 'INSCRICOES' && (
        <InscricoesCatequeseTab
          inscricoes={inscricoes}
          canManage={Boolean(acesso?.podeGerenciarInscricoes)}
          canDecidirTardia={Boolean(acesso?.podeDecidirAdmissaoTardia)}
          onNova={() => setInscricaoFormOpen(true)}
          onVisualizar={setViewingInscricao}
          onDecidirTardia={setDiscernimentoAlvo}
          onAtualizarStatus={(id, status) => executar(() => mutations.atualizarStatusInscricao.mutateAsync({ id, status }), 'Status atualizado.', 'Erro ao atualizar status.')}
        />
      )}
      {aba === 'ITINERARIOS' && (
        <ItinerariosCatequeseTab
          itinerarios={itinerarios}
          canManage={Boolean(acesso?.podeGerenciarItinerarios)}
          onNovo={() => { setEditingItinerario(null); setItinerarioFormOpen(true); }}
          onVisualizar={setViewingItinerario}
          onEditar={(i) => { setEditingItinerario(i); setItinerarioFormOpen(true); }}
        />
      )}
      {aba === 'PLANOS' && (
        <PlanosCatequeseTab
          planos={planos}
          ministros={ministros}
          canManagePlanos={Boolean(acesso?.podeGerenciarPlanos)}
          canHomologar={Boolean(acesso?.podeHomologarPlano)}
          canManageMinistros={Boolean(acesso?.podeGerenciarMinistros)}
          onNovoPlano={() => { setEditingPlano(null); setPlanoFormOpen(true); }}
          onVisualizarPlano={setViewingPlano}
          onEditarPlano={(p) => { setEditingPlano(p); setPlanoFormOpen(true); }}
          onHomologarPlano={(id) => executar(() => mutations.homologarPlano.mutateAsync(id), 'Plano homologado.', 'Erro ao homologar plano.')}
          onEncerrarPlano={(id) => executar(() => mutations.encerrarPlano.mutateAsync(id), 'Plano encerrado.', 'Erro ao encerrar plano.')}
          onNovoMinistro={() => { setEditingMinistro(null); setMinistroFormOpen(true); }}
          onVisualizarMinistro={setViewingMinistro}
          onEditarMinistro={(m) => { setEditingMinistro(m); setMinistroFormOpen(true); }}
        />
      )}
      {aba === 'CELEBRACOES' && (
        <CelebracoesCatequeseTab
          celebracoes={celebracoes}
          canManage={Boolean(acesso?.podeGerenciarCelebracoes)}
          canGerarRascunhos={Boolean(acesso?.podeGerarRascunhosSacramentos)}
          onNova={() => setCelebracaoFormOpen(true)}
          onVisualizar={setViewingCelebracao}
          onAtualizarStatus={(id, status) => executar(() => mutations.atualizarStatusCelebracao.mutateAsync({ id, status }), 'Status atualizado.', 'Erro ao atualizar celebração.')}
          onGerarRascunhos={(id) => executar(
            async () => {
              const r = await mutations.gerarRascunhos.mutateAsync(id);
              showSuccess(`${r.rascunhosGerados} rascunho(s) criado(s) em Sacramentos (status DRAFT).`);
            },
            '',
            'Erro ao gerar rascunhos em Sacramentos.',
          )}
        />
      )}
      {aba === 'RELATORIOS' && (
        <RelatoriosCatequeseTab
          unidades={unidades}
          canViewGerencial={Boolean(acesso?.podeVerRelatorioGerencial)}
        />
      )}

      <TurmaFormModal
        open={turmaFormOpen}
        editing={editingTurma}
        planos={planos}
        itinerarios={itinerarios}
        unidades={unidades}
        organizacoes={organizacoes}
        locais={locais}
        isPending={mutations.criarTurma.isPending || mutations.atualizarTurma.isPending}
        onClose={() => { setTurmaFormOpen(false); setEditingTurma(null); }}
        onSave={(payload, id) => executar(
          () => id ? mutations.atualizarTurma.mutateAsync({ id, payload }) : mutations.criarTurma.mutateAsync(payload),
          id ? 'Turma atualizada.' : 'Turma criada.',
          'Erro ao salvar turma.',
          () => { setTurmaFormOpen(false); setEditingTurma(null); },
        )}
      />
      <TurmaWorkspaceModal
        turma={workspaceTurma}
        itinerarios={itinerarios}
        locais={locais}
        ativos={ativos}
        fieis={fieis}
        canManageTurma={Boolean(acesso?.podeGerenciarTurmas)}
        onEditar={(t) => { setWorkspaceTurmaId(null); setEditingTurma(t); setTurmaFormOpen(true); }}
        onClose={() => setWorkspaceTurmaId(null)}
      />
      <InscricaoCatequeseViewModal
        inscricao={viewingInscricao}
        canDecidirTardia={Boolean(acesso?.podeDecidirAdmissaoTardia)}
        onClose={() => setViewingInscricao(null)}
        onDecidirTardia={(i) => { setViewingInscricao(null); setDiscernimentoAlvo(i); }}
      />
      <ItinerarioViewModal
        itinerario={viewingItinerario}
        onClose={() => setViewingItinerario(null)}
        onEditar={acesso?.podeGerenciarItinerarios ? (i) => { setViewingItinerario(null); setEditingItinerario(i); setItinerarioFormOpen(true); } : undefined}
      />
      <PlanoCatequeseViewModal
        plano={viewingPlano}
        onClose={() => setViewingPlano(null)}
        onEditar={acesso?.podeGerenciarPlanos ? (p) => { setViewingPlano(null); setEditingPlano(p); setPlanoFormOpen(true); } : undefined}
      />
      <MinistroCatequistaViewModal
        ministro={viewingMinistro}
        onClose={() => setViewingMinistro(null)}
        onEditar={acesso?.podeGerenciarMinistros ? (m) => { setViewingMinistro(null); setEditingMinistro(m); setMinistroFormOpen(true); } : undefined}
      />
      <CelebracaoCatequeseViewModal
        celebracao={viewingCelebracao}
        canGerarRascunhos={Boolean(acesso?.podeGerarRascunhosSacramentos)}
        onClose={() => setViewingCelebracao(null)}
        onGerarRascunhos={(id) => executar(
          async () => {
            const r = await mutations.gerarRascunhos.mutateAsync(id);
            showSuccess(`${r.rascunhosGerados} rascunho(s) criado(s) em Sacramentos (status DRAFT).`);
          },
          '',
          'Erro ao gerar rascunhos em Sacramentos.',
          () => setViewingCelebracao(null),
        )}
      />
      <InscricaoCatequeseFormModal
        open={inscricaoFormOpen}
        fieis={fieis}
        turmas={turmas}
        unidades={unidades}
        isPending={mutations.criarInscricao.isPending}
        canCadastrarFiel={canCadastrarFiel}
        onNovoFiel={() => setFielDialog({ open: true, fielId: null })}
        selecionarFielId={fielSelecionadoId}
        fielOrigem={fielOrigem}
        onFielSelecionado={setFielSelecionadoId}
        onEditarFiel={(id) => setFielDialog({ open: true, fielId: id })}
        onClose={() => { setInscricaoFormOpen(false); setFielSelecionadoId(null); }}
        onSave={(payload) => executar(
          () => mutations.criarInscricao.mutateAsync(payload),
          'Inscrição registrada.',
          'Erro ao registrar inscrição.',
          () => { setInscricaoFormOpen(false); setFielSelecionadoId(null); },
        )}
      />
      {canCadastrarFiel && (
        <FielCadastroDialog
          open={fielDialog.open}
          fielId={fielDialog.fielId}
          onClose={() => setFielDialog({ open: false, fielId: null })}
          onSaved={(id) => { setFielSelecionadoId(id); setFielDialog({ open: false, fielId: null }); }}
        />
      )}
      <DiscernimentoAdmissaoTardiaDialog
        inscricao={discernimentoAlvo}
        isPending={mutations.decidirAdmissaoTardia.isPending}
        onClose={() => setDiscernimentoAlvo(null)}
        onDecidir={(id, acolher, parecerDiscernimento) => executar(
          () => mutations.decidirAdmissaoTardia.mutateAsync({ id, acolher, parecerDiscernimento }),
          acolher ? 'Catequizando acolhido na turma.' : 'Catequizando encaminhado à fila de espera.',
          'Erro ao registrar discernimento.',
          () => setDiscernimentoAlvo(null),
        )}
      />
      <ItinerarioFormModal
        open={itinerarioFormOpen}
        editing={editingItinerario}
        isPending={mutations.criarItinerario.isPending || mutations.atualizarItinerario.isPending}
        onClose={() => { setItinerarioFormOpen(false); setEditingItinerario(null); }}
        onSave={(payload, id) => executar(
          () => id ? mutations.atualizarItinerario.mutateAsync({ id, payload }) : mutations.criarItinerario.mutateAsync(payload),
          id ? 'Itinerário atualizado.' : 'Itinerário criado.',
          'Erro ao salvar itinerário.',
          () => { setItinerarioFormOpen(false); setEditingItinerario(null); },
        )}
      />
      <PlanoCatequeseFormModal
        open={planoFormOpen}
        editing={editingPlano}
        unidades={unidades}
        isPending={mutations.criarPlano.isPending || mutations.atualizarPlano.isPending}
        onClose={() => { setPlanoFormOpen(false); setEditingPlano(null); }}
        onSave={(payload, id) => executar(
          () => id ? mutations.atualizarPlano.mutateAsync({ id, payload }) : mutations.criarPlano.mutateAsync(payload),
          id ? 'Plano atualizado.' : 'Plano criado.',
          'Erro ao salvar plano.',
          () => { setPlanoFormOpen(false); setEditingPlano(null); },
        )}
      />
      <MinistroCatequistaModal
        open={ministroFormOpen}
        editing={editingMinistro}
        fieis={fieis}
        isPending={mutations.criarMinistro.isPending || mutations.atualizarMinistro.isPending}
        onClose={() => { setMinistroFormOpen(false); setEditingMinistro(null); }}
        onSave={(payload, id) => executar(
          () => id ? mutations.atualizarMinistro.mutateAsync({ id, payload }) : mutations.criarMinistro.mutateAsync(payload),
          id ? 'Ministro atualizado.' : 'Ministro registrado.',
          'Erro ao salvar ministro catequista.',
          () => { setMinistroFormOpen(false); setEditingMinistro(null); },
        )}
      />
      <CelebracaoCatequeseFormModal
        open={celebracaoFormOpen}
        turmas={turmas}
        inscricoes={inscricoes}
        unidades={unidades}
        locais={locais}
        ativos={ativos}
        isPending={mutations.agendarCelebracao.isPending}
        onClose={() => setCelebracaoFormOpen(false)}
        onSave={(payload) => executar(
          () => mutations.agendarCelebracao.mutateAsync(payload),
          'Celebração agendada e sincronizada com o Calendário.',
          'Erro ao agendar celebração.',
          () => setCelebracaoFormOpen(false),
        )}
      />
    </Stack>
  );
};

export default Catequese;
