package br.com.nsfatima.gestao.patrimonio.domain.policy;

import br.com.nsfatima.gestao.calendario.domain.exception.OperacaoProibidaException;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class DesincorporacaoPatrimonioPolicyTest {

    private final PadraoAutorizacaoPatrimonioPolicy policy = new PadraoAutorizacaoPatrimonioPolicy();

    @Test
    void desincorporacaoExclusivaDeParocoEBispo() {
        assertThatCode(() -> policy.assertPodeDesincorporarPatrimonio("PAROCO")).doesNotThrowAnyException();
        assertThatCode(() -> policy.assertPodeDesincorporarPatrimonio("BISPO_DIOCESANO")).doesNotThrowAnyException();

        assertThatThrownBy(() -> policy.assertPodeDesincorporarPatrimonio("SECRETARIA_PAROQUIAL"))
                .isInstanceOf(OperacaoProibidaException.class);
        assertThatThrownBy(() -> policy.assertPodeDesincorporarPatrimonio("MEMBRO_CONSELHO_ECONOMICO"))
                .isInstanceOf(OperacaoProibidaException.class);
        assertThatThrownBy(() -> policy.assertPodeDesincorporarPatrimonio("COORDENADOR"))
                .isInstanceOf(OperacaoProibidaException.class);
        assertThatThrownBy(() -> policy.assertPodeDesincorporarPatrimonio("ADMIN"))
                .isInstanceOf(OperacaoProibidaException.class);
    }
}
