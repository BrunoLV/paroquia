export type LiturgicalSeason =
  | 'ADVENTO'
  | 'NATAL'
  | 'QUARESMA'
  | 'TRIDUO_PASCAL'
  | 'PASCOA'
  | 'TEMPO_COMUM';

export interface LiturgicalSeasonStyle {
  season: LiturgicalSeason;
  label: string;
  backgroundColor: string;
  textColor: string;
}

/**
 * Calculates Easter Sunday for a given year using Meeus/Jones/Butcher algorithm.
 */
export function calculateEaster(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1; // 0-indexed month
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
}

/**
 * Calculates the 1st Sunday of Advent (Sunday closest to Nov 30).
 */
export function calculateAdventStart(year: number): Date {
  const nov30 = new Date(year, 10, 30); // Nov is month 10
  const dayOfWeek = nov30.getDay(); // 0 (Sun) to 6 (Sat)
  let offset = 0;
  if (dayOfWeek === 0) {
    offset = 0;
  } else if (dayOfWeek <= 3) {
    offset = -dayOfWeek;
  } else {
    offset = 7 - dayOfWeek;
  }
  const advent = new Date(year, 10, 30 + offset);
  advent.setHours(0, 0, 0, 0);
  return advent;
}

/**
 * Returns the Liturgical Season for a given date.
 */
export function getLiturgicalSeason(dateInput: Date): LiturgicalSeason {
  const date = new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate());
  const year = date.getFullYear();

  // Easter and related dates for current year
  const easter = calculateEaster(year);
  const ashWednesday = new Date(year, easter.getMonth(), easter.getDate() - 46);
  const holyThursday = new Date(year, easter.getMonth(), easter.getDate() - 3);
  const easterSaturday = new Date(year, easter.getMonth(), easter.getDate() - 1);
  const pentecost = new Date(year, easter.getMonth(), easter.getDate() + 49);

  // Advent for current year
  const adventStart = calculateAdventStart(year);
  const christmas = new Date(year, 11, 25);

  // Batismo do Senhor no Brasil (fim do Tempo do Natal — GNLYC / Diretório da CNBB)
  const baptismOfLord = calcularBatismoDoSenhorBrasil(year);

  // Check Christmas season from previous year ending in Jan of current year
  if (date.getMonth() === 0 && date <= baptismOfLord) {
    return 'NATAL';
  }

  // Check Advent (1st Sunday of Advent to Dec 24)
  if (date >= adventStart && date < christmas) {
    return 'ADVENTO';
  }

  // Check Christmas (Dec 25 to Dec 31)
  if (date >= christmas) {
    return 'NATAL';
  }

  // Check Quaresma (Ash Wednesday to Holy Thursday morning)
  if (date >= ashWednesday && date < holyThursday) {
    return 'QUARESMA';
  }

  // Check Tríduo Pascal (Holy Thursday, Good Friday, Holy Saturday)
  if (date >= holyThursday && date <= easterSaturday) {
    return 'TRIDUO_PASCAL';
  }

  // Check Tempo Pascal (Easter Sunday to Pentecost)
  if (date >= easter && date <= pentecost) {
    return 'PASCOA';
  }

  // Otherwise: Tempo Comum
  return 'TEMPO_COMUM';
}

/**
 * Returns subtle pastel background styling and label for a Liturgical Season.
 */
