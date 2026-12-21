package br.com.nsfatima.gestao.organizacao.domain.policy;

import static org.assertj.core.api.Assertions.assertThat;

import br.com.nsfatima.gestao.support.domain.security.AtorContexto;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class AcessoMembrosOrganizacaoPolicyTest {

    private final UUID orgA = UUID.randomUUID();
    private final UUID orgB = UUID.randomUUID();

    private AtorContexto ator(String papel, UUID orgId) {
        return new AtorContexto("user", papel, "PAROQUIA", orgId, UUID.randomUUID(), null);
    }

    @Test
    void devePermitirEscopoGlobalParaParocoESecretaria() {
        assertThat(AcessoMembrosOrganizacaoPolicy.podeConsultar(ator("ROLE_PAROCO", null), orgA)).isTrue();
        assertThat(AcessoMembrosOrganizacaoPolicy.podeConsultar(
                ator("GLOBAL_SECRETARIA_PAROQUIAL", null), orgB)).isTrue();
        assertThat(AcessoMembrosOrganizacaoPolicy.podeConsultar(
                ator("MEMBRO_CONSELHO_PASTORAL", null), orgA)).isTrue();
    }

    @Test
    void deveRestringirCoordenadorEMembroAOProprioGrupo() {
        assertThat(AcessoMembrosOrganizacaoPolicy.podeConsultar(ator("COORDENADOR", orgA), orgA)).isTrue();
        assertThat(AcessoMembrosOrganizacaoPolicy.podeConsultar(ator("COORDENADOR", orgA), orgB)).isFalse();
        assertThat(AcessoMembrosOrganizacaoPolicy.podeConsultar(ator("MEMBRO_ATIVO", orgA), orgA)).isTrue();
        assertThat(AcessoMembrosOrganizacaoPolicy.podeConsultar(ator("MEMBRO_ATIVO", orgA), orgB)).isFalse();
    }

    @Test
    void deveNegarAdminTecnicoEFielSemVinculo() {
        assertThat(AcessoMembrosOrganizacaoPolicy.podeConsultar(ator("ROLE_ADMIN", null), orgA)).isFalse();
        assertThat(AcessoMembrosOrganizacaoPolicy.podeConsultar(ator("ROLE_ADMIN", orgA), orgA)).isFalse();
        assertThat(AcessoMembrosOrganizacaoPolicy.podeConsultar(ator("FIEL", orgA), orgA)).isFalse();
        assertThat(AcessoMembrosOrganizacaoPolicy.podeConsultar(ator("FIEL", null), orgA)).isFalse();
    }

    @Test
    void deveOcultarPendenciasIdoneidadeParaMembroComum() {
        assertThat(AcessoMembrosOrganizacaoPolicy.podeVerPendenciasIdoneidade(ator("COORDENADOR", orgA))).isTrue();
        assertThat(AcessoMembrosOrganizacaoPolicy.podeVerPendenciasIdoneidade(ator("PAROCO", null))).isTrue();
        assertThat(AcessoMembrosOrganizacaoPolicy.podeVerPendenciasIdoneidade(ator("MEMBRO_ATIVO", orgA))).isFalse();
        assertThat(AcessoMembrosOrganizacaoPolicy.podeVerPendenciasIdoneidade(ator("VOLUNTARIO", orgA))).isFalse();
    }
}
