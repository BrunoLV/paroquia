package br.com.nsfatima.gestao.catequese.domain.policy;

import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.type.StatusInscricaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.TipoCelebracaoCatequese;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DisplayName("PoliticaElegibilidadeCelebracaoCatequese: regras sacramentais CIC")
class PoliticaElegibilidadeCelebracaoCatequeseTest {

    private final PoliticaElegibilidadeCelebracaoCatequese policy = new PoliticaElegibilidadeCelebracaoCatequese();

    @Test
    void deveImpedirRepeticaoDeBatismoEConfirmacao() {
        assertThatThrownBy(() -> policy.validarParticipante(
                TipoCelebracaoCatequese.BATISMO, true, false, StatusInscricaoCatequese.EM_CAMINHADA))
                .isInstanceOf(CatequeseDomainException.class);
        assertThatThrownBy(() -> policy.validarParticipante(
                TipoCelebracaoCatequese.CONFIRMACAO, true, true, StatusInscricaoCatequese.EM_CAMINHADA))
                .isInstanceOf(CatequeseDomainException.class);
    }

    @Test
    void deveExigirBatismoPrevioParaPrimeiraEucaristia() {
        assertThatThrownBy(() -> policy.validarParticipante(
                TipoCelebracaoCatequese.PRIMEIRA_EUCARISTIA, false, false, StatusInscricaoCatequese.EM_CAMINHADA))
                .isInstanceOf(CatequeseDomainException.class);
        assertThatCode(() -> policy.validarParticipante(
                TipoCelebracaoCatequese.PRIMEIRA_EUCARISTIA, true, false, StatusInscricaoCatequese.EM_CAMINHADA))
                .doesNotThrowAnyException();
    }

    @Test
    void devePermitirRascunhoSomenteParaBatismoEConfirmacao() {
        assertThat(policy.permiteGerarRascunhoAssento(TipoCelebracaoCatequese.BATISMO)).isTrue();
        assertThat(policy.permiteGerarRascunhoAssento(TipoCelebracaoCatequese.CONFIRMACAO)).isTrue();
        assertThat(policy.permiteGerarRascunhoAssento(TipoCelebracaoCatequese.PRIMEIRA_EUCARISTIA)).isFalse();
        assertThat(policy.permiteGerarRascunhoAssento(TipoCelebracaoCatequese.ENTREGA_CREDO)).isFalse();
    }
}
