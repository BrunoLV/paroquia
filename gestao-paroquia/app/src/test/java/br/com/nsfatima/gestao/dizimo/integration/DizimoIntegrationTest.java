package br.com.nsfatima.gestao.dizimo.integration;

import br.com.nsfatima.gestao.dizimo.application.listener.AnonimizarDizimistaAoAnonimizarFielListener;
import br.com.nsfatima.gestao.fiel.support.FielTestFixtures;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.repository.FielJpaRepository;
import br.com.nsfatima.gestao.iam.infrastructure.persistence.entity.UsuarioEntity;
import br.com.nsfatima.gestao.iam.infrastructure.persistence.repository.UsuarioJpaRepository;
import br.com.nsfatima.gestao.iam.infrastructure.security.UsuarioDetails;
import br.com.nsfatima.gestao.support.domain.event.FielAnonimizadoEvent;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Testes de integração ponta a ponta do módulo Dízimo contra PostgreSQL real (Flyway V044):
 * cadastro com consentimento LGPD, devoluções imutáveis, estorno por alçada, bloqueio ADMIN,
 * escopo comunitário da Pastoral do Dízimo, leitura gerencial CAEP, aniversariantes double opt-in,
 * sorteio SecureRandom, Meu Dízimo, portabilidade e anonimização reativa.
 */
@SpringBootTest
@AutoConfigureMockMvc
@DisplayName("Dízimo: fluxo completo, LGPD, CNBB Doc. 106 e alçadas canônicas")
class DizimoIntegrationTest {

    private static final String BASE = "/api/v1/dizimo";

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private JdbcTemplate jdbc;
    @Autowired private FielJpaRepository fielRepository;
    @Autowired private UsuarioJpaRepository usuarioRepository;
    @Autowired private AnonimizarDizimistaAoAnonimizarFielListener anonimizarListener;

    private UUID criarUnidade(String nome) {
        UUID id = UUID.randomUUID();
        jdbc.update(
                "INSERT INTO calendario.unidade_territorial (id, nome, tipo, ativo, version) "
                        + "VALUES (?, ?, 'COMUNIDADE', TRUE, 0)",
                id, nome);
        return id;
    }

    private UUID criarPastoralDizimo(UUID unidadeId) {
        UUID id = UUID.randomUUID();
        jdbc.update(
                "INSERT INTO calendario.organizacao (id, nome, tipo, ativo, parent_id, version) "
                        + "VALUES (?, 'Pastoral do Dízimo Teste', 'PASTORAL', TRUE, ?, 0)",
                id, unidadeId);
        return id;
    }

    private void vincularMembroPastoral(UUID fielId, UUID orgId, UUID unidadeId, String papel) {
        jdbc.update(
                "INSERT INTO calendario.membro_grupo (id, fiel_id, organizacao_id, tipo_organizacao, papel, "
                        + "igreja_vinculo_id, ativo, criado_em_utc, atualizado_em_utc) "
                        + "VALUES (?, ?, ?, 'PASTORAL', ?, ?, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)",
                UUID.randomUUID(), fielId, orgId, papel, unidadeId);
    }

    private UsuarioDetails criarUsuarioComFiel(String role, UUID fielId, UUID unidadeId) {
        UsuarioEntity u = new UsuarioEntity();
        u.setId(UUID.randomUUID());
        u.setUsername("dz_" + UUID.randomUUID().toString().substring(0, 8));
        u.setPasswordHash("{noop}senha");
        u.setEnabled(true);
        u.setRoles(role);
        u.setIgrejaId(unidadeId);
        u.setFielId(fielId);
        usuarioRepository.save(u);
        return new UsuarioDetails(
                u.getId(),
                u.getUsername(),
                u.getPasswordHash(),
                true,
                role,
                List.of());
    }

