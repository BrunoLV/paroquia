import { z } from 'zod';

const meioEnum = z.enum(['PIX', 'DINHEIRO', 'TRANSFERENCIA', 'CARTAO_DEBITO', 'CHEQUE', 'ENVELOPE']);
const tipoDevolucaoEnum = z.enum(['MENSAL', 'DECIMO_TERCEIRO', 'OFERTA_EXTRA']);
const criterioSorteioEnum = z.enum(['COM_DEVOLUCAO_NA_COMPETENCIA', 'TODOS_ATIVOS_AUTORIZADOS']);

export const dizimistaFormSchema = z.object({
  fielId: z.string().min(1, 'Selecione o fiel.'),
  unidadeTerritorialId: z.string().min(1, 'Selecione a Matriz ou Comunidade.'),
  nomeParaIntencao: z.string().max(150, 'Máximo de 150 caracteres.').optional().or(z.literal('')),
  dataAniversarioMatrimonio: z.string().optional().or(z.literal('')),
  diaPreferencial: z.string().optional().or(z.literal('')).refine((v) => {
    if (!v) return true;
    const n = Number(v);
    return Number.isInteger(n) && n >= 1 && n <= 28;
  }, 'Informe um dia entre 1 e 28.'),
  valorCompromisso: z.string().optional().or(z.literal('')).refine((v) => {
    if (!v) return true;
    const n = Number(v.replace(',', '.'));
    return Number.isFinite(n) && n > 0;
  }, 'Valor deve ser maior que zero.'),
  meioPreferencial: meioEnum.optional().or(z.literal('')),
  dataAdesao: z.string().optional().or(z.literal('')),
  consentimentoAceito: z.boolean(),
  autorizarIntencaoAniversario: z.boolean(),
  autorizarParticipacaoSorteio: z.boolean(),
});

export type DizimistaFormValues = z.infer<typeof dizimistaFormSchema>;

export const devolucaoFormSchema = z.object({
  dizimistaId: z.string().min(1, 'Selecione o dizimista.'),
  competencia: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Informe a competência no formato AAAA-MM.'),
  tipoDevolucao: tipoDevolucaoEnum,
  valor: z.string().min(1, 'Informe o valor.').refine((v) => {
    const n = Number(v.replace(',', '.'));
    return Number.isFinite(n) && n > 0;
  }, 'Valor deve ser maior que zero.'),
  dataDevolucao: z.string().min(1, 'Informe a data da devolução.'),
  meioPagamento: meioEnum,
  unidadeTerritorialId: z.string().optional().or(z.literal('')),
  observacaoInterna: z.string().max(300, 'Máximo de 300 caracteres.').optional().or(z.literal('')),
});

export type DevolucaoFormValues = z.infer<typeof devolucaoFormSchema>;

export const estornoDevolucaoSchema = z.object({
  motivo: z.string().trim().min(5, 'Descreva o motivo do estorno (mínimo 5 caracteres).').max(300),
});

export type EstornoDevolucaoValues = z.infer<typeof estornoDevolucaoSchema>;

export const sorteioFormSchema = z.object({
  competencia: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Informe a competência (AAAA-MM).'),
  unidadeTerritorialId: z.string().optional().or(z.literal('')),
  descricaoPresente: z.string().trim().min(3, 'Descreva a lembrança/presente.').max(200),
  criterioElegibilidade: criterioSorteioEnum,
  excluirGanhadoresMeses: z.string().refine((v) => {
    const n = Number(v);
    return Number.isInteger(n) && n >= 0 && n <= 60;
  }, 'Informe um número inteiro entre 0 e 60 meses.'),
});

export type SorteioFormValues = z.infer<typeof sorteioFormSchema>;
