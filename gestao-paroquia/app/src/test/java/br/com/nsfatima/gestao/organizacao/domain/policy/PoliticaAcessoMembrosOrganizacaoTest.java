package br.com.nsfatima.gestao.organizacao.domain.policy;

import static org.assertj.core.api.Assertions.assertThat;

import br.com.nsfatima.gestao.support.domain.security.AtorContexto;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class PoliticaAcessoMembrosOrganizacaoTest {

    private final UUID orgA = UUID.randomUUID();
    private final UUID orgB = UUID.randomUUID();

    private AtorContexto ator(String papel, UUID orgId) {
        return new AtorContexto("user", papel, "PAROQUIA", orgId, UUID.randomUUID(), null);
    }

    @Test
    void devePermitirEscopoGlobalParaParocoESecretaria() {
        assertThat(PoliticaAcessoMembrosOrganizacao.podeConsultar(ator("ROLE_PAROCO", null), orgA)).isTrue();
        assertThat(PoliticaAcessoMembrosOrganizacao.podeConsultar(
                ator("GLOBAL_SECRETARIA_PAROQUIAL", null), orgB)).isTrue();
        assertThat(PoliticaAcessoMembrosOrganizacao.podeConsultar(
                ator("MEMBRO_CONSELHO_PASTORAL", null), orgA)).isTrue();
    }

    @Test
    void deveRestringirCoordenadorEMembroAOProprioGrupo() {
        assertThat(PoliticaAcessoMembrosOrganizacao.podeConsultar(ator("COORDENADOR", orgA), orgA)).isTrue();
        assertThat(PoliticaAcessoMembrosOrganizacao.podeConsultar(ator("COORDENADOR", orgA), orgB)).isFalse();
        assertThat(PoliticaAcessoMembrosOrganizacao.podeConsultar(ator("MEMBRO_ATIVO", orgA), orgA)).isTrue();
        assertThat(PoliticaAcessoMembrosOrganizacao.podeConsultar(ator("MEMBRO_ATIVO", orgA), orgB)).isFalse();
    }

    @Test
    void deveNegarAdminTecnicoEFielSemVinculo() {
        assertThat(PoliticaAcessoMembrosOrganizacao.podeConsultar(ator("ROLE_ADMIN", null), orgA)).isFalse();
        assertThat(PoliticaAcessoMembrosOrganizacao.podeConsultar(ator("ROLE_ADMIN", orgA), orgA)).isFalse();
        assertThat(PoliticaAcessoMembrosOrganizacao.podeConsultar(ator("FIEL", orgA), orgA)).isFalse();
        assertThat(PoliticaAcessoMembrosOrganizacao.podeConsultar(ator("FIEL", null), orgA)).isFalse();
    }

    @Test
    void deveOcultarPendenciasIdoneidadeParaMembroComum() {
        assertThat(PoliticaAcessoMembrosOrganizacao.podeVerPendenciasIdoneidade(ator("COORDENADOR", orgA))).isTrue();
        assertThat(PoliticaAcessoMembrosOrganizacao.podeVerPendenciasIdoneidade(ator("PAROCO", null))).isTrue();
        assertThat(PoliticaAcessoMembrosOrganizacao.podeVerPendenciasIdoneidade(ator("MEMBRO_ATIVO", orgA))).isFalse();
        assertThat(PoliticaAcessoMembrosOrganizacao.podeVerPendenciasIdoneidade(ator("VOLUNTARIO", orgA))).isFalse();
    }
}