    private UUID criarFielComAniversario(LocalDate nascimento, boolean permitirDivulgacao) {
        UUID fielId = FielTestFixtures.criarFiel(fielRepository);
        jdbc.update(
                "UPDATE calendario.fieis SET data_nascimento = ?, permitir_divulgacao_aniversario = ? WHERE id = ?",
                nascimento, permitirDivulgacao, fielId);
        return fielId;
    }

    private String jsonCadastrarDizimista(
            UUID fielId, UUID unidadeId, boolean consentimento, boolean aniv, boolean sorteio, String nomeIntencao) {
        String intencaoJson = nomeIntencao == null ? "null" : "\"" + nomeIntencao + "\"";
        return """
                {
                  "fielId": "%s",
                  "unidadeTerritorialId": "%s",
                  "nomeParaIntencao": %s,
                  "diaPreferencial": 10,
                  "valorCompromisso": 150.00,
                  "meioPreferencial": "PIX",
                  "consentimentoAceito": %s,
                  "autorizarIntencaoAniversario": %s,
                  "autorizarParticipacaoSorteio": %s
                }
                """.formatted(fielId, unidadeId, intencaoJson, consentimento, aniv, sorteio);
    }

    private JsonNode cadastrarComoParoco(
            UUID fielId, UUID unidadeId, boolean aniv, boolean sorteio, String nomeIntencao) throws Exception {
        MvcResult r = mockMvc.perform(post(BASE + "/dizimistas")
                        .with(user("paroco_dz").roles("PAROCO"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonCadastrarDizimista(fielId, unidadeId, true, aniv, sorteio, nomeIntencao)))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(r.getResponse().getContentAsString());
    }

    private JsonNode registrarDevolucao(UUID dizimistaId, YearMonth comp, String valor) throws Exception {
        String body = """
                {
                  "dizimistaId": "%s",
                  "competencia": "%s",
                  "tipoDevolucao": "MENSAL",
                  "valor": %s,
                  "meioPagamento": "PIX"
                }
                """.formatted(dizimistaId, comp, valor);
        MvcResult r = mockMvc.perform(post(BASE + "/devolucoes")
                        .with(user("paroco_dz").roles("PAROCO"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(r.getResponse().getContentAsString());
    }

    @Test
    @DisplayName("ADMIN técnico é bloqueado (403) em todas as consultas nominais e gerenciais")
    void adminBloqueado() throws Exception {
        mockMvc.perform(get(BASE + "/dizimistas").with(user("admin_dz").roles("ADMIN")))
                .andExpect(status().isForbidden());
        mockMvc.perform(get(BASE + "/relatorios/gerencial")
                        .param("competencia", YearMonth.now().toString())
                        .with(user("admin_dz").roles("ADMIN")))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Fluxo completo: consentimento, cadastro, atualização, status, devolução e estorno por alçada")
    void fluxoCompletoCadastroDevolucaoEstorno() throws Exception {
        UUID unidade = criarUnidade("Comunidade Dz Fluxo");
        UUID fiel = FielTestFixtures.criarFiel(fielRepository);
        YearMonth atual = YearMonth.now();
        YearMonth anterior = atual.minusMonths(1);

        mockMvc.perform(post(BASE + "/dizimistas")
                        .with(user("paroco_dz").roles("PAROCO"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonCadastrarDizimista(fiel, unidade, false, true, true, "Casal Teste")))
                .andExpect(status().isUnprocessableContent());

        JsonNode dz = cadastrarComoParoco(fiel, unidade, true, true, "Casal Teste");
        UUID dzId = UUID.fromString(dz.get("id").asString());
        assertThat(dz.get("codigoDizimista").asString()).startsWith("DZ-");

        String updateBody = """
                {
                  "unidadeTerritorialId": "%s",
                  "nomeParaIntencao": "Família Atualizada",
                  "diaPreferencial": 15,
                  "valorCompromisso": 200.00,
                  "meioPreferencial": "TRANSFERENCIA",
                  "autorizarIntencaoAniversario": true,
                  "autorizarParticipacaoSorteio": true
                }
                """.formatted(unidade);
        mockMvc.perform(put(BASE + "/dizimistas/" + dzId)
                        .with(user("paroco_dz").roles("PAROCO"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nomeParaIntencao").value("Família Atualizada"));

        mockMvc.perform(patch(BASE + "/dizimistas/" + dzId + "/status")
                        .with(user("paroco_dz").roles("PAROCO"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"PAUSADO\",\"motivo\":\"Viagem\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PAUSADO"));

        mockMvc.perform(patch(BASE + "/dizimistas/" + dzId + "/status")
                        .with(user("paroco_dz").roles("PAROCO"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"ATIVO\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ATIVO"));

        JsonNode devAnterior = registrarDevolucao(dzId, anterior, "120.00");
        JsonNode devAtual = registrarDevolucao(dzId, atual, "200.00");

        mockMvc.perform(post(BASE + "/devolucoes/" + devAnterior.get("id").asString() + "/estornar")
                        .with(user("sec_dz").roles("SECRETARIA_PAROQUIAL"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"motivo\":\"Tentativa fora do mês\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(post(BASE + "/devolucoes/" + devAtual.get("id").asString() + "/estornar")
                        .with(user("sec_dz").roles("SECRETARIA_PAROQUIAL"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"motivo\":\"Lançamento em duplicidade\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ESTORNADA"));

        mockMvc.perform(post(BASE + "/devolucoes/" + devAnterior.get("id").asString() + "/estornar")
                        .with(user("paroco_dz").roles("PAROCO"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"motivo\":\"Correção contábil autorizada\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ESTORNADA"));
    }

    @Test
    @DisplayName("Pastoral do Dízimo acessa somente sua comunidade e não vê Relatório Gerencial; CAEP audita")
    void escopoPastoralECaep() throws Exception {
        UUID unidadeA = criarUnidade("Comunidade Dz A");
        UUID unidadeB = criarUnidade("Comunidade Dz B");
        UUID pastoralA = criarPastoralDizimo(unidadeA);
        UUID fielAgente = FielTestFixtures.criarFiel(fielRepository);
        vincularMembroPastoral(fielAgente, pastoralA, unidadeA, "membro-ativo");
        UsuarioDetails agente = criarUsuarioComFiel("VOLUNTARIO", fielAgente, unidadeA);

        UUID fielA = FielTestFixtures.criarFiel(fielRepository);
        UUID fielB = FielTestFixtures.criarFiel(fielRepository);
        cadastrarComoParoco(fielA, unidadeA, false, false, "Fiel A");
        cadastrarComoParoco(fielB, unidadeB, false, false, "Fiel B");

        MvcResult r = mockMvc.perform(get(BASE + "/dizimistas").with(user(agente)))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode lista = objectMapper.readTree(r.getResponse().getContentAsString());
        assertThat(lista).anySatisfy(n -> assertThat(n.get("nomeParaIntencao").asString()).isEqualTo("Fiel A"));
        assertThat(lista).noneSatisfy(n -> assertThat(n.get("nomeParaIntencao").asString()).isEqualTo("Fiel B"));

        mockMvc.perform(get(BASE + "/relatorios/gerencial")
                        .param("competencia", YearMonth.now().toString())
                        .with(user(agente)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get(BASE + "/relatorios/gerencial")
                        .param("competencia", YearMonth.now().toString())
                        .with(user("caep_dz").roles("MEMBRO_CONSELHO_ECONOMICO")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalAtivos").isNumber());

        mockMvc.perform(get(BASE + "/relatorios/sintetico")
                        .param("ano", String.valueOf(YearMonth.now().getYear()))
                        .with(user(agente)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalArrecadado").isNumber());
    }

    @Test
    @DisplayName("Aniversariantes (double opt-in) sem ano/valores e sorteio SecureRandom com entrega")
    void aniversariantesESorteio() throws Exception {
        UUID unidade = criarUnidade("Comunidade Dz Aniv");
        YearMonth atual = YearMonth.now();
        int mes = atual.getMonthValue();

        UUID fielOk = criarFielComAniversario(LocalDate.of(1985, mes, 12), true);
        UUID fielSemOptInFiel = criarFielComAniversario(LocalDate.of(1990, mes, 14), false);

        JsonNode dzOk = cadastrarComoParoco(fielOk, unidade, true, true, "Casal Feliz");
        cadastrarComoParoco(fielSemOptInFiel, unidade, true, false, "Sem Consentimento");
        UUID dzOkId = UUID.fromString(dzOk.get("id").asString());
        registrarDevolucao(dzOkId, atual, "100.00");

        MvcResult rAniv = mockMvc.perform(get(BASE + "/aniversariantes")
                        .param("mes", String.valueOf(mes))
                        .param("unidadeId", unidade.toString())
                        .with(user("paroco_dz").roles("PAROCO")))
                .andExpect(status().isOk())
                .andReturn();
        String bodyAniv = rAniv.getResponse().getContentAsString();
        assertThat(bodyAniv).contains("Casal Feliz").doesNotContain("Sem Consentimento").doesNotContain("1985");

        mockMvc.perform(get(BASE + "/sorteios/elegiveis")
                        .param("competencia", atual.toString())
                        .param("unidadeId", unidade.toString())
                        .with(user("paroco_dz").roles("PAROCO")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElegiveis").value(1));

        String sorteioBody = """
                {
                  "competencia": "%s",
                  "unidadeTerritorialId": "%s",
                  "descricaoPresente": "Bíblia de Estudo",
                  "criterioElegibilidade": "COM_DEVOLUCAO_NA_COMPETENCIA",
                  "excluirGanhadoresMeses": 12
                }
                """.formatted(atual, unidade);
        MvcResult rSort = mockMvc.perform(post(BASE + "/sorteios")
                        .with(user("paroco_dz").roles("PAROCO"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(sorteioBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.statusEntrega").value("PENDENTE_ENTREGA"))
                .andReturn();
        String sorteioId = objectMapper.readTree(rSort.getResponse().getContentAsString()).get("id").asString();

        mockMvc.perform(patch(BASE + "/sorteios/" + sorteioId + "/entrega")
                        .with(user("paroco_dz").roles("PAROCO"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"observacao\":\"Entregue após a Missa\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.statusEntrega").value("ENTREGUE"));
    }

    @Test
    @DisplayName("Meu Dízimo, portabilidade LGPD e anonimização reativa por evento")
    void meuDizimoPortabilidadeEAnonimizacao() throws Exception {
        UUID unidade = criarUnidade("Comunidade Dz Titular");
        UUID fiel = FielTestFixtures.criarFiel(fielRepository);
        UsuarioDetails titular = criarUsuarioComFiel("FIEL", fiel, unidade);

        JsonNode dz = cadastrarComoParoco(fiel, unidade, true, true, "Titular Dz");
        UUID dzId = UUID.fromString(dz.get("id").asString());
        registrarDevolucao(dzId, YearMonth.now(), "90.00");

        mockMvc.perform(get(BASE + "/meu-dizimo").with(user(titular)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cadastrado").value(true))
                .andExpect(jsonPath("$.devolucoes.length()").value(1));

        mockMvc.perform(get("/api/v1/meu-perfil/portabilidade").with(user(titular)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.dadosAdicionais.dizimo.codigoDizimista")
                        .value(dz.get("codigoDizimista").asString()));

        anonimizarListener.onFielAnonimizado(new FielAnonimizadoEvent(fiel));

        String statusPos = jdbc.queryForObject(
                "SELECT status FROM calendario.dizimistas WHERE id = ?", String.class, dzId);
        Integer qtdDevolucoes = jdbc.queryForObject(
                "SELECT COUNT(*) FROM calendario.devolucoes_dizimo WHERE dizimista_id = ?", Integer.class, dzId);
        assertThat(statusPos).isEqualTo("ENCERRADO");
        assertThat(qtdDevolucoes).isEqualTo(1);
    }
}
