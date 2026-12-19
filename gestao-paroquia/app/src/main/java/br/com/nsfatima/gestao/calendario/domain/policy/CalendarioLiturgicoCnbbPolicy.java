package br.com.nsfatima.gestao.calendario.domain.policy;

import br.com.nsfatima.gestao.calendario.domain.model.RegraTransferenciaLiturgica;
import br.com.nsfatima.gestao.calendario.domain.model.TipoSolenidade;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;

/**
 * Regras puras do Calendário Próprio do Brasil (CNBB, Cân. 1246 §2) e das Normas Universais
 * sobre o Ano Litúrgico e o Calendário (GNLYC). Stateless e zero-I/O.
 */
public final class CalendarioLiturgicoCnbbPolicy {

    private CalendarioLiturgicoCnbbPolicy() {
    }

    /** Sexta-feira da Paixão do Senhor: dois dias antes do Domingo de Páscoa. */
    public static LocalDate calcularSextaSanta(LocalDate pascoa) {
        return pascoa.minusDays(2);
    }

    /** Epifania do Senhor no Brasil: domingo entre 2 e 8 de janeiro. */
    public static LocalDate calcularEpifaniaBrasil(int ano) {
        for (int dia = 2; dia <= 8; dia++) {
            LocalDate data = LocalDate.of(ano, 1, dia);
            if (data.getDayOfWeek() == DayOfWeek.SUNDAY) {
                return data;
            }
        }
        return LocalDate.of(ano, 1, 6);
    }

    /**
     * Festa do Batismo do Senhor no Brasil (GNLYC / Diretório da CNBB): domingo seguinte à
     * Epifania; quando a Epifania recai em 7 ou 8 de janeiro, celebra-se na segunda-feira imediata.
     */
    public static LocalDate calcularBatismoDoSenhorBrasil(int ano) {
        LocalDate epifania = calcularEpifaniaBrasil(ano);
        return epifania.getDayOfMonth() >= 7 ? epifania.plusDays(1) : epifania.plusDays(7);
    }

    /**
     * Transfere a solenidade para o domingo seguinte quando recai em dia de semana (CNBB:
     * São Pedro e São Paulo, Assunção de Nossa Senhora e Todos os Santos).
     */
    public static LocalDate transferirParaDomingoSeguinteCnbb(LocalDate dataFixa) {
        return dataFixa.getDayOfWeek() == DayOfWeek.SUNDAY
                ? dataFixa
                : dataFixa.with(TemporalAdjusters.next(DayOfWeek.SUNDAY));
    }

    /**
     * Resolve a data efetiva de uma solenidade aplicando a regra de transferência da CNBB.
     *
     * @return a data resolvida ou {@code null} quando faltarem parâmetros obrigatórios
     */
    public static LocalDate resolverDataSolenidade(
            int ano,
            LocalDate pascoa,
            LocalDate adventoAtual,
            TipoSolenidade tipo,
            Integer mesFixo,
            Integer diaFixo,
            Integer offsetDiasPascoa,
            RegraTransferenciaLiturgica regra) {
        RegraTransferenciaLiturgica regraEfetiva = regra != null ? regra : RegraTransferenciaLiturgica.NENHUMA;
        return switch (regraEfetiva) {
            case DOMINGO_ENTRE_2_E_8_JAN -> calcularEpifaniaBrasil(ano);
            case BATISMO_DO_SENHOR -> calcularBatismoDoSenhorBrasil(ano);
            case ULTIMO_DOMINGO_ANO_LITURGICO -> adventoAtual.minusDays(7);
            case DOMINGO_SEGUINTE_CNBB -> {
                LocalDate base = dataBase(ano, pascoa, tipo, mesFixo, diaFixo, offsetDiasPascoa);
                yield base == null ? null : transferirParaDomingoSeguinteCnbb(base);
            }
            case NENHUMA -> dataBase(ano, pascoa, tipo, mesFixo, diaFixo, offsetDiasPascoa);
        };
    }

    private static LocalDate dataBase(
            int ano,
            LocalDate pascoa,
            TipoSolenidade tipo,
            Integer mesFixo,
            Integer diaFixo,
            Integer offsetDiasPascoa) {
        if (tipo == TipoSolenidade.FIXA) {
            if (mesFixo == null || diaFixo == null) {
                return null;
            }
            return LocalDate.of(ano, mesFixo, diaFixo);
        }
        int offset = offsetDiasPascoa != null ? offsetDiasPascoa : 0;
        return pascoa.plusDays(offset);
    }
}
