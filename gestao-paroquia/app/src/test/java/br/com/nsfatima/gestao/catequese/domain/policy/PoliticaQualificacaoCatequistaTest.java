package br.com.nsfatima.gestao.catequese.domain.policy;

import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.policy.PoliticaQualificacaoCatequista.EntradaQualificacao;
import br.com.nsfatima.gestao.catequese.domain.policy.PoliticaQualificacaoCatequista.ResultadoQualificacao;
import br.com.nsfatima.gestao.catequese.domain.type.ModalidadeCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.QualificacaoCatequista;
import java.time.LocalDate;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DisplayName("PoliticaQualificacaoCatequista: qualificação e proteção de menores")
class PoliticaQualificacaoCatequistaTest {

    private final PoliticaQualificacaoCatequista policy = new PoliticaQualificacaoCatequista();
    private final LocalDate hoje = LocalDate.of(2026, 6, 15);

    @Test
    void deveRecusarAgenteSemVinculoNemMinisterio() {
        assertThatThrownBy(() -> policy.validar(new EntradaQualificacao(
                ModalidadeCatequese.INFANTIL_EUCARISTIA, false, false, false, false, hoje)))
                .isInstanceOf(CatequeseDomainException.class)
                .hasMessageContaining("Pastoral da Catequese");
    }

    @Test
    void deveBloquearTurmaDeMenoresSemTermoVigente() {
        assertThatThrownBy(() -> policy.validar(new EntradaQualificacao(
                ModalidadeCatequese.CRISMA_JOVENS, true, false, false, false, hoje)))
                .isInstanceOf(CatequeseDomainException.class)
                .hasMessageContaining("Termo de Proteção de Menores");
    }

    @Test
    void deveApenasAlertarEmTurmaDeAdultosSemTermo() {
        ResultadoQualificacao res = policy.validar(new EntradaQualificacao(
                ModalidadeCatequese.ADULTOS_IVC, false, true, false, false, hoje));
        assertThat(res.qualificacao()).isEqualTo(QualificacaoCatequista.MEMBRO_PASTORAL_CATEQUESE);
        assertThat(res.alerta()).isNotBlank();
    }

    @Test
    void devePriorizarMinistroInstituidoComTermoVigente() {
        ResultadoQualificacao res = policy.validar(new EntradaQualificacao(
                ModalidadeCatequese.INFANTIL_EUCARISTIA, true, true, true, false, hoje));
        assertThat(res.qualificacao()).isEqualTo(QualificacaoCatequista.MINISTRO_CATEQUISTA);
        assertThat(res.alerta()).isNull();
    }
}
