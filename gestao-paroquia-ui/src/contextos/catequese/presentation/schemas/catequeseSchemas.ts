import { z } from 'zod';

/** Validação estrita dos dígitos verificadores de CPF (LGPD Art. 14 § 1º). */
export const cpfValido = (valor?: string | null): boolean => {
  if (!valor) return false;
  const d = valor.replaceAll(/\D/gu, '');
  if (d.length !== 11 || /^(\d)\1{10}$/u.test(d)) return false;
  let soma = 0;
  for (let i = 0; i < 9; i++) soma += Number(d[i]) * (10 - i);
  let dv1 = (soma * 10) % 11;
  if (dv1 === 10) dv1 = 0;
  if (dv1 !== Number(d[9])) return false;
  soma = 0;
  for (let i = 0; i < 10; i++) soma += Number(d[i]) * (11 - i);
  let dv2 = (soma * 10) % 11;
  if (dv2 === 10) dv2 = 0;
  return dv2 === Number(d[10]);
};

export const planoCatequeseSchema = z.object({
  anoReferencia: z.number().int().min(2000).max(2100),
  unidadeTerritorialId: z.string().optional(),
  titulo: z.string().trim().min(3, 'Informe o título do plano.'),
  diretrizDiocesana: z.string().optional(),
  objetivosPastorais: z.string().optional(),
  planoFormacaoCatequistas: z.string().optional(),
  planoEncontrosFamilias: z.string().optional(),
  idadeMinimaInfantil: z.number().int().min(4).max(17),
  idadeMinimaCrisma: z.number().int().min(10).max(25),
  idadeMinimaAdultos: z.number().int().min(18).max(99),
});

export const turmaCatequeseSchema = z.object({
  planoCatequeseId: z.string().min(1, 'Selecione o plano de catequese.'),
  itinerarioId: z.string().optional(),
  etapaItinerarioId: z.string().optional(),
  unidadeTerritorialId: z.string().min(1, 'Selecione a comunidade/Matriz.'),
  organizacaoId: z.string().min(1, 'Selecione a Pastoral da Catequese responsável.'),
  localId: z.string().optional(),
  codigo: z.string().trim().min(2, 'Informe o código da turma.'),
  nome: z.string().trim().min(3, 'Informe o nome da turma.'),
  modalidade: z.enum(['INFANTIL_EUCARISTIA', 'PERSEVERANCA', 'CRISMA_JOVENS', 'ADULTOS_IVC']),
  modeloItinerario: z.enum(['IVC_RICA', 'PLANEJAMENTO_PROPRIO']),
  diaSemana: z.string().optional(),
  horarioInicio: z.string().optional(),
  horarioFim: z.string().optional(),
  dataInicio: z.string().min(1, 'Informe a data de início.'),
  dataFimPrevista: z.string().optional(),
  capacidadeVagas: z.number().int().min(1, 'Capacidade deve ser positiva.'),
  status: z.enum(['PLANEJADA', 'INSCRICOES_ABERTAS', 'EM_ANDAMENTO', 'CONCLUIDA', 'CANCELADA']),
});

export const inscricaoCatequeseSchema = z.object({
  turmaId: z.string().optional(),
  catequizandoFielId: z.string().min(1, 'Selecione o fiel catequizando.'),
  modalidade: z.enum(['INFANTIL_EUCARISTIA', 'PERSEVERANCA', 'CRISMA_JOVENS', 'ADULTOS_IVC']),
  unidadeTerritorialId: z.string().min(1, 'Selecione a comunidade/Matriz.'),
  dataInscricao: z.string().min(1, 'Informe a data da inscrição.'),
  jaBatizado: z.boolean(),
  jaFezPrimeiraEucaristia: z.boolean(),
  jaCrismado: z.boolean(),
  condicaoCatecumenal: z.enum(['CATECUMENO', 'BATIZADO_EM_INICIACAO']),
  paroquiaBatismo: z.string().optional(),
  dioceseBatismo: z.string().optional(),
  responsavelNome: z.string().optional(),
  responsavelCpf: z.string().optional(),
  parentescoResponsavel: z.string().optional(),
  consentimentoLgpdAceito: z.boolean().refine((v) => v, 'O consentimento LGPD é obrigatório.'),
  necessidadeAdaptacaoPedagogica: z.string().optional(),
  observacaoAcompanhamento: z.string().optional(),
  motivoAdmissaoTardia: z.string().optional(),
  menorDe18: z.boolean(),
}).superRefine((data, ctx) => {
  if (data.menorDe18) {
    if (!data.responsavelNome || data.responsavelNome.trim().length < 3) {
      ctx.addIssue({
        code: 'custom',
        path: ['responsavelNome'],
        message: 'Nome do responsável legal obrigatório para menores de 18 anos (LGPD Art. 14).',
      });
    }
    if (!cpfValido(data.responsavelCpf)) {
      ctx.addIssue({
        code: 'custom',
        path: ['responsavelCpf'],
        message: 'Informe um CPF válido para o responsável legal.',
      });
    }
  }
});

export const ministroCatequistaSchema = z.object({
  fielId: z.string().min(1, 'Selecione o fiel.'),
  dataInstituicao: z.string().min(1, 'Informe a data de instituição.'),
  dioceseInstituicao: z.string().trim().min(3, 'Informe a diocese.'),
  referenciaDecreto: z.string().optional(),
  termoProtecaoMenoresEm: z.string().optional(),
  termoProtecaoMenoresValidoAte: z.string().optional(),
  ativo: z.boolean(),
});

export const encontroAgendaSchema = z.object({
  tipoEventoTurma: z.enum(['ENCONTRO_REGULAR', 'ENCONTRO_FAMILIAS', 'RETIRO', 'EVENTO_EXTRA']),
  titulo: z.string().trim().min(3, 'Informe o título.'),
  descricao: z.string().optional(),
  dataInicio: z.string().min(1, 'Informe a data.'),
  horaInicio: z.string().min(1, 'Informe a hora inicial.'),
  horaFim: z.string().min(1, 'Informe a hora final.'),
  localId: z.string().optional(),
  ativoIds: z.array(z.string()),
  encontroConteudoId: z.string().optional(),
  repeticoesSemanais: z.number().int().min(1).max(20),
});

export const diarioBordoSchema = z.object({
  encontroTurmaId: z.string().optional(),
  dataAtividade: z.string().min(1, 'Informe a data da atividade.'),
  tituloAtividade: z.string().trim().min(3, 'Informe o título da atividade.'),
  resumoAtividades: z.string().trim().min(5, 'Descreva resumidamente as atividades realizadas.'),
  materiaisUtilizados: z.string().optional(),
  encaminhamentosProximoEncontro: z.string().optional(),
  observacoesPastorais: z.string().optional(),
});
