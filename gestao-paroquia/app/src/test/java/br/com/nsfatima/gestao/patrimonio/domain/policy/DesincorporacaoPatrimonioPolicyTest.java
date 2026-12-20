package br.com.nsfatima.gestao.patrimonio.domain.policy;

import br.com.nsfatima.gestao.patrimonio.domain.exception.OperacaoPatrimonioProibidaException;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class DesincorporacaoPatrimonioPolicyTest {

    private final AutorizacaoPatrimonioPolicy policy = new AutorizacaoPatrimonioPolicy();

    @Test
    void desincorporacaoExclusivaDeParocoEBispo() {
        assertThatCode(() -> policy.assertPodeDesincorporarPatrimonio("PAROCO")).doesNotThrowAnyException();
        assertThatCode(() -> policy.assertPodeDesincorporarPatrimonio("BISPO_DIOCESANO")).doesNotThrowAnyException();

        assertThatThrownBy(() -> policy.assertPodeDesincorporarPatrimonio("SECRETARIA_PAROQUIAL"))
                .isInstanceOf(OperacaoPatrimonioProibidaException.class);
        assertThatThrownBy(() -> policy.assertPodeDesincorporarPatrimonio("MEMBRO_CONSELHO_ECONOMICO"))
                .isInstanceOf(OperacaoPatrimonioProibidaException.class);
        assertThatThrownBy(() -> policy.assertPodeDesincorporarPatrimonio("COORDENADOR"))
                .isInstanceOf(OperacaoPatrimonioProibidaException.class);
        assertThatThrownBy(() -> policy.assertPodeDesincorporarPatrimonio("ADMIN"))
                .isInstanceOf(OperacaoPatrimonioProibidaException.class);
    }
}