export function getLiturgicalSeasonStyle(season: LiturgicalSeason): LiturgicalSeasonStyle {
  switch (season) {
    case 'ADVENTO':
      return {
        season,
        label: 'ADVENTO',
        backgroundColor: 'rgba(156, 39, 176, 0.08)',
        textColor: '#7b1fa2',
      };
    case 'QUARESMA':
      return {
        season,
        label: 'QUARESMA',
        backgroundColor: 'rgba(156, 39, 176, 0.08)',
        textColor: '#7b1fa2',
      };
    case 'TRIDUO_PASCAL':
      return {
        season,
        label: 'TRÍDUO PASCAL',
        backgroundColor: 'rgba(211, 47, 47, 0.10)',
        textColor: '#c62828',
      };
    case 'PASCOA':
      return {
        season,
        label: 'PÁSCOA',
        backgroundColor: 'rgba(255, 193, 7, 0.10)',
        textColor: '#b78103',
      };
    case 'NATAL':
      return {
        season,
        label: 'NATAL',
        backgroundColor: 'rgba(255, 193, 7, 0.10)',
        textColor: '#b78103',
      };
    case 'TEMPO_COMUM':
    default:
      return {
        season,
        label: 'TEMPO COMUM',
        backgroundColor: 'rgba(46, 125, 50, 0.08)',
        textColor: '#2e7d32',
      };
  }
}

/**
 * Calculates the Liturgical Sunday Cycle letter (A, B, or C) for a given civil year.
 * Formula: year % 3 === 1 -> 'A', year % 3 === 2 -> 'B', year % 3 === 0 -> 'C'.
 */
export function getLiturgicalCycleLetter(year: number): 'A' | 'B' | 'C' {
  const rem = Math.abs(year) % 3;
  if (rem === 1) return 'A';
  if (rem === 2) return 'B';
  return 'C';
}

/**
 * Returns the precedence weight (1 to 4, lower = higher priority — GNLYC n. 59).
 */
export function getPrecedenciaPeso(season: LiturgicalSeason): number {
  switch (season) {
    case 'TRIDUO_PASCAL':
      return 1;
    case 'PASCOA':
      return 2;
    case 'ADVENTO':
    case 'QUARESMA':
    case 'NATAL':
      return 3;
    case 'TEMPO_COMUM':
    default:
      return 4;
  }
}

export interface SolemnityInfo {
  chave: string;
  nome: string;
  date: Date;
  corLiturgica: 'BRANCO' | 'VERMELHO' | 'ROXO' | 'VERDE';
  fatorDemanda: number;
  tipo: 'FIXA' | 'MOVEL';
}

/** Tom hexadecimal representativo de cada cor litúrgica, mesma paleta usada em `getLiturgicalSeasonStyle`
 * (BRANCO usa o dourado festivo já adotado para Natal/Páscoa — branco puro não é legível em ambos os temas). */
const CORES_LITURGICAS_HEX: Record<SolemnityInfo['corLiturgica'], string> = {
  ROXO: '#7b1fa2',
  VERMELHO: '#c62828',
  VERDE: '#2e7d32',
  BRANCO: '#b78103',
};

export function getCorLiturgicaHex(cor: SolemnityInfo['corLiturgica']): string {
  return CORES_LITURGICAS_HEX[cor];
}

export type RegraTransferenciaLiturgica =
  | 'NENHUMA'
  | 'DOMINGO_ENTRE_2_E_8_JAN'
  | 'DOMINGO_SEGUINTE_CNBB'
  | 'ULTIMO_DOMINGO_ANO_LITURGICO'
  | 'BATISMO_DO_SENHOR';

export interface ApiSolenidadeDTO {
  id: string;
  chave: string;
  nome: string;
  tipoSolenidade: 'FIXA' | 'MOVEL';
  mesFixo?: number;
  diaFixo?: number;
  offsetDiasPascoa?: number;
  corLiturgica: 'BRANCO' | 'VERMELHO' | 'ROXO' | 'VERDE';
  fatorDemanda: number;
  nivelPrioridade: number;
  descricao?: string;
  ativo: boolean;
  regraTransferencia?: RegraTransferenciaLiturgica;
}

const calcularEpifaniaBrasil = (year: number): Date => {
  for (let dia = 2; dia <= 8; dia++) {
    const d = new Date(year, 0, dia);
    if (d.getDay() === 0) return d;
  }
  return new Date(year, 0, 6);
};

