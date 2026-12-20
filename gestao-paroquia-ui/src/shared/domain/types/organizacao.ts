import type { TipoOrganismoParoquial } from './fiel';

export type SetorPastoral =
  "SANTIFICACAO_LITURGIA" | "FORMACAO_ENSINAR" | "SOCIAL_CARIDADE";

/** Múnus (tríplice missão de Cristo) a que uma pastoral ou serviço serve. */
export const SETOR_PASTORAL_OPCOES: Record<SetorPastoral, string> = {
  FORMACAO_ENSINAR: "Ensinar (evangelização, catequese e formação)",
  SANTIFICACAO_LITURGIA: "Santificar (liturgia, oração e sacramentos)",
  SOCIAL_CARIDADE: "Governar (caridade organizada e promoção humana)",
};

/** Natureza do conselho: CPP/CPC são pastorais; CAEP é econômico e nunca acolhe pastorais. */
export type SubtipoConselho = "CPP" | "CPC" | "CAEP";

export const SUBTIPO_CONSELHO_LABELS: Record<SubtipoConselho, string> = {
  CPP: "Conselho Pastoral Paroquial (CPP)",
  CPC: "Conselho Pastoral Comunitário (CPC)",
  CAEP: "Conselho para Assuntos Econômicos (CAEP)",
};

/**
 * Idoneidade pastoral do agente: guarda apenas datas e quem conferiu o envio, nunca o conteúdo dos documentos.
 * `pendencias` lista o que ainda impede o agente de exercer a função que ocupa.
 */
export interface IdoneidadeAgente {
  formacaoConcluidaEm?: string | null;
  vivenciaSacramentalAtestadaEm?: string | null;
  termoProtecaoMenoresEm?: string | null;
  termoProtecaoMenoresValidoAte?: string | null;
  enviadoEm?: string | null;
  enviadoPor?: string | null;
  apto: boolean;
  pendencias: string[];
}

export type FuncaoCoordenacao = "COORDENADOR" | "VICE_COORDENADOR";

export const FUNCAO_COORDENACAO_LABELS: Record<FuncaoCoordenacao, string> = {
  COORDENADOR: "Coordenador",
  VICE_COORDENADOR: "Vice-Coordenador",
};

export type StatusMandato = "PROPOSTO" | "HOMOLOGADO" | "VETADO" | "ENCERRADO";

/**
 * Mandato temporário de coordenação: proposto pelo grupo ou conselho e só legítimo após a
 * homologação do Pároco (Cân. 519 e 317).
 */
export interface MandatoCoordenacao {
  id: string;
  organizacaoId: string;
  fielId: string;
  fielNome: string | null;
  funcao: FuncaoCoordenacao;
  inicio: string;
  fim: string;
  status: StatusMandato;
  /** `true` quando homologado e dentro do período hoje. */
  vigente: boolean;
  motivoVeto?: string | null;
  decididoEmUtc?: string | null;
}

export type AmbitoOrganismo = "PAROQUIAL" | "DIOCESANO" | "NACIONAL" | "INTERNACIONAL";

export const AMBITO_ORGANISMO_LABELS: Record<AmbitoOrganismo, string> = {
  PAROQUIAL: "Paroquial",
  DIOCESANO: "Diocesano",
  NACIONAL: "Nacional",
  INTERNACIONAL: "Internacional",
};

export type PapelEclesial =
  | "ADMIN"
  | "BISPO_DIOCESANO"
  | "PAROCO"
  | "VIGARIO"
  | "DIACONO_PAROQUIAL"
  | "SECRETARIA_PAROQUIAL"
  | "FIEL"
  | "SECRETARIO_CONSELHO"
  | "MEMBRO_CONSELHO_PASTORAL"
  | "MEMBRO_CONSELHO_ECONOMICO"
  | "COORDENADOR"
  | "SECRETARIO_GRUPO"
  | "MEMBRO_ATIVO"
  | "VOLUNTARIO";

