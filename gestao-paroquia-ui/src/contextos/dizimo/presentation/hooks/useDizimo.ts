import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  alterarStatusDizimista,
  atualizarDizimista,
  atualizarPreferenciasMeuDizimo,
  cadastrarDizimista,
  type PreferenciasMeuDizimoPayload,
  confirmarEntregaSorteio,
  consultarAssiduidade,
  detalharDizimista,
  estornarDevolucao,
  executarSorteio,
  listarAniversariantes,
  listarDevolucoes,
  listarDizimistas,
  listarSorteios,
  obterMeuDizimo,
  obterRelatorioGerencial,
  obterRelatorioSintetico,
  preverElegiveisSorteio,
  registrarDevolucao,
} from '@/contextos/dizimo/infrastructure/http/dizimo';
import type {
  AtualizarDizimistaPayload,
  CadastrarDizimistaPayload,
  CriterioElegibilidadeSorteio,
  ExecutarSorteioPayload,
  MeioDevolucao,
  RegistrarDevolucaoPayload,
  StatusDevolucao,
  StatusDizimista,
} from '@/contextos/dizimo/domain/dizimo';

export const DIZIMO_KEYS = {
  all: ['dizimo'] as const,
  dizimistas: (filtros?: Record<string, unknown>) => ['dizimo', 'dizimistas', filtros ?? {}] as const,
  detalhe: (id: string) => ['dizimo', 'detalhe', id] as const,
  devolucoes: (filtros?: Record<string, unknown>) => ['dizimo', 'devolucoes', filtros ?? {}] as const,
  assiduidade: (filtros: Record<string, unknown>) => ['dizimo', 'assiduidade', filtros] as const,
  aniversariantes: (mes: number, unidadeId?: string) => ['dizimo', 'aniversariantes', mes, unidadeId ?? ''] as const,
  sorteios: (unidadeId?: string) => ['dizimo', 'sorteios', unidadeId ?? ''] as const,
  previaSorteio: (filtros: Record<string, unknown>) => ['dizimo', 'sorteios-previa', filtros] as const,
  sintetico: (ano: number, unidadeId?: string) => ['dizimo', 'sintetico', ano, unidadeId ?? ''] as const,
  gerencial: (competencia: string, unidadeId?: string) => ['dizimo', 'gerencial', competencia, unidadeId ?? ''] as const,
  meuDizimo: ['dizimo', 'meu-dizimo'] as const,
};

export const useDizimistas = (
  filtros?: { status?: StatusDizimista; unidadeId?: string; busca?: string },
  enabled = true,
) =>
  useQuery({
    queryKey: DIZIMO_KEYS.dizimistas(filtros),
    queryFn: () => listarDizimistas(filtros),
    enabled,
  });

export const useDizimistaDetalhe = (id: string | null) =>
  useQuery({
    queryKey: DIZIMO_KEYS.detalhe(id ?? ''),
    queryFn: () => detalharDizimista(id!),
    enabled: Boolean(id),
  });

export const useDevolucoes = (
  filtros?: {
    competencia?: string;
    unidadeId?: string;
    dizimistaId?: string;
    meioPagamento?: MeioDevolucao;
    status?: StatusDevolucao;
  },
  enabled = true,
) =>
  useQuery({
    queryKey: DIZIMO_KEYS.devolucoes(filtros),
    queryFn: () => listarDevolucoes(filtros),
    enabled,
  });

export const useAssiduidade = (
  params: { competencia: string; unidadeId?: string; apenasSemDevolucao?: boolean; busca?: string },
  enabled = true,
) =>
  useQuery({
    queryKey: DIZIMO_KEYS.assiduidade(params),
    queryFn: () => consultarAssiduidade(params),
    enabled: enabled && Boolean(params.competencia),
  });

export const useAniversariantes = (mes: number, unidadeId?: string, enabled = true) =>
  useQuery({
    queryKey: DIZIMO_KEYS.aniversariantes(mes, unidadeId),
    queryFn: () => listarAniversariantes({ mes, unidadeId }),
    enabled,
  });

export const useSorteios = (unidadeId?: string, enabled = true) =>
  useQuery({
    queryKey: DIZIMO_KEYS.sorteios(unidadeId),
    queryFn: () => listarSorteios(unidadeId),
    enabled,
  });

export const usePreviaSorteio = (
  params: {
    competencia: string;
    unidadeId?: string;
    criterio: CriterioElegibilidadeSorteio;
    excluirGanhadoresMeses: number;
  },
  enabled = true,
) =>
  useQuery({
    queryKey: DIZIMO_KEYS.previaSorteio(params),
    queryFn: () => preverElegiveisSorteio(params),
    enabled,
  });

export const useRelatorioSintetico = (ano: number, unidadeId?: string, enabled = true) =>
  useQuery({
    queryKey: DIZIMO_KEYS.sintetico(ano, unidadeId),
    queryFn: () => obterRelatorioSintetico(ano, unidadeId),
    enabled,
  });

export const useRelatorioGerencial = (competencia: string, unidadeId?: string, enabled = true) =>
  useQuery({
    queryKey: DIZIMO_KEYS.gerencial(competencia, unidadeId),
    queryFn: () => obterRelatorioGerencial(competencia, unidadeId),
    enabled,
  });

export const useMeuDizimo = (enabled = true) =>
  useQuery({
    queryKey: DIZIMO_KEYS.meuDizimo,
    queryFn: obterMeuDizimo,
    enabled,
  });

export const useDizimoMutations = () => {
  const queryClient = useQueryClient();
  const invalidar = () => queryClient.invalidateQueries({ queryKey: DIZIMO_KEYS.all });

  return {
    cadastrar: useMutation({
      mutationFn: (payload: CadastrarDizimistaPayload) => cadastrarDizimista(payload),
      onSuccess: invalidar,
    }),
    atualizar: useMutation({
      mutationFn: ({ id, payload }: { id: string; payload: AtualizarDizimistaPayload }) =>
        atualizarDizimista(id, payload),
      onSuccess: invalidar,
    }),
    alterarStatus: useMutation({
      mutationFn: ({ id, status, motivo }: { id: string; status: StatusDizimista; motivo?: string }) =>
        alterarStatusDizimista(id, status, motivo),
      onSuccess: invalidar,
    }),
    registrarDevolucao: useMutation({
      mutationFn: (payload: RegistrarDevolucaoPayload) => registrarDevolucao(payload),
      onSuccess: invalidar,
    }),
    estornarDevolucao: useMutation({
      mutationFn: ({ id, motivo }: { id: string; motivo: string }) => estornarDevolucao(id, motivo),
      onSuccess: invalidar,
    }),
    executarSorteio: useMutation({
      mutationFn: (payload: ExecutarSorteioPayload) => executarSorteio(payload),
      onSuccess: invalidar,
    }),
    confirmarEntrega: useMutation({
      mutationFn: ({ id, dataEntrega, observacao }: { id: string; dataEntrega?: string; observacao?: string }) =>
        confirmarEntregaSorteio(id, { dataEntrega, observacao }),
      onSuccess: invalidar,
    }),
    atualizarPreferenciasMeuDizimo: useMutation({
      mutationFn: (payload: PreferenciasMeuDizimoPayload) => atualizarPreferenciasMeuDizimo(payload),
      onSuccess: invalidar,
    }),
  };
};
