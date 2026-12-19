package br.com.nsfatima.gestao.calendario.domain.model;

/**
 * Regra canônica/CNBB de transferência ou cálculo especial da data de uma solenidade litúrgica
 * no Calendário Próprio do Brasil (Cân. 1246 §2 e Diretório da Liturgia da CNBB).
 */
public enum RegraTransferenciaLiturgica {
    /** Mantém a data fixa ou o deslocamento exato em relação à Páscoa. */
    NENHUMA,
    /** Epifania do Senhor no Brasil: domingo entre 2 e 8 de janeiro. */
    DOMINGO_ENTRE_2_E_8_JAN,
    /** Solenidade transferida para o domingo seguinte quando cai em dia de semana (CNBB). */
    DOMINGO_SEGUINTE_CNBB,
    /** Solenidade de Cristo Rei: último domingo do Ano Litúrgico. */
    ULTIMO_DOMINGO_ANO_LITURGICO,
    /** Festa do Batismo do Senhor: domingo após a Epifania (ou segunda-feira se Epifania em 7 ou 8/jan). */
    BATISMO_DO_SENHOR
}