export const PAPEL_ECLESIAL_LABELS: Record<string, string> = {
  ADMIN: "Administrador de Infraestrutura",
  BISPO_DIOCESANO: "Bispo Diocesano",
  PAROCO: "Pároco / Administrador Paroquial",
  VIGARIO: "Vigário Paroquial",
  DIACONO_PAROQUIAL: "Diácono Paroquial",
  SECRETARIA_PAROQUIAL: "Secretaria Paroquial",
  FIEL: "Fiel",
  SECRETARIO_CONSELHO: "Secretário de Conselho",
  MEMBRO_CONSELHO_PASTORAL: "Membro do Conselho Pastoral (CPP/CPC)",
  MEMBRO_CONSELHO_ECONOMICO: "Membro do Conselho Econômico (CAE)",
  COORDENADOR: "Coordenador de Grupo/Pastoral",
  SECRETARIO_GRUPO: "Secretário de Grupo/Pastoral",
  MEMBRO_ATIVO: "Membro Ativo",
  VOLUNTARIO: "Voluntário",
  admin: "Administrador de Infraestrutura",
  "bispo-diocesano": "Bispo Diocesano",
  paroco: "Pároco / Administrador Paroquial",
  vigario: "Vigário Paroquial",
  "diacono-paroquial": "Diácono Paroquial",
  "secretaria-paroquial": "Secretaria Paroquial",
  fiel: "Fiel",
  "secretario-conselho": "Secretário de Conselho",
  "membro-conselho-pastoral": "Membro do Conselho Pastoral (CPP/CPC)",
  "membro-conselho-economico": "Membro do Conselho Econômico (CAE)",
  coordenador: "Coordenador de Grupo/Pastoral",
  "secretario-grupo": "Secretário de Grupo/Pastoral",
  "membro-ativo": "Membro Ativo",
  voluntario: "Voluntário",
};

/**
 * Nó da hierarquia organizacional da paróquia (Matriz, Comunidades, pastorais,
 * movimentos, clero). A mesma estrutura em árvore (via `parentId`) é usada tanto
 * para navegação/organograma quanto para escopo de autorização de eventos/projetos.
 */
export interface Organizacao {
  id: string;
  nome: string;
  tipo: TipoOrganismoParoquial | string;
  /** Espelho legado de leitura (e-mail ou, na falta dele, telefone). */
  contato: string | null;
  email?: string | null;
  telefone?: string | null;
  coordenador?: string | null;
  viceCoordenador?: string | null;
  ativo: boolean;
  /** ID da organização pai na hierarquia, ou `null`/ausente para nós de topo (ex: Matriz). */
  parentId?: string | null;
  /** ID do registro oficial de Pastoral/Movimento vinculado, quando `tipo` for `PASTORAL` ou `MOVIMENTO`. */
  pastoralOficialId?: string | null;
  setorPastoral?: SetorPastoral | null;
  /** Natureza do conselho; preenchida somente quando `tipo` for `CONSELHO`. */
  subtipoConselho?: SubtipoConselho | null;
}

export type TipoUnidadeTerritorial = 'MATRIZ' | 'COMUNIDADE';

export interface UnidadeTerritorial {
  id: string;
  nome: string;
  tipo: TipoUnidadeTerritorial;
  contato: string | null;
  ativo: boolean;
  parentId?: string | null;

  // Canônicos
  padroeiro?: string | null;
  dataFestaPadroeira?: string | null;
  dataDedicacaoAltar?: string | null;
  possuiSacrario: boolean;
  possuiPiaBatismal: boolean;
  clerigoResponsavelId?: string | null;
  clerigoResponsavelNome?: string | null;

  // Fiscais e Jurídicos
  cnpj?: string | null;
  inscricaoMunicipal?: string | null;
  inscricaoImobiliariaIptu?: string | null;
  processoImunidadeIptu?: string | null;

  // Registro de Imóveis (RGI)
  cartorioRgi?: string | null;
  matriculaImovel?: string | null;
  tipoAquisicao?: string | null;
  areaTerrenoM2?: number | null;
  areaConstruidaM2?: number | null;

