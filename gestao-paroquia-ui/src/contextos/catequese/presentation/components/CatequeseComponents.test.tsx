import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationProvider } from '@/shared/presentation/context/NotificationContext';
import * as api from '@/contextos/catequese/infrastructure/http/catequese';
import { PlanosCatequeseTab } from './PlanosCatequeseTab';
import { ItinerariosCatequeseTab } from './ItinerariosCatequeseTab';
import { InscricoesCatequeseTab } from './InscricoesCatequeseTab';
import { CelebracoesCatequeseTab } from './CelebracoesCatequeseTab';
import { MinhaCatequeseView } from './MinhaCatequeseView';
import { TurmaWorkspaceModal } from './TurmaWorkspaceModal';
import { PlanoCatequeseFormModal } from './PlanoCatequeseFormModal';
import { MinistroCatequistaModal } from './MinistroCatequistaModal';
import { ItinerarioFormModal } from './ItinerarioFormModal';
import { TurmaFormModal } from './TurmaFormModal';
import { InscricaoCatequeseFormModal } from './InscricaoCatequeseFormModal';
import { DiscernimentoAdmissaoTardiaDialog } from './DiscernimentoAdmissaoTardiaDialog';
import { CelebracaoCatequeseFormModal } from './CelebracaoCatequeseFormModal';
import { PlanoCatequeseViewModal } from './PlanoCatequeseViewModal';
import { MinistroCatequistaViewModal } from './MinistroCatequistaViewModal';
import { ItinerarioViewModal } from './ItinerarioViewModal';
import { InscricaoCatequeseViewModal } from './InscricaoCatequeseViewModal';
import { CelebracaoCatequeseViewModal } from './CelebracaoCatequeseViewModal';
import { RelatoriosCatequeseTab } from './RelatoriosCatequeseTab';
import type {
  CelebracaoCatequese,
  InscricaoCatequese,
  ItinerarioCatequetico,
  MinistroCatequista,
  PlanoCatequese,
  TurmaCatequese,
} from '@/contextos/catequese/domain/catequese';

vi.mock('@/contextos/catequese/infrastructure/http/catequese');

const wrap = (ui: React.ReactElement) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <NotificationProvider>{ui}</NotificationProvider>
    </QueryClientProvider>,
  );
};

const planoMock: PlanoCatequese = {
  id: 'p1', anoReferencia: 2026, unidadeTerritorialId: null, unidadeTerritorialNome: 'Âmbito Paroquial',
  titulo: 'Plano Paroquial 2026', diretrizDiocesana: 'CNBB Doc. 107', objetivosPastorais: 'Acolher famílias',
  planoFormacaoCatequistas: 'Mensal', planoEncontrosFamilias: 'Trimestral',
  idadeMinimaInfantil: 7, idadeMinimaCrisma: 14, idadeMinimaAdultos: 18,
  status: 'RASCUNHO', homologadoPor: null, homologadoEmUtc: null,
};

const ministroMock: MinistroCatequista = {
  id: 'm1', fielId: 'f1', fielNome: 'Maria Catequista', dataInstituicao: '2025-05-01',
  dioceseInstituicao: 'Diocese de Santo Amaro', referenciaDecreto: 'Dec. 12/2025',
  termoProtecaoMenoresEm: '2026-01-10', termoProtecaoMenoresValidoAte: '2028-01-10',
  termoVigente: true, ativo: true,
};

const itinerarioMock: ItinerarioCatequetico = {
  id: 'i1', codigo: 'IT-01', nome: 'Crisma Jovem', modalidade: 'CRISMA_JOVENS',
  modeloItinerario: 'PLANEJAMENTO_PROPRIO', descricao: 'Roteiro flexível', ativo: true,
  etapas: [{ id: 'et1', ordem: 1, nome: 'Etapa 1', conteudos: [{ id: 'ct1', ordem: 1, tema: 'O Espírito Santo' }] }],
  materiais: [{ id: 'mt1', titulo: 'Confirmados na Fé', editora: 'Editora Paulus', tipoMaterial: 'LIVRO_CATEQUIZANDO' }],
};

const turmaMock: TurmaCatequese = {
  id: 't1', planoCatequeseId: 'p1', itinerarioId: 'i1', itinerarioNome: 'Crisma Jovem',
  etapaItinerarioId: 'et1', semItinerarioVinculado: false, unidadeTerritorialId: 'u1',
  unidadeTerritorialNome: 'Matriz', organizacaoId: 'o1', localId: 'l1', codigo: 'CRI-2026',
  nome: 'Crisma Sábado', modalidade: 'CRISMA_JOVENS', modeloItinerario: 'PLANEJAMENTO_PROPRIO',
  diaSemana: 'SABADO', horarioInicio: '14:00', horarioFim: '15:30', dataInicio: '2026-03-01',
  dataFimPrevista: null, capacidadeVagas: 20, totalInscritosAtivos: 1, status: 'EM_ANDAMENTO',
  catequistas: [{ id: 'cat1', fielId: 'f1', fielNome: 'Maria Catequista', qualificacao: 'MINISTRO_CATEQUISTA', papelNaTurma: 'CATEQUISTA' }],
};

