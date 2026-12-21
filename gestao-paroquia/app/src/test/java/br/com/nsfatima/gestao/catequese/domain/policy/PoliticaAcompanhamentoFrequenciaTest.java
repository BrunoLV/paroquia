package br.com.nsfatima.gestao.catequese.domain.policy;

import br.com.nsfatima.gestao.catequese.domain.policy.PoliticaAcompanhamentoFrequencia.ResumoFrequencia;
import br.com.nsfatima.gestao.catequese.domain.type.StatusPresencaEncontro;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("PoliticaAcompanhamentoFrequencia: acompanhamento pastoral não punitivo")
class PoliticaAcompanhamentoFrequenciaTest {

    private final PoliticaAcompanhamentoFrequencia policy = new PoliticaAcompanhamentoFrequencia();

    @Test
    void deveSinalizarAtencaoComTresAusenciasSeguidas() {
        ResumoFrequencia r = policy.avaliar(List.of(
                StatusPresencaEncontro.PRESENTE,
                StatusPresencaEncontro.AUSENTE,
                StatusPresencaEncontro.AUSENTE,
                StatusPresencaEncontro.AUSENTE));
        assertThat(r.atencaoPastoral()).isTrue();
        assertThat(r.faltasConsecutivasAtuais()).isEqualTo(3);
        assertThat(r.motivoAtencao()).contains("3 ausências seguidas");
    }

    @Test
    void deveConsiderarJustificadaSemQuebrarParticipacao() {
        ResumoFrequencia r = policy.avaliar(List.of(
                StatusPresencaEncontro.PRESENTE,
                StatusPresencaEncontro.JUSTIFICADA,
                StatusPresencaEncontro.PRESENTE,
                StatusPresencaEncontro.PRESENTE));
        assertThat(r.atencaoPastoral()).isFalse();
        assertThat(r.percentualParticipacao()).isEqualByComparingTo(new BigDecimal("100.00"));
    }

    @Test
    void deveRetornarResumoVazioQuandoNaoHaRegistros() {
        ResumoFrequencia r = policy.avaliar(List.of());
        assertThat(r.totalEncontros()).isZero();
        assertThat(r.atencaoPastoral()).isFalse();
    }
}
