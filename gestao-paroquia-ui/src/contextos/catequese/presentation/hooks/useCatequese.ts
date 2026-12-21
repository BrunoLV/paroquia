import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  agendarCelebracaoCatequese,
  agendarEncontroTurma,
  alocarCatequistaNaTurma,
  atualizarItinerarioCatequese,
  atualizarMinistroCatequista,
  atualizarPlanoCatequese,
  atualizarStatusCelebracao,
  atualizarStatusInscricao,
  atualizarTurmaCatequese,
  cancelarEncontroTurma,
  criarInscricaoCatequese,
  criarItinerarioCatequese,
  criarMinistroCatequista,
  criarPlanoCatequese,
  criarTurmaCatequese,
  decidirAdmissaoTardia,
  encerrarPlanoCatequese,
  gerarRascunhosSacramentos,
  homologarPlanoCatequese,
  listarAgendaTurma,
  listarCelebracoesCatequese,
  listarDiarioBordo,
  listarInscricoesCatequese,
  listarItinerariosCatequese,
  listarMinistrosCatequistas,
  listarPlanosCatequese,
  listarTurmasCatequese,
  obterAcessoCatequese,
  obterMinhaCatequese,
  obterRelatorioGerencialCatequese,
  obterRelatorioSinteticoCatequese,
  registrarDiarioBordo,
  removerCatequistaDaTurma,
  transferirInscricaoTurma,
} from '@/contextos/catequese/infrastructure/http/catequese';
import type {
  AgendarCelebracaoPayload,
  AgendarEncontroPayload,
  CriarInscricaoPayload,
  RegistrarDiarioPayload,
  SalvarItinerarioPayload,
  SalvarMinistroPayload,
  SalvarPlanoPayload,
  SalvarTurmaPayload,
  StatusCelebracaoCatequese,
  StatusInscricaoCatequese,
} from '@/contextos/catequese/domain/catequese';

export const useAcessoCatequese = (enabled = true) =>
  useQuery({ queryKey: ['catequese', 'acesso'], queryFn: obterAcessoCatequese, enabled });

export const usePlanosCatequese = (enabled = true) =>
  useQuery({ queryKey: ['catequese', 'planos'], queryFn: listarPlanosCatequese, enabled });

export const useItinerariosCatequese = (enabled = true) =>
  useQuery({ queryKey: ['catequese', 'itinerarios'], queryFn: listarItinerariosCatequese, enabled });

export const useMinistrosCatequistas = (enabled = true) =>
  useQuery({ queryKey: ['catequese', 'ministros'], queryFn: listarMinistrosCatequistas, enabled });

export const useTurmasCatequese = (enabled = true) =>
  useQuery({ queryKey: ['catequese', 'turmas'], queryFn: listarTurmasCatequese, enabled });

export const useAgendaTurma = (turmaId: string | null, enabled = true) =>
  useQuery({
    queryKey: ['catequese', 'agenda', turmaId],
    queryFn: () => listarAgendaTurma(turmaId!),
    enabled: enabled && Boolean(turmaId),
  });

export const useDiarioBordo = (turmaId: string | null, enabled = true) =>
  useQuery({
    queryKey: ['catequese', 'diario', turmaId],
    queryFn: () => listarDiarioBordo(turmaId!),
    enabled: enabled && Boolean(turmaId),
  });

export const useInscricoesCatequese = (turmaId?: string, enabled = true) =>
  useQuery({
    queryKey: ['catequese', 'inscricoes', turmaId ?? 'all'],
    queryFn: () => listarInscricoesCatequese(turmaId),
    enabled,
  });

export const useCelebracoesCatequese = (turmaId?: string, enabled = true) =>
  useQuery({
    queryKey: ['catequese', 'celebracoes', turmaId ?? 'all'],
    queryFn: () => listarCelebracoesCatequese(turmaId),
    enabled,
  });

export const useMinhaCatequese = (enabled = true) =>
  useQuery({ queryKey: ['catequese', 'minha-catequese'], queryFn: obterMinhaCatequese, enabled });

export const useRelatorioSinteticoCatequese = (ano: number, unidadeTerritorialId?: string, enabled = true) =>
  useQuery({
    queryKey: ['catequese', 'relatorios', 'sintetico', ano, unidadeTerritorialId ?? 'all'],
    queryFn: () => obterRelatorioSinteticoCatequese(ano, unidadeTerritorialId),
    enabled,
  });

export const useRelatorioGerencialCatequese = (ano: number, unidadeTerritorialId?: string, enabled = true) =>
  useQuery({
    queryKey: ['catequese', 'relatorios', 'gerencial', ano, unidadeTerritorialId ?? 'all'],
    queryFn: () => obterRelatorioGerencialCatequese(ano, unidadeTerritorialId),
    enabled,
  });

