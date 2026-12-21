package br.com.nsfatima.gestao.catequese.domain.model;

import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.model.InscricaoCatequese.DadosAdmissaoTardia;
import br.com.nsfatima.gestao.catequese.domain.model.InscricaoCatequese.DadosBatismoPrevio;
import br.com.nsfatima.gestao.catequese.domain.model.InscricaoCatequese.DadosResponsavelLegal;
import br.com.nsfatima.gestao.catequese.domain.type.CondicaoCatecumenal;
import br.com.nsfatima.gestao.catequese.domain.type.ModalidadeCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.StatusInscricaoCatequese;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DisplayName("InscricaoCatequese: LGPD Art. 14, admissão tardia e anonimização")
class InscricaoCatequeseTest {

    @Test
    void deveExigirResponsavelECpfValidoParaMenorDe18() {
        assertThatThrownBy(() -> InscricaoCatequese.validarMenorIdade(
                true, new DadosResponsavelLegal(null, "Mãe", "111.111.111-11", "MAE"), true))
                .isInstanceOf(CatequeseDomainException.class)
                .hasMessageContaining("CPF");

        assertThatCode(() -> InscricaoCatequese.validarMenorIdade(
                true, new DadosResponsavelLegal(null, "Mãe Exemplo", "52998224725", "MAE"), true))
                .doesNotThrowAnyException();
    }

    @Test
    void deveExigirConsentimentoLgpd() {
        assertThatThrownBy(() -> InscricaoCatequese.validarMenorIdade(false, null, false))
                .isInstanceOf(CatequeseDomainException.class)
                .hasMessageContaining("consentimento");
    }

    @Test
    void deveDecidirDiscernimentoAdmissaoTardiaEAnonimizar() {
        InscricaoCatequese i = new InscricaoCatequese(
                UUID.randomUUID(), UUID.randomUUID(), UUID.randomUUID(),
                ModalidadeCatequese.INFANTIL_EUCARISTIA, UUID.randomUUID(), LocalDate.of(2026, 4, 10),
                new DadosBatismoPrevio(true, false, false, CondicaoCatecumenal.BATIZADO_EM_INICIACAO,
                        null, null, null, null, null),
                new DadosResponsavelLegal(null, "Responsável", "52998224725", "MAE"),
                true, Instant.now(), "Apoio visual", null,
                new DadosAdmissaoTardia(true, "Mudança de cidade", null, null, null),
                StatusInscricaoCatequese.EM_DISCERNIMENTO_ADMISSAO_TARDIA);

        InscricaoCatequese acolhida = i.decidirAdmissaoTardia(true, "Acolhida em consenso.", "paroco", Instant.now());
        assertThat(acolhida.status()).isEqualTo(StatusInscricaoCatequese.EM_CAMINHADA);
        assertThat(acolhida.turmaId()).isNotNull();

        InscricaoCatequese anon = acolhida.anonimizarPorLgpd();
        assertThat(anon.responsavel().nome()).isNull();
        assertThat(anon.responsavel().cpf()).isNull();
        assertThat(anon.necessidadeAdaptacaoPedagogica()).isNull();
        assertThat(anon.status()).isEqualTo(StatusInscricaoCatequese.DESLIGADA);
    }
}
