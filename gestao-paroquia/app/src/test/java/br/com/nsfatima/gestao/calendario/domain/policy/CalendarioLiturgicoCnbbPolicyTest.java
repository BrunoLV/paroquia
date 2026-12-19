package br.com.nsfatima.gestao.calendario.domain.policy;

import br.com.nsfatima.gestao.calendario.domain.model.RegraTransferenciaLiturgica;
import br.com.nsfatima.gestao.calendario.domain.model.TipoCicloLiturgico;
import br.com.nsfatima.gestao.calendario.domain.model.TipoSolenidade;
import org.junit.jupiter.api.Test;

import java.time.DayOfWeek;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

class CalendarioLiturgicoCnbbPolicyTest {

    @Test
    void calculaSextaSantaEDatasMoveisCnbb() {
        LocalDate pascoa2026 = LocalDate.of(2026, 4, 5);
        assertThat(CalendarioLiturgicoCnbbPolicy.calcularSextaSanta(pascoa2026))
                .isEqualTo(LocalDate.of(2026, 4, 3));

        // Em 2026, Epifania = 04/01 (domingo), Batismo do Senhor = 11/01 (domingo seguinte)
        assertThat(CalendarioLiturgicoCnbbPolicy.calcularEpifaniaBrasil(2026))
                .isEqualTo(LocalDate.of(2026, 1, 4));
        assertThat(CalendarioLiturgicoCnbbPolicy.calcularBatismoDoSenhorBrasil(2026))
                .isEqualTo(LocalDate.of(2026, 1, 11));

        // Em 2029, Epifania = 07/01 (domingo), Batismo do Senhor = 08/01 (segunda-feira)
        assertThat(CalendarioLiturgicoCnbbPolicy.calcularEpifaniaBrasil(2029))
                .isEqualTo(LocalDate.of(2029, 1, 7));
        assertThat(CalendarioLiturgicoCnbbPolicy.calcularBatismoDoSenhorBrasil(2029))
                .isEqualTo(LocalDate.of(2029, 1, 8));
    }

    @Test
    void transfereSolenidadesCnbbParaDomingoSeguinte() {
        // 29/06/2026 é segunda-feira -> transfere para 05/07/2026 (domingo)
        LocalDate pedroPaulo = CalendarioLiturgicoCnbbPolicy.transferirParaDomingoSeguinteCnbb(
                LocalDate.of(2026, 6, 29));
        assertThat(pedroPaulo.getDayOfWeek()).isEqualTo(DayOfWeek.SUNDAY);
        assertThat(pedroPaulo).isEqualTo(LocalDate.of(2026, 7, 5));

        // 01/11/2026 já é domingo -> mantém 01/11/2026
        LocalDate todosSantos = CalendarioLiturgicoCnbbPolicy.transferirParaDomingoSeguinteCnbb(
                LocalDate.of(2026, 11, 1));
        assertThat(todosSantos).isEqualTo(LocalDate.of(2026, 11, 1));
    }

    @Test
    void resolveDataSolenidadeConformeRegra() {
        LocalDate pascoa2026 = LocalDate.of(2026, 4, 5);
        LocalDate advento2026 = LocalDate.of(2026, 11, 29);
        assertThat(CalendarioLiturgicoCnbbPolicy.resolverDataSolenidade(
                2026, pascoa2026, advento2026, TipoSolenidade.FIXA, 10, 12, null,
                RegraTransferenciaLiturgica.NENHUMA))
                .isEqualTo(LocalDate.of(2026, 10, 12));
        assertThat(CalendarioLiturgicoCnbbPolicy.resolverDataSolenidade(
                2026, pascoa2026, advento2026, TipoSolenidade.FIXA, 8, 15, null,
                RegraTransferenciaLiturgica.DOMINGO_SEGUINTE_CNBB))
                .isEqualTo(LocalDate.of(2026, 8, 16));
        assertThat(CalendarioLiturgicoCnbbPolicy.resolverDataSolenidade(
                2026, pascoa2026, advento2026, TipoSolenidade.MOVEL, null, null, null,
                RegraTransferenciaLiturgica.ULTIMO_DOMINGO_ANO_LITURGICO))
                .isEqualTo(LocalDate.of(2026, 11, 22));
    }

    @Test
    void precedenciaSegueTabelaGnlyc59() {
        assertThat(PrecedenciaLiturgicaPolicy.peso(TipoCicloLiturgico.TRIDUO_PASCAL)).isEqualTo(1);
        assertThat(PrecedenciaLiturgicaPolicy.peso(TipoCicloLiturgico.PASCOA)).isEqualTo(2);
        assertThat(PrecedenciaLiturgicaPolicy.peso(TipoCicloLiturgico.ADVENTO)).isEqualTo(3);
        assertThat(PrecedenciaLiturgicaPolicy.peso(TipoCicloLiturgico.TEMPO_COMUM)).isEqualTo(4);
    }
}