export const useCatequeseMutations = () => {
  const qc = useQueryClient();
  const inv = (sub?: string) => qc.invalidateQueries({ queryKey: sub ? ['catequese', sub] : ['catequese'] });

  return {
    criarPlano: useMutation({ mutationFn: (p: SalvarPlanoPayload) => criarPlanoCatequese(p), onSuccess: () => inv('planos') }),
    atualizarPlano: useMutation({ mutationFn: ({ id, payload }: { id: string; payload: SalvarPlanoPayload }) => atualizarPlanoCatequese(id, payload), onSuccess: () => inv('planos') }),
    homologarPlano: useMutation({ mutationFn: (id: string) => homologarPlanoCatequese(id), onSuccess: () => inv('planos') }),
    encerrarPlano: useMutation({ mutationFn: (id: string) => encerrarPlanoCatequese(id), onSuccess: () => inv('planos') }),

    criarItinerario: useMutation({ mutationFn: (p: SalvarItinerarioPayload) => criarItinerarioCatequese(p), onSuccess: () => inv('itinerarios') }),
    atualizarItinerario: useMutation({ mutationFn: ({ id, payload }: { id: string; payload: SalvarItinerarioPayload }) => atualizarItinerarioCatequese(id, payload), onSuccess: () => { inv('itinerarios'); inv('turmas'); } }),

    criarMinistro: useMutation({ mutationFn: (p: SalvarMinistroPayload) => criarMinistroCatequista(p), onSuccess: () => inv('ministros') }),
    atualizarMinistro: useMutation({ mutationFn: ({ id, payload }: { id: string; payload: SalvarMinistroPayload }) => atualizarMinistroCatequista(id, payload), onSuccess: () => inv('ministros') }),

    criarTurma: useMutation({ mutationFn: (p: SalvarTurmaPayload) => criarTurmaCatequese(p), onSuccess: () => inv('turmas') }),
    atualizarTurma: useMutation({ mutationFn: ({ id, payload }: { id: string; payload: SalvarTurmaPayload }) => atualizarTurmaCatequese(id, payload), onSuccess: () => inv('turmas') }),
    alocarCatequista: useMutation({ mutationFn: ({ turmaId, fielId, papelNaTurma }: { turmaId: string; fielId: string; papelNaTurma: string }) => alocarCatequistaNaTurma(turmaId, { fielId, papelNaTurma }), onSuccess: () => inv('turmas') }),
    removerCatequista: useMutation({ mutationFn: ({ turmaId, fielId }: { turmaId: string; fielId: string }) => removerCatequistaDaTurma(turmaId, fielId), onSuccess: () => inv('turmas') }),

    agendarEncontro: useMutation({ mutationFn: ({ turmaId, payload }: { turmaId: string; payload: AgendarEncontroPayload }) => agendarEncontroTurma(turmaId, payload), onSuccess: () => { inv('agenda'); qc.invalidateQueries({ queryKey: ['eventos'] }); } }),
    cancelarEncontro: useMutation({ mutationFn: ({ encontroId, motivo }: { encontroId: string; motivo?: string }) => cancelarEncontroTurma(encontroId, motivo), onSuccess: () => { inv('agenda'); qc.invalidateQueries({ queryKey: ['eventos'] }); } }),
    registrarDiario: useMutation({ mutationFn: ({ turmaId, payload }: { turmaId: string; payload: RegistrarDiarioPayload }) => registrarDiarioBordo(turmaId, payload), onSuccess: () => { inv('diario'); inv('agenda'); inv('inscricoes'); } }),

    criarInscricao: useMutation({ mutationFn: (p: CriarInscricaoPayload) => criarInscricaoCatequese(p), onSuccess: () => { inv('inscricoes'); inv('turmas'); } }),
    decidirAdmissaoTardia: useMutation({ mutationFn: ({ id, acolher, parecerDiscernimento }: { id: string; acolher: boolean; parecerDiscernimento: string }) => decidirAdmissaoTardia(id, { acolher, parecerDiscernimento }), onSuccess: () => { inv('inscricoes'); inv('turmas'); } }),
    atualizarStatusInscricao: useMutation({ mutationFn: ({ id, status }: { id: string; status: StatusInscricaoCatequese }) => atualizarStatusInscricao(id, status), onSuccess: () => inv('inscricoes') }),
    transferirInscricao: useMutation({ mutationFn: ({ id, turmaId }: { id: string; turmaId: string }) => transferirInscricaoTurma(id, turmaId), onSuccess: () => { inv('inscricoes'); inv('turmas'); } }),

    agendarCelebracao: useMutation({ mutationFn: (p: AgendarCelebracaoPayload) => agendarCelebracaoCatequese(p), onSuccess: () => { inv('celebracoes'); qc.invalidateQueries({ queryKey: ['eventos'] }); } }),
    atualizarStatusCelebracao: useMutation({ mutationFn: ({ id, status }: { id: string; status: StatusCelebracaoCatequese }) => atualizarStatusCelebracao(id, status), onSuccess: () => inv('celebracoes') }),
    gerarRascunhos: useMutation({ mutationFn: (id: string) => gerarRascunhosSacramentos(id), onSuccess: () => inv('celebracoes') }),
  };
};
