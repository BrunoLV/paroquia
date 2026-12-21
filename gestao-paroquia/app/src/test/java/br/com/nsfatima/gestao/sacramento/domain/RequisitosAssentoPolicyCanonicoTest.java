package br.com.nsfatima.gestao.sacramento.domain;

import br.com.nsfatima.gestao.sacramento.domain.exception.AssentoImutavelException;
import br.com.nsfatima.gestao.sacramento.domain.model.AssentoSacramental;
import br.com.nsfatima.gestao.sacramento.domain.model.AssentoSacramentalId;
import br.com.nsfatima.gestao.sacramento.domain.model.NotificacaoCanonica;
import br.com.nsfatima.gestao.sacramento.domain.model.PapelParticipante;
import br.com.nsfatima.gestao.sacramento.domain.model.Participante;
import br.com.nsfatima.gestao.sacramento.domain.model.ReferenciaLivro;
import br.com.nsfatima.gestao.sacramento.domain.model.TeorAssento;
import br.com.nsfatima.gestao.sacramento.domain.model.TipoEventoAverbacao;
import br.com.nsfatima.gestao.sacramento.domain.model.TipoSacramento;
import br.com.nsfatima.gestao.sacramento.domain.model.Visibilidade;
import br.com.nsfatima.gestao.sacramento.domain.policy.BatismoRequisitosPolicy;
import br.com.nsfatima.gestao.sacramento.domain.policy.ConfirmacaoRequisitosPolicy;
import br.com.nsfatima.gestao.sacramento.domain.policy.PrimeiraEucaristiaRequisitosPolicy;
import br.com.nsfatima.gestao.sacramento.domain.policy.MatrimonioRequisitosPolicy;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class RequisitosAssentoPolicyCanonicoTest {

    private static final LocalDateTime CELEBRACAO = LocalDateTime.of(2026, 4, 12, 10, 0);

    private static Participante p(PapelParticipante papel, String nome, String condicao, String localNasc) {
        return new Participante(UUID.randomUUID(), papel, nome, null, localNasc, true, true, 30,
                condicao, null, null);
    }

    @Test
    void batismoEmergenciaSemCertidaoCivilEComMinistroExtraordinario() {
        TeorAssento teor = new TeorAssento(
                new ReferenciaLivro("1", "2", "3"),
                "Matriz",
                CELEBRACAO,
                "Hospital",
                List.of(
                        p(PapelParticipante.BATIZANDO, "Ana", null, "São Paulo/SP"),
                        p(PapelParticipante.PAI, "Carlos", null, null),
                        p(PapelParticipante.MAE, "Lucia", null, null),
                        p(PapelParticipante.MINISTRO_CELEBRANTE, "Enfermeira Maria",
                                "MINISTRO_EXTRAORDINARIO", null)),
                Map.of("estadoFiliacao", "MATRIMONIAL"),
                false);

        assertThat(new BatismoRequisitosPolicy().pendencias(teor)).isEmpty();

        Participante ministro = teor.participantes().get(3);
        assertThat(ministro.requerClerigo()).isFalse();
        assertThat(ministro.comFiel(UUID.randomUUID(), false).fielId()).isNotNull();
    }

    @Test
    void batismoMatrimonialExigeAmbosOsPaisSalvoJustificativa() {
        TeorAssento semPai = new TeorAssento(
                new ReferenciaLivro("1", "2", "3"), "Matriz", CELEBRACAO, "Igreja",
                List.of(
                        p(PapelParticipante.BATIZANDO, "Ana", null, "SP"),
                        p(PapelParticipante.MAE, "Lucia", null, null),
                        p(PapelParticipante.MINISTRO_CELEBRANTE, "Pe. João", "PRESBITERO", null)),
                Map.of("estadoFiliacao", "MATRIMONIAL"), false);
        assertThat(new BatismoRequisitosPolicy().pendencias(semPai))
                .anyMatch(m -> m.contains("pai e da mãe"));

        TeorAssento comJustificativa = new TeorAssento(
                semPai.referenciaLivro(), semPai.paroquiaCustodiante(), semPai.dataCelebracao(),
                semPai.localCelebracao(), semPai.participantes(),
                Map.of("estadoFiliacao", "MATRIMONIAL", "filiacaoJustificativa", "Pai ausente"), false);
        assertThat(new BatismoRequisitosPolicy().pendencias(comJustificativa)).isEmpty();
    }

    @Test
    void confirmacaoRejeitaDiaconoEExigePais() {
        TeorAssento teor = new TeorAssento(
                new ReferenciaLivro("1", "2", "3"), "Matriz", CELEBRACAO, "Igreja",
                List.of(
                        p(PapelParticipante.CRISMANDO, "Lucas", null, null),
                        p(PapelParticipante.MINISTRO_CELEBRANTE, "Diác. Pedro", "DIACONO", null)),
                Map.of("batismoParoquia", "P", "batismoDiocese", "D",
                        "batismoLivro", "1", "batismoFolha", "2", "batismoTermo", "3"),
                false);

        List<String> pendencias = new ConfirmacaoRequisitosPolicy().pendencias(teor);
        assertThat(pendencias).anyMatch(m -> m.contains("Cân. 882"));
        assertThat(pendencias).anyMatch(m -> m.contains("Cân. 895"));
    }

    @Test
    void primeiraEucaristiaFacultativaExigeUmComungantePresbiteroOuDiaconoSemExigirBatismoNemPadrinhos() {
        TeorAssento valido = new TeorAssento(
                new ReferenciaLivro("1", "2", "3"), "Matriz", CELEBRACAO, "Igreja",
                List.of(
                        p(PapelParticipante.COMUNGANTE, "Maria", null, null),
                        p(PapelParticipante.MINISTRO_CELEBRANTE, "Pe. João", "PRESBITERO", null)),
                Map.of(), false);
        assertThat(new PrimeiraEucaristiaRequisitosPolicy().pendencias(valido)).isEmpty();

        TeorAssento invalido = new TeorAssento(
                new ReferenciaLivro("1", "2", "3"), "Matriz", CELEBRACAO, "Igreja",
                List.of(
                        p(PapelParticipante.COMUNGANTE, "Maria", null, null),
                        p(PapelParticipante.COMUNGANTE, "Pedro", null, null),
                        p(PapelParticipante.MINISTRO_CELEBRANTE, "Leigo", "LEIGO_DELEGADO", null)),
                Map.of(), false);
        assertThat(new PrimeiraEucaristiaRequisitosPolicy().pendencias(invalido))
                .anyMatch(m -> m.contains("exatamente um comungante"))
                .anyMatch(m -> m.contains("Cân. 910"));
    }

    @Test
    void matrimonioAceitaLeigoDelegadoEVinculoAFiel() {
        Participante leigo = p(PapelParticipante.MINISTRO_ASSISTENTE, "José Leigo", "LEIGO_DELEGADO", null);
        TeorAssento teor = new TeorAssento(
                new ReferenciaLivro("1", "2", "3"), "Matriz", CELEBRACAO, "Igreja",
                List.of(
                        p(PapelParticipante.CONJUGE, "A", null, null),
                        p(PapelParticipante.CONJUGE, "B", null, null),
                        p(PapelParticipante.TESTEMUNHA, "T1", null, null),
                        p(PapelParticipante.TESTEMUNHA, "T2", null, null),
                        leigo),
                Map.of("numeroProcessoHabilitacao", "PROC-2026"),
                false);

        assertThat(new MatrimonioRequisitosPolicy().pendencias(teor)).isEmpty();
        assertThat(leigo.requerClerigo()).isFalse();
        assertThat(leigo.comFiel(UUID.randomUUID(), false).fielId()).isNotNull();
    }

    @Test
    void reservadoSoMatrimonioEBloqueiaNotificacaoENovasAverbacoesExistem() {
        TeorAssento vazio = new TeorAssento(new ReferenciaLivro("1", "1", "1"), "Cúria", CELEBRACAO, "Capela",
                List.of(), Map.of("numeroProcessoHabilitacao", "S-1"), false);
        assertThatThrownBy(() -> AssentoSacramental.lavrar(
                AssentoSacramentalId.gerar(), TipoSacramento.BATISMO, Visibilidade.RESERVADO,
                vazio, "bispo", Instant.now()))
                .isInstanceOf(IllegalArgumentException.class);

        AssentoSacramental secreto = AssentoSacramental.lavrar(
                AssentoSacramentalId.gerar(), TipoSacramento.MATRIMONIO, Visibilidade.RESERVADO,
                new TeorAssento(new ReferenciaLivro("S1", "1", "1"), "Cúria", CELEBRACAO, "Capela",
                        List.of(
                                p(PapelParticipante.CONJUGE, "A", null, null),
                                p(PapelParticipante.CONJUGE, "B", null, null),
                                p(PapelParticipante.TESTEMUNHA, "T1", null, null),
                                p(PapelParticipante.TESTEMUNHA, "T2", null, null),
                                p(PapelParticipante.MINISTRO_ASSISTENTE, "Dom X", "BISPO", null)),
                        Map.of("numeroProcessoHabilitacao", "S-1"), false),
                "bispo", Instant.now());
        secreto.homologar(new MatrimonioRequisitosPolicy(), "bispo", Instant.now());
        assertThatThrownBy(() -> secreto.registrarNotificacao(new NotificacaoCanonica(
                UUID.randomUUID(), "Paróquia X", LocalDate.now(), null, "bispo")))
                .isInstanceOf(AssentoImutavelException.class);

        assertThat(TipoEventoAverbacao.values())
                .contains(TipoEventoAverbacao.ADOCAO, TipoEventoAverbacao.MUDANCA_RITO,
                        TipoEventoAverbacao.DISSOLUCAO_MATRIMONIO);
    }
}
