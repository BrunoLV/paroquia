package br.com.nsfatima.gestao.fiel.domain.policy;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import br.com.nsfatima.gestao.fiel.domain.service.ValidacaoDocumentoCivil;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class PoliticaSalvaguardaMenorTest {

    private final ValidacaoDocumentoCivil validacao = new ValidacaoDocumentoCivil();

    @Test
    void deveExigirNomeECpfValidoParaMenorComConsentimento() {
        LocalDate nascimento = LocalDate.now().minusYears(10);
        assertThat(PoliticaSalvaguardaMenor.ehMenor(nascimento)).isTrue();

        assertThatThrownBy(() -> PoliticaSalvaguardaMenor.validar(nascimento, true, null, null, validacao))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Art. 14");

        assertThatThrownBy(() -> PoliticaSalvaguardaMenor.validar(
                nascimento, true, "Maria Mãe", "11111111111", validacao))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("CPF do responsável legal");

        assertThatCode(() -> PoliticaSalvaguardaMenor.validar(
                nascimento, true, "Maria Mãe", "11144477735", validacao))
                .doesNotThrowAnyException();
    }

    @Test
    void deveDispensarResponsavelSemConsentimentoOuParaMaiorDeIdade() {
        assertThatCode(() -> PoliticaSalvaguardaMenor.validar(
                LocalDate.now().minusYears(10), false, null, null, validacao))
                .doesNotThrowAnyException();

        assertThatCode(() -> PoliticaSalvaguardaMenor.validar(
                LocalDate.now().minusYears(25), true, null, null, validacao))
                .doesNotThrowAnyException();
    }
}
