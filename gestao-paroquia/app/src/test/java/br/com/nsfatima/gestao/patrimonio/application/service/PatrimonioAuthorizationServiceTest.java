package br.com.nsfatima.gestao.patrimonio.application.service;

import br.com.nsfatima.gestao.patrimonio.domain.policy.AutorizacaoPatrimonioPolicy;
import br.com.nsfatima.gestao.patrimonio.domain.exception.OperacaoPatrimonioProibidaException;
import br.com.nsfatima.gestao.support.domain.security.AtorContexto;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PatrimonioAuthorizationServiceTest {

    private final PatrimonioAuthorizationService service =
            new PatrimonioAuthorizationService(new AutorizacaoPatrimonioPolicy());
    private final UUID organizacaoId = UUID.randomUUID();

    @Test
    void deveRejeitarPapelNaoAutorizado() {
        AtorContexto actor = new AtorContexto("joao", "membro-ativo", "PASTORAL",
                organizacaoId, UUID.randomUUID(), null);

        assertThatThrownBy(() -> service.assertPodeGerirPatrimonio(actor, organizacaoId))
                .isInstanceOf(OperacaoPatrimonioProibidaException.class);
    }

    @Test
    void deveRejeitarCoordenadorParaOrganizacaoDiferente() {
        AtorContexto actor = new AtorContexto("joao", "coordenador", "PASTORAL",
                organizacaoId, UUID.randomUUID(), null);
        UUID outraOrganizacaoId = UUID.randomUUID();

        assertThatThrownBy(() -> service.assertPodeGerirPatrimonio(actor, outraOrganizacaoId))
                .isInstanceOf(OperacaoPatrimonioProibidaException.class);
    }

    @Test
    void devePermitirCoordenadorParaSuaPropriaOrganizacao() {
        AtorContexto actor = new AtorContexto("joao", "coordenador", "PASTORAL",
                organizacaoId, UUID.randomUUID(), null);

        assertThatCode(() -> service.assertPodeGerirPatrimonio(actor, organizacaoId)).doesNotThrowAnyException();
    }

    @Test
    void deveRejeitarAdminSemPoderPatrimonialCanonicamente() {
        AtorContexto actor = new AtorContexto("admin", "admin", "GLOBAL",
                null, UUID.randomUUID(), null);

        assertThatThrownBy(() -> service.assertPodeGerirPatrimonio(actor, UUID.randomUUID()))
                .isInstanceOf(OperacaoPatrimonioProibidaException.class);
    }

    @Test
    void devePermitirParocoParaQualquerOrganizacao() {
        AtorContexto actor = new AtorContexto("paroco", "paroco", "CLERO",
                UUID.randomUUID(), UUID.randomUUID(), null);

        assertThatCode(() -> service.assertPodeGerirPatrimonio(actor, UUID.randomUUID())).doesNotThrowAnyException();
    }
}
