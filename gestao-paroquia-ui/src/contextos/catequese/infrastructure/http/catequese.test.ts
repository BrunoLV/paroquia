import { beforeEach, describe, expect, it, vi } from 'vitest';
import apiClient from '@/shared/infrastructure/http/client';
import * as api from './catequese';

vi.mock('@/shared/infrastructure/http/client', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('catequese http client', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(apiClient.get).mockResolvedValue({ data: [] });
    vi.mocked(apiClient.post).mockResolvedValue({ data: {} });
    vi.mocked(apiClient.put).mockResolvedValue({ data: {} });
    vi.mocked(apiClient.patch).mockResolvedValue({ data: {} });
    vi.mocked(apiClient.delete).mockResolvedValue({ data: {} });
  });

  it('aciona todos os endpoints REST do módulo Catequese', async () => {
    await api.obterAcessoCatequese();
    await api.listarPlanosCatequese();
    await api.criarPlanoCatequese({ anoReferencia: 2026, titulo: 'P', idadeMinimaInfantil: 7, idadeMinimaCrisma: 14, idadeMinimaAdultos: 18 });
    await api.atualizarPlanoCatequese('p1', { anoReferencia: 2026, titulo: 'P', idadeMinimaInfantil: 7, idadeMinimaCrisma: 14, idadeMinimaAdultos: 18 });
    await api.homologarPlanoCatequese('p1');
    await api.encerrarPlanoCatequese('p1');

    await api.listarItinerariosCatequese();
    await api.criarItinerarioCatequese({ codigo: 'C1', nome: 'I1', modalidade: 'INFANTIL_EUCARISTIA', modeloItinerario: 'IVC_RICA', ativo: true, etapas: [], materiais: [] });
    await api.atualizarItinerarioCatequese('i1', { codigo: 'C1', nome: 'I1', modalidade: 'INFANTIL_EUCARISTIA', modeloItinerario: 'IVC_RICA', ativo: true, etapas: [], materiais: [] });

    await api.listarMinistrosCatequistas();
    await api.criarMinistroCatequista({ fielId: 'f1', dataInstituicao: '2025-01-01', dioceseInstituicao: 'D', ativo: true });
    await api.atualizarMinistroCatequista('m1', { fielId: 'f1', dataInstituicao: '2025-01-01', dioceseInstituicao: 'D', ativo: true });

    await api.listarTurmasCatequese();
    await api.criarTurmaCatequese({
      planoCatequeseId: 'p1', unidadeTerritorialId: 'u1', organizacaoId: 'o1', codigo: 'T1', nome: 'Turma 1',
      modalidade: 'INFANTIL_EUCARISTIA', modeloItinerario: 'PLANEJAMENTO_PROPRIO', dataInicio: '2026-03-01',
      capacidadeVagas: 20, status: 'PLANEJADA',
    });
    await api.atualizarTurmaCatequese('t1', {
      planoCatequeseId: 'p1', unidadeTerritorialId: 'u1', organizacaoId: 'o1', codigo: 'T1', nome: 'Turma 1',
      modalidade: 'INFANTIL_EUCARISTIA', modeloItinerario: 'PLANEJAMENTO_PROPRIO', dataInicio: '2026-03-01',
      capacidadeVagas: 20, status: 'PLANEJADA',
    });
    await api.alocarCatequistaNaTurma('t1', { fielId: 'f1', papelNaTurma: 'CATEQUISTA' });
    await api.removerCatequistaDaTurma('t1', 'f1');

    await api.listarAgendaTurma('t1');
    await api.agendarEncontroTurma('t1', {
      tipoEventoTurma: 'ENCONTRO_REGULAR', titulo: 'E1', dataHoraInicioUtc: '2026-07-04T12:00:00Z',
      dataHoraFimUtc: '2026-07-04T13:30:00Z', ativoIds: [], repeticoesSemanais: 1,
    });
    await api.cancelarEncontroTurma('e1', 'Motivo');
    await api.cancelarEncontroTurma('e2');
    await api.listarDiarioBordo('t1');
    await api.registrarDiarioBordo('t1', {
      dataAtividade: '2026-07-04', tituloAtividade: 'A', resumoAtividades: 'R', conteudosTrabalhados: [], presencas: [],
    });

    await api.listarInscricoesCatequese();
    await api.listarInscricoesCatequese('t1');
    await api.criarInscricaoCatequese({
      catequizandoFielId: 'f1', modalidade: 'ADULTOS_IVC', unidadeTerritorialId: 'u1', dataInscricao: '2026-04-01',
      jaBatizado: true, jaFezPrimeiraEucaristia: false, jaCrismado: false, condicaoCatecumenal: 'BATIZADO_EM_INICIACAO',
      consentimentoLgpdAceito: true,
    });
    await api.decidirAdmissaoTardia('ins1', { acolher: true, parecerDiscernimento: 'Acolhido' });
    await api.atualizarStatusInscricao('ins1', 'EM_CAMINHADA');
    await api.transferirInscricaoTurma('ins1', 't2');
    await api.obterMinhaCatequese();

    await api.listarCelebracoesCatequese();
    await api.listarCelebracoesCatequese('t1');
    await api.agendarCelebracaoCatequese({
      turmaId: 't1', tipoCelebracao: 'BATISMO', titulo: 'Batismo', dataHoraInicioUtc: '2026-08-15T13:00:00Z',
      dataHoraFimUtc: '2026-08-15T14:00:00Z', unidadeTerritorialId: 'u1', ativoIds: [], participantes: [],
    });
    await api.atualizarStatusCelebracao('c1', 'REALIZADA');
    await api.gerarRascunhosSacramentos('c1');

    await api.obterRelatorioSinteticoCatequese(2026);
    await api.obterRelatorioSinteticoCatequese(2026, 'u1');
    await api.obterRelatorioGerencialCatequese(2026);
    await api.obterRelatorioGerencialCatequese(2026, 'u1');

    expect(apiClient.get).toHaveBeenCalledWith('/catequese/acesso');
    expect(apiClient.get).toHaveBeenCalledWith('/catequese/relatorios/sintetico', { params: { ano: 2026, unidadeTerritorialId: 'u1' } });
    expect(apiClient.get).toHaveBeenCalledWith('/catequese/relatorios/gerencial', { params: { ano: 2026, unidadeTerritorialId: 'u1' } });
    expect(apiClient.post).toHaveBeenCalledWith('/catequese/celebracoes/c1/gerar-rascunhos-sacramentos');
    expect(apiClient.delete).toHaveBeenCalledWith('/catequese/turmas/t1/catequistas/f1');
  });
});