const calcularBatismoDoSenhorBrasil = (year: number): Date => {
  const epifania = calcularEpifaniaBrasil(year);
  return new Date(year, epifania.getMonth(), epifania.getDate() + (epifania.getDate() >= 7 ? 1 : 7));
};

const transferirParaDomingoSeguinteCnbb = (data: Date): Date => {
  const dow = data.getDay();
  return dow === 0 ? data : new Date(data.getFullYear(), data.getMonth(), data.getDate() + (7 - dow));
};

/**
 * Builds solemnity info dynamically from DB entities returned by the API.
 */
export function buildSolemnitiesFromApi(items: ApiSolenidadeDTO[], year: number): SolemnityInfo[] {
  if (!items || items.length === 0) {
    return getSolemnitiesForYear(year);
  }

  const easter = calculateEaster(year);
  const advent = calculateAdventStart(year);
  const addDays = (base: Date, days: number) => {
    return new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
  };

  return items
    .filter((item) => item.ativo)
    .map((item) => {
      const regra = item.regraTransferencia ?? 'NENHUMA';
      let date: Date;
      if (regra === 'DOMINGO_ENTRE_2_E_8_JAN') {
        date = calcularEpifaniaBrasil(year);
      } else if (regra === 'BATISMO_DO_SENHOR') {
        date = calcularBatismoDoSenhorBrasil(year);
      } else if (regra === 'ULTIMO_DOMINGO_ANO_LITURGICO') {
        date = addDays(advent, -7);
      } else {
        if (item.tipoSolenidade === 'FIXA' && item.mesFixo && item.diaFixo) {
          date = new Date(year, item.mesFixo - 1, item.diaFixo);
        } else {
          const offset = item.offsetDiasPascoa || 0;
          date = addDays(easter, offset);
        }
        if (regra === 'DOMINGO_SEGUINTE_CNBB') {
          date = transferirParaDomingoSeguinteCnbb(date);
        }
      }
      return {
        chave: item.chave,
        nome: item.nome,
        date,
        corLiturgica: item.corLiturgica,
        fatorDemanda: item.fatorDemanda || 1.0,
        tipo: item.tipoSolenidade,
      };
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}

/**
 * Returns all calculated solemnities (Fixed Santoral + Movable Offsets) for a given year as fallback.
 */
export function getSolemnitiesForYear(year: number): SolemnityInfo[] {
  const easter = calculateEaster(year);

  const addDays = (base: Date, days: number) => {
    return new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
  };

  const movel: SolemnityInfo[] = [
    { chave: 'QUARTA_CINZAS', nome: 'Quarta-feira de Cinzas', date: addDays(easter, -46), corLiturgica: 'ROXO', fatorDemanda: 2.2, tipo: 'MOVEL' },
    { chave: 'QUINTA_SANTA', nome: 'Quinta-feira Santa (Tríduo)', date: addDays(easter, -3), corLiturgica: 'BRANCO', fatorDemanda: 2.5, tipo: 'MOVEL' },
    { chave: 'SEXTA_SANTA', nome: 'Sexta-feira da Paixão (Tríduo)', date: addDays(easter, -2), corLiturgica: 'VERMELHO', fatorDemanda: 2.5, tipo: 'MOVEL' },
    { chave: 'SABADO_SANTO', nome: 'Sábado Santo / Vigília Pascal', date: addDays(easter, -1), corLiturgica: 'BRANCO', fatorDemanda: 2.5, tipo: 'MOVEL' },
    { chave: 'PASCOA', nome: 'Domingo da Ressurreição (Páscoa)', date: easter, corLiturgica: 'BRANCO', fatorDemanda: 3.0, tipo: 'MOVEL' },
    { chave: 'ASCENSAO', nome: 'Ascensão do Senhor', date: addDays(easter, 42), corLiturgica: 'BRANCO', fatorDemanda: 2.0, tipo: 'MOVEL' },
    { chave: 'PENTECOSTES', nome: 'Pentecostes', date: addDays(easter, 49), corLiturgica: 'VERMELHO', fatorDemanda: 2.5, tipo: 'MOVEL' },
    { chave: 'TRINDADE', nome: 'Santíssima Trindade', date: addDays(easter, 56), corLiturgica: 'BRANCO', fatorDemanda: 2.0, tipo: 'MOVEL' },
    { chave: 'CORPUS_CHRISTI', nome: 'Corpus Christi', date: addDays(easter, 60), corLiturgica: 'BRANCO', fatorDemanda: 2.5, tipo: 'MOVEL' },
    { chave: 'SAGRADO_CORACAO', nome: 'Sagrado Coração de Jesus', date: addDays(easter, 68), corLiturgica: 'BRANCO', fatorDemanda: 2.0, tipo: 'MOVEL' },
  ];

  const fixas: SolemnityInfo[] = [
    { chave: 'MAE_DE_DEUS', nome: 'Santa Maria, Mãe de Deus', date: new Date(year, 0, 1), corLiturgica: 'BRANCO', fatorDemanda: 3.0, tipo: 'FIXA' },
    { chave: 'EPIFANIA', nome: 'Epifania do Senhor', date: calcularEpifaniaBrasil(year), corLiturgica: 'BRANCO', fatorDemanda: 2.5, tipo: 'MOVEL' },
    { chave: 'BATISMO_DO_SENHOR', nome: 'Batismo do Senhor', date: calcularBatismoDoSenhorBrasil(year), corLiturgica: 'BRANCO', fatorDemanda: 2.5, tipo: 'MOVEL' },
    { chave: 'SAO_JOSE', nome: 'São José, Esposo de Maria', date: new Date(year, 2, 19), corLiturgica: 'BRANCO', fatorDemanda: 3.0, tipo: 'FIXA' },
    { chave: 'ANUNCIACAO', nome: 'Anunciação do Senhor', date: new Date(year, 2, 25), corLiturgica: 'BRANCO', fatorDemanda: 3.0, tipo: 'FIXA' },
    { chave: 'NATIVIDADE_JOAO_BATISTA', nome: 'Natividade de S. João Batista', date: new Date(year, 5, 24), corLiturgica: 'BRANCO', fatorDemanda: 3.0, tipo: 'FIXA' },
    { chave: 'SAO_PEDRO_SAO_PAULO', nome: 'São Pedro e São Paulo', date: transferirParaDomingoSeguinteCnbb(new Date(year, 5, 29)), corLiturgica: 'VERMELHO', fatorDemanda: 3.0, tipo: 'FIXA' },
    { chave: 'ASSUNCAO_NOSSA_SENHORA', nome: 'Assunção de Nossa Senhora', date: transferirParaDomingoSeguinteCnbb(new Date(year, 7, 15)), corLiturgica: 'BRANCO', fatorDemanda: 3.0, tipo: 'FIXA' },
    { chave: 'NOSSA_SENHORA_APARECIDA', nome: 'Nossa Senhora da Conceição Aparecida', date: new Date(year, 9, 12), corLiturgica: 'BRANCO', fatorDemanda: 3.0, tipo: 'FIXA' },
    { chave: 'TODOS_OS_SANTOS', nome: 'Todos os Santos', date: transferirParaDomingoSeguinteCnbb(new Date(year, 10, 1)), corLiturgica: 'BRANCO', fatorDemanda: 3.0, tipo: 'FIXA' },
    { chave: 'IMACULADA_CONCEICAO', nome: 'Imaculada Conceição', date: new Date(year, 11, 8), corLiturgica: 'BRANCO', fatorDemanda: 3.0, tipo: 'FIXA' },
    { chave: 'NATAL_DO_SENHOR', nome: 'Natal do Senhor', date: new Date(year, 11, 25), corLiturgica: 'BRANCO', fatorDemanda: 3.0, tipo: 'FIXA' },
  ];

  return [...movel, ...fixas].toSorted((a, b) => a.date.getTime() - b.date.getTime());
}