  // Segurança e Concessionárias
  avcbNumero?: string | null;
  avcbValidade?: string | null;
  lotacaoMaximaBombeiros?: number | null;
  codigoConsumidorEnergia?: string | null;
  codigoConsumidorAgua?: string | null;

  // Contato e Endereço Estruturado (LGPD Criptografado no Backend)
  telefone?: string | null;
  email?: string | null;
  enderecoCep?: string | null;
  enderecoLogradouro?: string | null;
  enderecoNumero?: string | null;
  enderecoComplemento?: string | null;
  enderecoBairro?: string | null;
  enderecoCidade?: string | null;
  enderecoUf?: string | null;
}

export interface Diocese {
  id: string;
  nome: string;
  bispoDiocesano: string;
  cnpjMitra?: string | null;
  cidade?: string | null;
  uf?: string | null;
  contato?: string | null;
  ativo: boolean;
}

export interface GovernoEclesiastico {
  id: string;
  dioceseId: string;
  dioceseNome?: string | null;
  bispoDiocesano?: string | null;
  parocoId?: string | null;
  parocoNome?: string | null;
  parocoNomeEclesiastico?: string | null;
  dataPosseParoco?: string | null;
  decretoErecaoParoquia?: string | null;
  dataInstalacaoParoquia?: string | null;
  livroTomboNumero?: string | null;
}

/**
 * Cadastro oficial de uma Pastoral ou Movimento, referenciado por `Organizacao.pastoralOficialId`
 * para distinguir o registro "oficial" (nome canônico) das organizações que o representam localmente.
 */
export interface PastoralMovimentoOficial {
  id: string;
  nome: string;
  tipo: "PASTORAL" | "MOVIMENTO";
  ambito?: AmbitoOrganismo | null;
  /** Autoridade que reconheceu os estatutos (Cân. 299 e 304); exigida para movimentos. */
  estatutoAutoridade?: string | null;
  estatutoData?: string | null;
  estatutoReferencia?: string | null;
  /** Somente leitura: `true` quando há reconhecimento formal dos estatutos. */
  estatutoReconhecido?: boolean;
}

/**
 * Espaço físico (sala, salão, igreja, etc.) onde eventos podem ser realizados.
 * Usado para checagem de conflito de agenda (mesmo local/período) e para alocação
 * de ativos patrimoniais vinculados a um evento nesse local.
 */
export interface Local {
  id: string;
  nome: string;
  tipo: string;
  capacidadeMaxima: number;
  descricao?: string | null;
  ativo: boolean;
  igrejaId?: string | null;
  igrejaNome?: string | null;
  cep?: string | null;
  logradouro?: string | null;
  numero?: string | null;
  complemento?: string | null;
  bairro?: string | null;
  cidade?: string | null;
  uf?: string | null;
  enderecoFormatado?: string | null;
  deletedAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

/** Formulário de criação/edição de um {@link Local}. */
export interface LocalFormValues {
  nome: string;
  tipo: string;
  capacidadeMaxima: number;
  descricao?: string;
  ativo?: boolean;
  igrejaId?: string | null;
  cep?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  uf?: string;
}

/**
 * Projeto pastoral/administrativo que agrupa uma série de eventos ao longo de um período.
 * O `status` segue seu próprio ciclo de vida, independente do status de cada evento vinculado.
 */

export interface OrganogramaNode {
  id: string;
  label: string;
  type:
    | "PAROQUIA"
    | "ORGANIZACAO"
    | "UNIDADE_TERRITORIAL"
    | "ORGANIZACAO"
    | "MEMBRO"
    | "GRUPO"
    | string;
  subtype: string;
  responsavelNome: string | null;
  responsavelPapel: string | null;
  viceResponsavelNome: string | null;
  children: OrganogramaNode[];
  /** Sub-organizações filhas (quando o nó é uma organização), mantidas à parte de `children` para permitir renderização/expansão independente do restante da árvore. */
  orgChildren?: OrganogramaNode[];
}

