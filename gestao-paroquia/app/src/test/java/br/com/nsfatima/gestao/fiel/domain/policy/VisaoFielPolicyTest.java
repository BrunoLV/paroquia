package br.com.nsfatima.gestao.fiel.domain.policy;

import br.com.nsfatima.gestao.fiel.domain.policy.VisaoFielPolicy.Visao;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.assertj.core.api.Assertions.assertThat;

class VisaoFielPolicyTest {

    @ParameterizedTest
    @CsvSource({
            "admin,NOME", "paroco,COMPLETA", "bispo-diocesano,COMPLETA", "secretaria-paroquial,COMPLETA",
            "ROLE_PAROCO,COMPLETA", "coordenador,CONTATO", "secretario-conselho,NOME",
            "membro-conselho-pastoral,NOME", "vigario,NOME", "desconhecido,NOME"})
    void cadaPapelRecebeSuaVisao(String papel, Visao esperada) {
        assertThat(VisaoFielPolicy.para(papel)).isEqualTo(esperada);
    }

    @Test
    void papelNuloRecebeAVisaoMaisRestrita() {
        assertThat(VisaoFielPolicy.para(null)).isEqualTo(Visao.NOME);
    }
}
