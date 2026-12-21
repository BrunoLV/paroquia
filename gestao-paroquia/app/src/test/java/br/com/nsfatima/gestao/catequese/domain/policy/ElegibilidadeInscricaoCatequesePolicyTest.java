package br.com.nsfatima.gestao.catequese.domain.policy;

import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.policy.ElegibilidadeInscricaoCatequesePolicy.SacramentosRecebidos;
import br.com.nsfatima.gestao.catequese.domain.type.ModalidadeCatequese;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DisplayName("ElegibilidadeInscricaoCatequesePolicy: sacramentos já recebidos")
class ElegibilidadeInscricaoCatequesePolicyTest {

    private final ElegibilidadeInscricaoCatequesePolicy policy = new ElegibilidadeInscricaoCatequesePolicy();
    private static final SacramentosRecebidos NENHUM = new SacramentosRecebidos(false, false, false);
    private static final SacramentosRecebidos BATIZADO = new SacramentosRecebidos(true, false, false);
    private static final SacramentosRecebidos EUCARISTIA = new SacramentosRecebidos(true, true, false);
    private static final SacramentosRecebidos CRISMADO = new SacramentosRecebidos(true, true, true);

    @Test
    void primeiraEucaristiaBloqueiaQuemJaComungouOuJaECrismado() {
        assertThatThrownBy(() -> policy.validar(ModalidadeCatequese.INFANTIL_EUCARISTIA, EUCARISTIA))
                .isInstanceOf(CatequeseDomainException.class).hasMessageContaining("Primeira Eucaristia");
        assertThatThrownBy(() -> policy.validar(ModalidadeCatequese.INFANTIL_EUCARISTIA, CRISMADO))
                .isInstanceOf(CatequeseDomainException.class);
        assertThatCode(() -> policy.validar(ModalidadeCatequese.INFANTIL_EUCARISTIA, BATIZADO))
                .doesNotThrowAnyException();
    }

    @Test
    void crismaEPerseverancaBloqueiamCrismado() {
        for (ModalidadeCatequese m : new ModalidadeCatequese[] {
                ModalidadeCatequese.CRISMA_JOVENS, ModalidadeCatequese.PERSEVERANCA}) {
            assertThatThrownBy(() -> policy.validar(m, CRISMADO))
                    .isInstanceOf(CatequeseDomainException.class).hasMessageContaining("crismado");
            assertThatCode(() -> policy.validar(m, EUCARISTIA)).doesNotThrowAnyException();
        }
    }

    @Test
    void adultosSoBloqueiaQuemTemTodaIniciacaoCristaECombinaOrigens() {
        assertThatThrownBy(() -> policy.validar(ModalidadeCatequese.ADULTOS_IVC, CRISMADO))
                .isInstanceOf(CatequeseDomainException.class);
        assertThatCode(() -> policy.validar(ModalidadeCatequese.ADULTOS_IVC, EUCARISTIA)).doesNotThrowAnyException();
        assertThatCode(() -> policy.validar(ModalidadeCatequese.ADULTOS_IVC, NENHUM)).doesNotThrowAnyException();
        assertThat(BATIZADO.ou(new SacramentosRecebidos(false, true, false))).isEqualTo(EUCARISTIA);
    }
}
