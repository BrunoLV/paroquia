export type TipoOrganismoParoquial =
  | "MATRIZ"
  | "COMUNIDADE"
  | "CLERO"
  | "CONSELHO_PASTORAL"
  | "CONSELHO_ECONOMICO"
  | "PASTORAL"
  | "MOVIMENTO"
  | "SERVICO_PAROQUIAL"
  | "CONSELHO"
  | "OUTRO";

export type Vocacao = "LEIGO" | "CATECUMENO" | "SACERDOTE" | "DIACONO" | "RELIGIOSO";

export const VOCACAO_LABELS: Record<Vocacao, string> = {
  LEIGO: "Leigo(a)",
  CATECUMENO: "Catecúmeno(a)",
  SACERDOTE: "Sacerdote",
  DIACONO: "Diácono",
  RELIGIOSO: "Religioso(a)",
};

export type Sexo = "MASCULINO" | "FEMININO" | "NAO_INFORMADO";
export type EstadoCivil =
  | "SOLTEIRO"
  | "CASADO_IGREJA"
  | "CASADO_CIVIL"
  | "CASADO_RELIGIOSO_E_CIVIL"
  | "VIUVO"
  | "DIVORCIADO"
  | "DIVORCIADO_NOVA_UNIAO"
  | "MATRIMONIO_DECLARADO_NULO"
  | "UNIAO_ESTAVEL";
export type PreferenciaCanalComunicacao =
  "WHATSAPP" | "EMAIL" | "SMS" | "TELEFONE" | "NENHUM";
export type Parentesco = "FILHO" | "ENTEADO" | "TUTELADO" | "OUTRO";

export interface Endereco {
  cep?: string | null;
  logradouro?: string | null;
  numero?: string | null;
  complemento?: string | null;
  bairro?: string | null;
  cidade?: string | null;
  uf?: string | null;
  estado?: string | null;
}

export interface Dependente {
  id?: string;
  nome: string;
  dataNascimento?: string | null;
  parentesco?: Parentesco;
  batizado?: boolean;
  primeiraComunhao?: boolean;
  crismado?: boolean;
}

export interface VidaSacramental {
  batizado?: boolean;
  dataBatismo?: string | null;
  paroquiaBatismo?: string | null;
  celebranteBatismo?: string | null;
  livroBatismo?: string | null;
  folhaBatismo?: string | null;
  termoBatismo?: string | null;
  padrinhosBatismo?: string | null;

  primeiraComunhao?: boolean;
  dataPrimeiraComunhao?: string | null;
  paroquiaPrimeiraComunhao?: string | null;
  turmaCatequese?: string | null;

  crismado?: boolean;
  dataCrisma?: string | null;
  paroquiaCrisma?: string | null;
  celebranteCrisma?: string | null;
  padrinhoCrisma?: string | null;

  casadoIgrejaCatolica?: boolean;
  dataMatrimonio?: string | null;
  paroquiaMatrimonio?: string | null;
  numeroProcessoMatrimonial?: string | null;
  certidaoMatrimonio?: string | null;
  nomePaiCertidao?: string | null;
  nomeMaeCertidao?: string | null;
  testemunhasMatrimonio?: string | null;
}

export interface ConsentimentoLgpd {
  termoConsentimentoAceito?: boolean;
  dataHoraConsentimentoUtc?: string | null;
  ipConsentimento?: string | null;
  versaoTermoConsentimento?: string | null;
  usoImagemAutorizado?: boolean;
  permitirDivulgacaoAniversario?: boolean;
  responsavelMenorNome?: string | null;
  responsavelMenorCpf?: string | null;
}

