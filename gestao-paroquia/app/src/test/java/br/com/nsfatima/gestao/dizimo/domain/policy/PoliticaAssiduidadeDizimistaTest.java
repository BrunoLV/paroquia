package br.com.nsfatima.gestao.dizimo.domain.policy;

import br.com.nsfatima.gestao.dizimo.domain.model.DadosCadastroDizimista;
import br.com.nsfatima.gestao.dizimo.domain.model.DevolucaoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.model.Dizimista;
import br.com.nsfatima.gestao.dizimo.domain.policy.PoliticaAssiduidadeDizimista.ResultadoAssiduidade;
import br.com.nsfatima.gestao.dizimo.domain.type.MeioDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.SituacaoAssiduidade;
import br.com.nsfatima.gestao.dizimo.domain.type.TipoDevolucao;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class PoliticaAssiduidadeDizimistaTest {

    private final PoliticaAssiduidadeDizimista politica = new PoliticaAssiduidadeDizimista();

    private Dizimista criarDizimista(LocalDate adesao) {
        return Dizimista.cadastrar(
                UUID.randomUUID(), "DZ-0010", adesao, true,
                new DadosCadastroDizimista(UUID.randomUUID(), null, null, 5,
                        new BigDecimal("100.00"), MeioDevolucao.PIX, true, true),
                Instant.parse("2025-01-01T10:00:00Z"));
    }

    private DevolucaoDizimo criarDevolucao(Dizimista dz, YearMonth ym) {
        return DevolucaoDizimo.registrar(new DevolucaoDizimo.NovoLancamento(
                dz.getId(), ym, TipoDevolucao.MENSAL, new BigDecimal("100.00"),
                ym.atDay(10), MeioDevolucao.PIX, dz.getUnidadeTerritorialId(),
                "DZ-" + ym + "-" + UUID.randomUUID().toString().substring(0, 6), null));
    }

    @Test
    void deveClassificarComoNovoNoMesDeAdesao() {
        Dizimista dz = criarDizimista(LocalDate.of(2026, 12, 5));
        ResultadoAssiduidade res = politica.avaliar(dz, List.of(), YearMonth.of(2026, 12));

        assertThat(res.situacao()).isEqualTo(SituacaoAssiduidade.NOVO);
        assertThat(res.devolveuNaCompetencia()).isFalse();
        assertThat(res.historico12Meses()).hasSize(12);
    }

    @Test
    void deveClassificarComoAssiduoComCincoDeSeisMeses() {
        Dizimista dz = criarDizimista(LocalDate.of(2026, 1, 1));
        List<DevolucaoDizimo> devs = List.of(
                criarDevolucao(dz, YearMonth.of(2026, 12)),
                criarDevolucao(dz, YearMonth.of(2026, 11)),
                criarDevolucao(dz, YearMonth.of(2026, 10)),
                criarDevolucao(dz, YearMonth.of(2026, 9)),
                criarDevolucao(dz, YearMonth.of(2026, 7))
        );

        ResultadoAssiduidade res = politica.avaliar(dz, devs, YearMonth.of(2026, 12));

        assertThat(res.situacao()).isEqualTo(SituacaoAssiduidade.ASSIDUO);
        assertThat(res.devolveuNaCompetencia()).isTrue();
        assertThat(res.mesesConsecutivosSemDevolucao()).isZero();
    }

    @Test
    void deveSinalizarSemDevolucaoRecenteComTresMesesConsecutivos() {
        Dizimista dz = criarDizimista(LocalDate.of(2026, 1, 1));
        List<DevolucaoDizimo> devs = List.of(
                criarDevolucao(dz, YearMonth.of(2026, 9)),
                criarDevolucao(dz, YearMonth.of(2026, 8)),
                criarDevolucao(dz, YearMonth.of(2026, 7))
        );

        ResultadoAssiduidade res = politica.avaliar(dz, devs, YearMonth.of(2026, 12));

        assertThat(res.situacao()).isEqualTo(SituacaoAssiduidade.SEM_DEVOLUCAO_RECENTE);
        assertThat(res.mesesConsecutivosSemDevolucao()).isEqualTo(3);
        assertThat(res.devolveuNaCompetencia()).isFalse();
    }
}
