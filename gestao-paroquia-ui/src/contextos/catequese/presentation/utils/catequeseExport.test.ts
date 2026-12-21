import { describe, expect, it, vi } from 'vitest';
import {
  exportarDiarioBordoCsv,
  exportarRelatorioGerencialCatequese,
  exportarRelatorioSinteticoCatequese,
  imprimirCertificadoPrimeiraEucaristia,
} from './catequeseExport';
import type {
  CelebracaoCatequese,
  DiarioBordo,
  RelatorioGerencialCatequese,
  RelatorioSinteticoCatequese,
  TurmaCatequese,
} from '@/contextos/catequese/domain/catequese';

describe('catequeseExport', () => {
  it('exporta CSV do diário de bordo com blob e revoga URL', () => {
    const createUrl = vi.fn(() => 'blob:mock');
    const revokeUrl = vi.fn();
    vi.stubGlobal('URL', { ...URL, createObjectURL: createUrl, revokeObjectURL: revokeUrl });
    const click = vi.fn();
    const originalCreate = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      const el = originalCreate(tag);
      if (tag === 'a') el.click = click;
      return el;
    });

    const turma = { codigo: 'CAT-2026' } as TurmaCatequese;
    const diarios: DiarioBordo[] = [
      {
        id: 'd1', turmaId: 't1', encontroTurmaId: null, dataAtividade: '2026-05-01',
        tituloAtividade: 'Acolhida', resumoAtividades: 'Partilha "inicial"',
        materiaisUtilizados: 'Bíblia', encaminhamentosProximoEncontro: 'Trazer foto',
        observacoesPastorais: null, conteudosTrabalhados: [],
        presencas: [{ inscricaoId: 'i1', catequizandoNome: 'João', statusPresenca: 'PRESENTE' }],
      },
    ];

    exportarDiarioBordoCsv(turma, diarios);
    expect(createUrl).toHaveBeenCalledOnce();
    expect(click).toHaveBeenCalledOnce();
    expect(revokeUrl).toHaveBeenCalledWith('blob:mock');
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('imprime certificado pastoral de 1ª Eucaristia com DOM seguro', () => {
    const focus = vi.fn();
    const print = vi.fn();
    const fakeDoc = document.implementation.createHTMLDocument('cert');
    vi.spyOn(window, 'open').mockReturnValue({ document: fakeDoc, focus, print } as unknown as Window);

    const celebracao: CelebracaoCatequese = {
      id: 'c1', turmaId: 't1', turmaNome: 'Infantil A', tipoCelebracao: 'PRIMEIRA_EUCARISTIA',
      titulo: 'Primeira Eucaristia', dataHoraInicioUtc: '2026-10-12T13:00:00Z',
      dataHoraFimUtc: '2026-10-12T14:30:00Z', unidadeTerritorialId: 'u1',
      unidadeTerritorialNome: 'Matriz', localId: null, ativoIds: [],
      ministroClerigoId: null, eventoCalendarioId: null, observacoesLiturgicas: null,
      status: 'REALIZADA', permiteGerarRascunhoAssento: false, participantes: [],
    };

    imprimirCertificadoPrimeiraEucaristia(celebracao, 'Maria Clara');
    expect(fakeDoc.body.textContent).toContain('Maria Clara');
    expect(focus).toHaveBeenCalledOnce();
    expect(print).toHaveBeenCalledOnce();
    vi.restoreAllMocks();
  });

  it('exporta relatórios sintético e gerencial em CSV, PDF e DOCX', async () => {
    const createUrl = vi.fn(() => 'blob:mock-rel');
    const revokeUrl = vi.fn();
    vi.stubGlobal('URL', { ...URL, createObjectURL: createUrl, revokeObjectURL: revokeUrl });
    const click = vi.fn();
    const originalCreate = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      const el = originalCreate(tag);
      if (tag === 'a') el.click = click;
      return el;
    });

    const sintetico: RelatorioSinteticoCatequese = {
      ano: 2026, unidadeTerritorialId: null, totalTurmas: 2, turmasEmAndamento: 1,
      turmasSemItinerario: 1, totalInscritosAtivos: 12, totalCatequistasAlocados: 3, totalCelebracoes: 1,
      inscritosPorModalidade: [{ chave: 'INFANTIL_EUCARISTIA', rotulo: 'Infantil / 1ª Eucaristia', total: 12 }],
      turmasPorModelo: [{ chave: 'IVC_RICA', rotulo: 'IVC / RICA', total: 2 }],
      porComunidade: [{ unidadeTerritorialId: 'u1', unidadeTerritorialNome: 'Matriz', totalTurmas: 2, turmasSemItinerario: 1, totalInscritosAtivos: 12, totalCelebracoes: 1 }],
      celebracoesPorTipo: [{ chave: 'PRIMEIRA_EUCARISTIA', rotulo: '1ª Eucaristia', total: 1 }],
    };

    const gerencial: RelatorioGerencialCatequese = {
      ano: 2026, unidadeTerritorialId: null, totalTurmasSemItinerario: 1,
      totalDiscernimentosPendentes: 1, totalAtencaoPastoral: 1, totalRascunhosPendentes: 2,
      turmas: [{
        turmaId: 't1', codigo: 'CAT-1', nome: 'Infantil A', modalidade: 'INFANTIL_EUCARISTIA',
        unidadeTerritorialNome: 'Matriz', semItinerarioVinculado: false, inscritosAtivos: 12,
        capacidadeVagas: 20, encontrosAgendados: 8, registrosDiario: 4, conteudosTrabalhados: 5,
      }],
      atencaoPastoral: [],
      discernimentosPendentes: [],
      celebracoesSacramentais: [],
    };

    await exportarRelatorioSinteticoCatequese('csv', sintetico);
    await exportarRelatorioGerencialCatequese('csv', gerencial);
    await exportarRelatorioSinteticoCatequese('pdf', sintetico);
    await exportarRelatorioGerencialCatequese('docx', gerencial);

    expect(createUrl).toHaveBeenCalled();
    expect(click).toHaveBeenCalled();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
});