export interface Fiel {
  fielId?: string;
  id: string;
  nome: string | null;
  sexo?: Sexo;
  cpf: string | null;
  rg?: string | null;
  dataNascimento: string | null;
  profissao?: string | null;
  email: string | null;
  telefone: string | null;
  telefoneFixo?: string | null;
  celularWhatsapp?: string | null;
  preferenciaCanalComunicacao?: PreferenciaCanalComunicacao;
  endereco?: Endereco | string | null;
  estadoCivil?: EstadoCivil;
  conjugeId?: string | null;
  vocacao: Vocacao;
  ativo: boolean;
  batizado?: boolean;
  primeiraComunhao?: boolean;
  crismado?: boolean;
  casadoIgrejaCatolica?: boolean;
  vidaSacramental?: VidaSacramental | null;
  dependentes?: Dependente[];
  habilidadesVoluntariado?: string | null;
  consentimentoLgpd?: ConsentimentoLgpd | null;
  consentimento?: ConsentimentoLgpd | null;
  dadosIdentificacao?: {
    cpfFormatado?: string | null;
    rg?: string | null;
    paisOrigem?: string | null;
    tipoDocumentoEstrangeiro?: TipoDocumentoEstrangeiro | null;
    documentoEstrangeiroFormatado?: string | null;
  };
  contato?: {
    celularFormatado?: string | null;
    isWhatsapp?: boolean;
    telefoneFixoFormatado?: string | null;
    email?: string | null;
  };
  igrejaFrequenta?: { id: string; nome: string; tipo: string } | null;
  isDizimista?: boolean;
  permitirDivulgacaoAniversario?: boolean;
  termoConsentimentoAceito?: boolean;
  usoImagemAutorizado?: boolean;
  responsavelMenorNome?: string;
  responsavelMenorCpf?: string;
  isAtivo?: boolean;
}

export interface CreateFielPayload {
  nome: string;
  sexo: Sexo;
  paisOrigem: string;
  cpf?: string;
  rg?: string;
  tipoDocumentoEstrangeiro?: TipoDocumentoEstrangeiro;
  numeroDocumentoEstrangeiro?: string;
  dataNascimento: string;
  profissao?: string;
  email: string;
  celular: string;
  isWhatsapp: boolean;
  unidadeTerritorialId: string;
  isDizimista: boolean;
  permitirDivulgacaoAniversario: boolean;
  termoConsentimentoAceito?: boolean;
  usoImagemAutorizado?: boolean;
  responsavelMenorNome?: string;
  responsavelMenorCpf?: string;
  telefone?: string;
  telefoneFixo?: string;
  celularWhatsapp?: string;
  preferenciaCanalComunicacao?: PreferenciaCanalComunicacao;
  endereco?: Endereco | string;
  estadoCivil?: EstadoCivil;
  conjugeId?: string;
  vocacao?: Vocacao;
  batizado?: boolean;
  primeiraComunhao?: boolean;
  crismado?: boolean;
  casadoIgrejaCatolica?: boolean;
  vidaSacramental?: VidaSacramental;
  dependentes?: Dependente[];
  habilidadesVoluntariado?: string;
  consentimentoLgpd?: ConsentimentoLgpd;
}

export interface UpdateFielPayload {
  nome?: string;
  cpf?: string;
  rg?: string;
  paisOrigem?: string;
  tipoDocumentoEstrangeiro?: TipoDocumentoEstrangeiro;
  numeroDocumentoEstrangeiro?: string;
  dataNascimento?: string;
  sexo?: Sexo;
  profissao?: string;
  email?: string;
  celular?: string;
  isWhatsapp?: boolean;
  unidadeTerritorialId?: string;
  isDizimista?: boolean;
  permitirDivulgacaoAniversario?: boolean;
  termoConsentimentoAceito?: boolean;
  usoImagemAutorizado?: boolean;
  responsavelMenorNome?: string;
  responsavelMenorCpf?: string;
  telefone?: string;
  telefoneFixo?: string;
  celularWhatsapp?: string;
  preferenciaCanalComunicacao?: PreferenciaCanalComunicacao;
  endereco?: Endereco | string;
  estadoCivil?: EstadoCivil;
  conjugeId?: string;
  vocacao?: Vocacao;
  ativo?: boolean;
  batizado?: boolean;
  primeiraComunhao?: boolean;
  crismado?: boolean;
  casadoIgrejaCatolica?: boolean;
  vidaSacramental?: VidaSacramental;
  dependentes?: Dependente[];
  habilidadesVoluntariado?: string;
  consentimentoLgpd?: ConsentimentoLgpd;
}

export type TipoDocumentoEstrangeiro = "RNE_RNM" | "PASSAPORTE";


/** Sacramento declarado em inscrição de catequese e ainda não comprovado no cadastro do fiel. */
export type SacramentoDeclarado = 'BATISMO' | 'PRIMEIRA_EUCARISTIA' | 'CONFIRMACAO';