const inscricaoMock: InscricaoCatequese = {
  id: 'ins1', turmaId: 't1', turmaNome: 'Crisma Sábado', catequizandoFielId: 'f2', catequizandoNome: 'Lucas Jovem',
  modalidade: 'CRISMA_JOVENS', unidadeTerritorialId: 'u1', unidadeTerritorialNome: 'Matriz',
  dataInscricao: '2026-04-05', jaBatizado: true, jaFezPrimeiraEucaristia: true, jaCrismado: false,
  condicaoCatecumenal: 'BATIZADO_EM_INICIACAO', paroquiaBatismo: null, dioceseBatismo: null,
  responsavelNome: 'Ana Mãe', responsavelCpfMascarado: '***.982.247-**', parentescoResponsavel: 'MAE',
  consentimentoLgpdAceito: true, necessidadeAdaptacaoPedagogica: null, observacaoAcompanhamento: null,
  admissaoTardia: true, motivoAdmissaoTardia: 'Mudou de paróquia', parecerDiscernimento: null,
  discernimentoDecididoPor: null, discernimentoDecididoEmUtc: null,
  status: 'EM_DISCERNIMENTO_ADMISSAO_TARDIA',
  frequencia: { totalEncontros: 4, presentes: 2, justificadas: 0, ausentes: 2, percentualParticipacao: 50, faltasConsecutivasAtuais: 2, atencaoPastoral: true, motivoAtencao: 'Frequência baixa' },
};

const celebracaoMock: CelebracaoCatequese = {
  id: 'c1', turmaId: 't1', turmaNome: 'Crisma Sábado', tipoCelebracao: 'CONFIRMACAO',
  titulo: 'Crisma Paroquial', dataHoraInicioUtc: '2026-11-10T22:00:00Z',
  dataHoraFimUtc: '2026-11-10T23:30:00Z', unidadeTerritorialId: 'u1', unidadeTerritorialNome: 'Matriz',
  localId: 'l1', ativoIds: [], ministroClerigoId: null, eventoCalendarioId: 'ev1',
  observacoesLiturgicas: null, status: 'PLANEJADA', permiteGerarRascunhoAssento: true,
  participantes: [{ id: 'pc1', inscricaoId: 'ins1', catequizandoNome: 'Lucas Jovem', padrinhoNome: 'Pedro', padrinhoConfirmado: true, presenteNaCelebracao: false, assentoSacramentalId: null }],
};

