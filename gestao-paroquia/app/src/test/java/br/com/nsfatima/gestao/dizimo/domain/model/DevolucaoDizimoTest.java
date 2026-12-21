package br.com.nsfatima.gestao.dizimo.domain.model;

import br.com.nsfatima.gestao.dizimo.domain.exception.DizimoDomainException;
import br.com.nsfatima.gestao.dizimo.domain.type.MeioDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.TipoDevolucao;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.UUID;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class DevolucaoDizimoTest {

    @Test
    void deveRegistrarEEstornarComMotivoSemPermitirDuploEstorno() {
        DevolucaoDizimo dev = DevolucaoDizimo.registrar(new DevolucaoDizimo.NovoLancamento(
                DizimistaId.novo(),
                YearMonth.of(2026, 12),
                TipoDevolucao.MENSAL,
                new BigDecimal("120.5"),
                LocalDate.of(2026, 12, 10),
                MeioDevolucao.PIX,
                UUID.randomUUID(),
                "DZ-2026-000001",
                "Recebido na secretaria"
        ));

        assertThat(dev.getValor()).isEqualByComparingTo("120.50");
        assertThat(dev.getStatus()).isEqualTo(StatusDevolucao.CONFIRMADA);

        Instant agora = Instant.parse("2026-12-20T15:00:00Z");
        dev.estornar("Lançamento em duplicidade", "padre.pedro", agora);

        assertThat(dev.getStatus()).isEqualTo(StatusDevolucao.ESTORNADA);
        assertThat(dev.getMotivoEstorno()).isEqualTo("Lançamento em duplicidade");
        assertThat(dev.getEstornadoPor()).isEqualTo("padre.pedro");
        assertThat(dev.getEstornadoEmUtc()).isEqualTo(agora);

        assertThatThrownBy(() -> dev.estornar("Outro motivo", "padre.pedro", agora))
                .isInstanceOf(DizimoDomainException.class)
                .hasMessageContaining("já foi estornada");
    }

    @Test
    void deveRecusarValorNaoPositivo() {
        assertThatThrownBy(() -> DevolucaoDizimo.registrar(new DevolucaoDizimo.NovoLancamento(
                DizimistaId.novo(), YearMonth.of(2026, 12), TipoDevolucao.MENSAL,
                new BigDecimal("-5.00"), LocalDate.of(2026, 12, 10), MeioDevolucao.DINHEIRO,
                UUID.randomUUID(), "DZ-2026-000002", null)))
                .isInstanceOf(DizimoDomainException.class)
                .hasMessageContaining("maior que zero");
    }
}
