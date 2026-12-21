package br.com.nsfatima.gestao.dizimo.domain.policy;

import br.com.nsfatima.gestao.dizimo.domain.model.DadosCadastroDizimista;
import br.com.nsfatima.gestao.dizimo.domain.model.Dizimista;
import br.com.nsfatima.gestao.dizimo.domain.policy.PoliticaElegibilidadeSorteio.FiltroElegibilidade;
import br.com.nsfatima.gestao.dizimo.domain.type.CriterioElegibilidadeSorteio;
import br.com.nsfatima.gestao.dizimo.domain.type.MeioDevolucao;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class PoliticaElegibilidadeSorteioTest {

    private final PoliticaElegibilidadeSorteio politica = new PoliticaElegibilidadeSorteio();

    private Dizimista criar(UUID unidade, String codigo, boolean optInSorteio) {
        return Dizimista.cadastrar(
                UUID.randomUUID(), codigo, LocalDate.of(2026, 1, 1), true,
                new DadosCadastroDizimista(unidade, null, null, 10, new BigDecimal("50.00"),
                        MeioDevolucao.PIX, false, optInSorteio),
                Instant.parse("2026-01-01T00:00:00Z"));
    }

    @Test
    void deveFiltrarOptInRodizioEComDevolucaoNaCompetencia() {
        UUID comA = UUID.randomUUID();
        UUID comB = UUID.randomUUID();
        Dizimista elegivel = criar(comA, "DZ-0001", true);
        Dizimista semOptIn = criar(comA, "DZ-0002", false);
        Dizimista ganhadorRecente = criar(comA, "DZ-0003", true);
        Dizimista outraCom = criar(comB, "DZ-0004", true);
        Dizimista semPagamento = criar(comA, "DZ-0005", true);

        List<Dizimista> res = politica.filtrarElegiveis(
                List.of(elegivel, semOptIn, ganhadorRecente, outraCom, semPagamento),
                new FiltroElegibilidade(
                        CriterioElegibilidadeSorteio.COM_DEVOLUCAO_NA_COMPETENCIA,
                        comA,
                        Set.of(elegivel.getId(), semOptIn.getId(), ganhadorRecente.getId(), outraCom.getId()),
                        Set.of(ganhadorRecente.getId())
                ));

        assertThat(res).containsExactly(elegivel);
    }
}
