package br.com.nsfatima.gestao.catequese.domain.policy;

import br.com.nsfatima.gestao.catequese.domain.policy.PoliticaAcessoCatequese.DecisaoAcesso;
import br.com.nsfatima.gestao.catequese.domain.policy.PoliticaAcessoCatequese.EntradaAcesso;
import br.com.nsfatima.gestao.catequese.domain.type.NivelAcessoCatequese;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("PoliticaAcessoCatequese: RBAC e ABAC canônico/LGPD")
class PoliticaAcessoCatequeseTest {

    private final PoliticaAcessoCatequese policy = new PoliticaAcessoCatequese();

    @Test
    void deveBloquearAdminMesmoComPrefixoGlobal() {
        DecisaoAcesso d1 = policy.resolver(new EntradaAcesso("ADMIN", UUID.randomUUID(), false, Set.of()));
        DecisaoAcesso d2 = policy.resolver(new EntradaAcesso("GLOBAL_ADMIN", UUID.randomUUID(), true, Set.of()));
        DecisaoAcesso d3 = policy.resolver(new EntradaAcesso("ROLE_GLOBAL_ADMIN", UUID.randomUUID(), false, Set.of()));
        assertThat(d1.nivel()).isEqualTo(NivelAcessoCatequese.NEGADO);
        assertThat(d2.podeAcessarModulo()).isFalse();
        assertThat(d3.podeAcessarModulo()).isFalse();
    }

    @Test
    void deveConcederAcessoPlenoParaParocoEBispo() {
        DecisaoAcesso paroco = policy.resolver(new EntradaAcesso("PAROCO", null, false, Set.of()));
        DecisaoAcesso bispo = policy.resolver(new EntradaAcesso("ROLE_CLERO_BISPO_DIOCESANO", null, false, Set.of()));
        assertThat(paroco.nivel()).isEqualTo(NivelAcessoCatequese.PLENO);
        assertThat(paroco.podeHomologarPlano()).isTrue();
        assertThat(paroco.podeGerarRascunhosSacramentos()).isTrue();
        assertThat(paroco.podeVerRelatorioGerencial()).isTrue();
        assertThat(bispo.nivel()).isEqualTo(NivelAcessoCatequese.PLENO);
        assertThat(bispo.podeVerRelatorioGerencial()).isTrue();
    }

    @Test
    void devePermitirSecretariaGerarRascunhosSemHomologarPlano() {
        DecisaoAcesso sec = policy.resolver(new EntradaAcesso("SECRETARIA_PAROQUIAL", null, false, Set.of()));
        assertThat(sec.nivel()).isEqualTo(NivelAcessoCatequese.SECRETARIA);
        assertThat(sec.podeGerarRascunhosSacramentos()).isTrue();
        assertThat(sec.podeHomologarPlano()).isFalse();
        assertThat(sec.podeVerDadosSensivelResponsavel()).isTrue();
        assertThat(sec.podeVerRelatorioGerencial()).isTrue();
    }

    @Test
    void deveRestringirCatequistaAsPropriasTurmasESemDadosSensiveis() {
        UUID minhaTurma = UUID.randomUUID();
        UUID outraTurma = UUID.randomUUID();
        DecisaoAcesso cat = policy.resolver(
                new EntradaAcesso("FIEL", UUID.randomUUID(), false, Set.of(minhaTurma)));
        assertThat(cat.nivel()).isEqualTo(NivelAcessoCatequese.CATEQUISTA_TURMA);
        assertThat(cat.podeVisualizarTurma(minhaTurma)).isTrue();
        assertThat(cat.podeGerenciarAgendaEDiario(minhaTurma)).isTrue();
        assertThat(cat.podeVisualizarTurma(outraTurma)).isFalse();
        assertThat(cat.podeVerDadosSensivelResponsavel()).isFalse();
        assertThat(cat.podeVerRelatorioGerencial()).isFalse();
    }

    @Test
    void devePermitirCoordenadorCatequeseDecidirAdmissaoTardia() {
        DecisaoAcesso coord = policy.resolver(new EntradaAcesso("COORDENADOR", UUID.randomUUID(), true, Set.of()));
        assertThat(coord.nivel()).isEqualTo(NivelAcessoCatequese.COORDENACAO_CATEQUESE);
        assertThat(coord.podeDecidirAdmissaoTardia()).isTrue();
        assertThat(coord.podeGerenciarItinerarios()).isTrue();
        assertThat(coord.podeHomologarPlano()).isFalse();
        assertThat(coord.podeVerRelatorioGerencial()).isTrue();
    }

    @Test
    void deveDirecionarFielComumParaProprioFiel() {
        DecisaoAcesso fiel = policy.resolver(new EntradaAcesso("FIEL", UUID.randomUUID(), false, Set.of()));
        assertThat(fiel.nivel()).isEqualTo(NivelAcessoCatequese.PROPRIO_FIEL);
        assertThat(fiel.podeListarVisaoGeral()).isFalse();
        assertThat(fiel.podeVerRelatorioGerencial()).isFalse();
        assertThat(fiel.podeAcessarModulo()).isTrue();
    }
}
