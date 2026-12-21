package br.com.nsfatima.gestao.dizimo.domain.policy;

import br.com.nsfatima.gestao.dizimo.domain.policy.PoliticaAcessoDizimo.DecisaoAcesso;
import br.com.nsfatima.gestao.dizimo.domain.policy.PoliticaAcessoDizimo.EntradaAcesso;
import br.com.nsfatima.gestao.dizimo.domain.type.NivelAcessoDizimo;
import java.time.YearMonth;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class PoliticaAcessoDizimoTest {

    private final PoliticaAcessoDizimo politica = new PoliticaAcessoDizimo();

    @Test
    void deveNegarAdminTecnicoPorIsolamentoECanonLgpd() {
        DecisaoAcesso d = politica.resolver(new EntradaAcesso("ROLE_GLOBAL_ADMIN", UUID.randomUUID(), false, Set.of()));
        assertThat(d.nivel()).isEqualTo(NivelAcessoDizimo.NEGADO);
        assertThat(d.podeAcessarModulo()).isFalse();
    }

    @Test
    void devePermitirEstornoPlenoParaParocoEApenasMesCorrenteParaSecretaria() {
        YearMonth atual = YearMonth.of(2026, 12);
        YearMonth anterior = YearMonth.of(2026, 11);

        DecisaoAcesso paroco = politica.resolver(new EntradaAcesso("ROLE_GLOBAL_PAROCO", null, false, Set.of()));
        DecisaoAcesso secretaria = politica.resolver(
                new EntradaAcesso("ROLE_GLOBAL_SECRETARIA_PAROQUIAL", null, false, Set.of()));

        assertThat(paroco.podeEstornar(anterior, atual)).isTrue();
        assertThat(secretaria.podeEstornar(atual, atual)).isTrue();
        assertThat(secretaria.podeEstornar(anterior, atual)).isFalse();
    }

    @Test
    void deveRestringirPastoralDoDizimoAoEscopoDaComunidadeESemRelatorioGerencial() {
        UUID comA = UUID.randomUUID();
        UUID comB = UUID.randomUUID();

        DecisaoAcesso coord = politica.resolver(
                new EntradaAcesso("ROLE_PASTORAL_COORDENADOR", UUID.randomUUID(), true, Set.of(comA)));

        assertThat(coord.nivel()).isEqualTo(NivelAcessoDizimo.PASTORAL_COMUNIDADE);
        assertThat(coord.permiteUnidade(comA)).isTrue();
        assertThat(coord.permiteUnidade(comB)).isFalse();
        assertThat(coord.podeVerRelatorioGerencial()).isFalse();
        assertThat(coord.podeVerValoresFinanceiros()).isFalse();
        assertThat(coord.podeExecutarSorteio()).isTrue();
    }

    @Test
    void devePermitirRelatorioGerencialEmLeituraParaCaep() {
        DecisaoAcesso caep = politica.resolver(
                new EntradaAcesso("ROLE_CONSELHO_MEMBRO_CONSELHO_ECONOMICO", UUID.randomUUID(), false, Set.of()));

        assertThat(caep.nivel()).isEqualTo(NivelAcessoDizimo.CONTABIL_CAEP);
        assertThat(caep.podeVerRelatorioGerencial()).isTrue();
        assertThat(caep.podeVerValoresFinanceiros()).isTrue();
        assertThat(caep.podeGerenciarDizimistas()).isFalse();
    }

    @Test
    void deveAceitarPapeisComHifenPersistidosNoDominio() {
        DecisaoAcesso secretaria = politica.resolver(new EntradaAcesso("secretaria-paroquial", null, false, Set.of()));
        DecisaoAcesso caep = politica.resolver(new EntradaAcesso("membro-conselho-economico", null, false, Set.of()));
        DecisaoAcesso bispo = politica.resolver(new EntradaAcesso("bispo-diocesano", null, false, Set.of()));

        assertThat(secretaria.nivel()).isEqualTo(NivelAcessoDizimo.SECRETARIA);
        assertThat(caep.nivel()).isEqualTo(NivelAcessoDizimo.CONTABIL_CAEP);
        assertThat(bispo.nivel()).isEqualTo(NivelAcessoDizimo.PLENO);
    }
}