describe('Componentes do módulo Catequese', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.listarAgendaTurma).mockResolvedValue([
      {
        id: 'e1', turmaId: 't1', tipoEventoTurma: 'ENCONTRO_REGULAR', titulo: 'Encontro 1',
        descricao: null, dataHoraInicioUtc: '2026-07-04T12:00:00Z', dataHoraFimUtc: '2026-07-04T13:30:00Z',
        localId: 'l1', ativoIds: [], eventoCalendarioId: 'ev-1', encontroConteudoId: null,
        status: 'AGENDADO', statusCalendario: null, mensagemCalendario: null,
      },
    ]);
    vi.mocked(api.listarDiarioBordo).mockResolvedValue([
      {
        id: 'd1', turmaId: 't1', encontroTurmaId: 'e1', dataAtividade: '2026-07-04',
        tituloAtividade: 'Abertura', resumoAtividades: 'Acolhida inicial', materiaisUtilizados: 'Confirmados na Fé',
        encaminhamentosProximoEncontro: null, observacoesPastorais: null, conteudosTrabalhados: [],
        presencas: [{ inscricaoId: 'ins1', catequizandoNome: 'Lucas Jovem', statusPresenca: 'PRESENTE' }],
      },
    ]);
    vi.mocked(api.listarInscricoesCatequese).mockResolvedValue([inscricaoMock]);
    vi.mocked(api.obterMinhaCatequese).mockResolvedValue({
      inscricoes: [inscricaoMock],
      proximosEncontros: [],
      celebracoes: [celebracaoMock],
    });
    vi.mocked(api.obterRelatorioSinteticoCatequese).mockResolvedValue({
      ano: 2026, unidadeTerritorialId: null, totalTurmas: 6, turmasEmAndamento: 3,
      turmasSemItinerario: 2, totalInscritosAtivos: 12, totalCatequistasAlocados: 6, totalCelebracoes: 4,
      inscritosPorModalidade: [{ chave: 'CRISMA_JOVENS', rotulo: 'Crisma de Jovens', total: 6 }],
      turmasPorModelo: [{ chave: 'IVC_RICA', rotulo: 'IVC / RICA', total: 3 }],
      porComunidade: [{ unidadeTerritorialId: 'u1', unidadeTerritorialNome: 'Matriz', totalTurmas: 6, turmasSemItinerario: 2, totalInscritosAtivos: 12, totalCelebracoes: 4 }],
      celebracoesPorTipo: [{ chave: 'CONFIRMACAO', rotulo: 'Confirmação (Crisma)', total: 2 }],
    });
    vi.mocked(api.obterRelatorioGerencialCatequese).mockResolvedValue({
      ano: 2026, unidadeTerritorialId: null, totalTurmasSemItinerario: 2,
      totalDiscernimentosPendentes: 2, totalAtencaoPastoral: 1, totalRascunhosPendentes: 1,
      turmas: [{
        turmaId: 't1', codigo: 'CRI-2026', nome: 'Crisma Sábado', modalidade: 'CRISMA_JOVENS',
        unidadeTerritorialNome: 'Matriz', semItinerarioVinculado: false, inscritosAtivos: 1,
        capacidadeVagas: 20, encontrosAgendados: 8, registrosDiario: 4, conteudosTrabalhados: 3,
      }],
      atencaoPastoral: [{
        inscricaoId: 'ins1', catequizandoNome: 'Lucas Jovem', turmaNome: 'Crisma Sábado',
        unidadeTerritorialNome: 'Matriz', totalEncontros: 4, faltasConsecutivasAtuais: 3,
        percentualParticipacao: 25, motivoAtencao: 'Três faltas consecutivas',
      }],
      discernimentosPendentes: [{
        inscricaoId: 'ins2', catequizandoNome: 'Pedro Novo', turmaNome: 'Crisma Sábado',
        unidadeTerritorialNome: 'Matriz', dataInscricao: '2026-04-10', motivoAdmissaoTardia: 'Mudança recente',
      }],
      celebracoesSacramentais: [{
        celebracaoId: 'c1', titulo: 'Crisma Paroquial', tipoCelebracao: 'CONFIRMACAO',
        turmaNome: 'Crisma Sábado', dataCelebracao: '2026-11-10T22:00:00Z',
        totalParticipantes: 1, rascunhosGerados: 0,
      }],
    });
  });

  it('renderiza Planos, Itinerários, Inscrições, Celebrações e MinhaCatequeseView', async () => {
    wrap(
      <PlanosCatequeseTab
        planos={[planoMock]} ministros={[ministroMock]} canManagePlanos canHomologar canManageMinistros
        onNovoPlano={vi.fn()} onVisualizarPlano={vi.fn()} onEditarPlano={vi.fn()} onHomologarPlano={vi.fn()} onEncerrarPlano={vi.fn()}
        onNovoMinistro={vi.fn()} onVisualizarMinistro={vi.fn()} onEditarMinistro={vi.fn()}
      />,
    );
    expect(screen.getByText('Plano Paroquial 2026')).toBeInTheDocument();
    expect(screen.getByText('Maria Catequista')).toBeInTheDocument();

    wrap(<ItinerariosCatequeseTab itinerarios={[itinerarioMock]} canManage onNovo={vi.fn()} onVisualizar={vi.fn()} onEditar={vi.fn()} />);
    expect(screen.getByText('Confirmados na Fé (Editora Paulus)')).toBeInTheDocument();

    wrap(<InscricoesCatequeseTab inscricoes={[inscricaoMock]} canManage canDecidirTardia onNova={vi.fn()} onVisualizar={vi.fn()} onDecidirTardia={vi.fn()} onAtualizarStatus={vi.fn()} />);
    expect(screen.getByText('Lucas Jovem')).toBeInTheDocument();

    wrap(<CelebracoesCatequeseTab celebracoes={[celebracaoMock]} canManage canGerarRascunhos onNova={vi.fn()} onVisualizar={vi.fn()} onAtualizarStatus={vi.fn()} onGerarRascunhos={vi.fn()} />);
    expect(screen.getByText('Crisma Paroquial')).toBeInTheDocument();

    wrap(<MinhaCatequeseView />);
    expect(await screen.findByText('Minhas Inscrições')).toBeInTheDocument();
  });

  it('navega pelas sub-abas Detalhes, Agenda, Diário de Bordo e Catequistas no TurmaWorkspaceModal', async () => {
    const user = userEvent.setup();
    wrap(
      <TurmaWorkspaceModal
        turma={turmaMock} itinerarios={[itinerarioMock]} locais={[{ id: 'l1', nome: 'Sala 1' }]}
        ativos={[{ id: 'a1', nome: 'Projetor' }]} fieis={[{ id: 'f1', nome: 'Maria Catequista' }]}
        canManageTurma onEditar={vi.fn()} onClose={vi.fn()}
      />,
    );
    expect(screen.getByRole('tab', { name: /Detalhes/i })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Agenda/i }));
    expect(await screen.findByText('Encontro 1')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Diário de Bordo/i }));
    expect(await screen.findByText(/Abertura/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Catequistas/i }));
    expect(screen.getByText('Maria Catequista')).toBeInTheDocument();
  });

  it('renderiza todos os modais de visualização somente-leitura e aba Relatórios', async () => {
    const user = userEvent.setup();
    wrap(<PlanoCatequeseViewModal plano={planoMock} onClose={vi.fn()} onEditar={vi.fn()} />);
    expect(screen.getByText('Detalhes do Plano de Catequese')).toBeInTheDocument();

    wrap(<MinistroCatequistaViewModal ministro={ministroMock} onClose={vi.fn()} onEditar={vi.fn()} />);
    expect(screen.getByText('Detalhes do Ministro Catequista')).toBeInTheDocument();

    wrap(<ItinerarioViewModal itinerario={itinerarioMock} onClose={vi.fn()} onEditar={vi.fn()} />);
    expect(screen.getByText('Detalhes do Itinerário Catequético')).toBeInTheDocument();

    wrap(<InscricaoCatequeseViewModal inscricao={inscricaoMock} canDecidirTardia onClose={vi.fn()} onDecidirTardia={vi.fn()} />);
    expect(screen.getByText('Detalhes da Inscrição')).toBeInTheDocument();

    wrap(<CelebracaoCatequeseViewModal celebracao={celebracaoMock} canGerarRascunhos onClose={vi.fn()} onGerarRascunhos={vi.fn()} />);
    expect(screen.getByText('Detalhes da Celebração / Rito')).toBeInTheDocument();

    wrap(<RelatoriosCatequeseTab unidades={[{ id: 'u1', nome: 'Matriz' }]} canViewGerencial />);
    expect(await screen.findByText('Resumo por comunidade')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Gerencial/i }));
    expect(await screen.findByText('Catequizandos em atenção pastoral')).toBeInTheDocument();
    expect(screen.getByText('Pedro Novo')).toBeInTheDocument();
  });

  it('renderiza todos os modais de formulário e diálogo de discernimento', () => {
    const unidades = [{ id: 'u1', nome: 'Matriz' }];
    const fieis = [{ id: 'f1', nome: 'Maria', dataNascimento: '2015-01-01' }];
    const locais = [{ id: 'l1', nome: 'Sala 1' }];
    const orgs = [{ id: 'o1', nome: 'Pastoral da Catequese' }];

    wrap(<PlanoCatequeseFormModal open editing={planoMock} unidades={unidades} isPending={false} onClose={vi.fn()} onSave={vi.fn()} />);
    expect(screen.getByText('Editar Plano de Catequese')).toBeInTheDocument();

    wrap(<MinistroCatequistaModal open editing={ministroMock} fieis={fieis} isPending={false} onClose={vi.fn()} onSave={vi.fn()} />);
    expect(screen.getByText('Editar Ministro Catequista')).toBeInTheDocument();

    wrap(<ItinerarioFormModal open editing={itinerarioMock} isPending={false} onClose={vi.fn()} onSave={vi.fn()} />);
    expect(screen.getByText('Editar Itinerário Catequético')).toBeInTheDocument();

    wrap(<TurmaFormModal open editing={turmaMock} planos={[planoMock]} itinerarios={[itinerarioMock]} unidades={unidades} organizacoes={orgs} locais={locais} isPending={false} onClose={vi.fn()} onSave={vi.fn()} />);
    expect(screen.getByText('Editar Turma de Catequese')).toBeInTheDocument();

    wrap(<InscricaoCatequeseFormModal open fieis={fieis} turmas={[turmaMock]} unidades={unidades} isPending={false} onClose={vi.fn()} onSave={vi.fn()} />);
    expect(screen.getByText('Nova Inscrição de Catequese')).toBeInTheDocument();

    wrap(<DiscernimentoAdmissaoTardiaDialog inscricao={inscricaoMock} isPending={false} onClose={vi.fn()} onDecidir={vi.fn()} />);
    expect(screen.getByText('Discernimento de Admissão Tardia')).toBeInTheDocument();

    wrap(<CelebracaoCatequeseFormModal open turmas={[turmaMock]} inscricoes={[inscricaoMock]} unidades={unidades} locais={locais} ativos={[]} isPending={false} onClose={vi.fn()} onSave={vi.fn()} />);
    expect(screen.getByText('Agendar Celebração / Rito')).toBeInTheDocument();
  });
});
