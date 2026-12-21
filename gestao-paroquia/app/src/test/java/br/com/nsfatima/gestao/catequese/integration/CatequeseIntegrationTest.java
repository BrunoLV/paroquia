package br.com.nsfatima.gestao.catequese.integration;

import br.com.nsfatima.gestao.catequese.application.adapter.PortabilidadeCatequeseAdapter;
import br.com.nsfatima.gestao.catequese.application.listener.AnonimizarCatequeseAoAnonimizarFielListener;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.repository.FielJpaRepository;
import br.com.nsfatima.gestao.fiel.support.FielTestFixtures;
import br.com.nsfatima.gestao.iam.infrastructure.persistence.entity.UsuarioEntity;
import br.com.nsfatima.gestao.iam.infrastructure.persistence.repository.UsuarioJpaRepository;
import br.com.nsfatima.gestao.iam.infrastructure.security.UsuarioDetails;
import br.com.nsfatima.gestao.support.domain.event.FielAnonimizadoEvent;
import java.time.LocalDate;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Testes de integração ponta a ponta do módulo Catequese contra PostgreSQL real (Flyway V046).
 */
@SpringBootTest
@AutoConfigureMockMvc
@DisplayName("Catequese: fluxo completo, LGPD, CIC 1983, calendário e sacramentos")
class CatequeseIntegrationTest {

    private static final String BASE = "/api/v1/catequese";

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private JdbcTemplate jdbc;
    @Autowired private FielJpaRepository fielRepository;
    @Autowired private UsuarioJpaRepository usuarioRepository;
    @Autowired private PortabilidadeCatequeseAdapter portabilidadeAdapter;
    @Autowired private AnonimizarCatequeseAoAnonimizarFielListener anonimizarListener;

    private UUID criarUnidade(String nome) {
        UUID id = UUID.randomUUID();
        jdbc.update(
                "INSERT INTO calendario.unidade_territorial (id, nome, tipo, ativo, version) "
                        + "VALUES (?, ?, 'COMUNIDADE', TRUE, 0)",
                id, nome);
        return id;
    }

    private UUID criarPastoralCatequese(UUID unidadeId) {
        UUID id = UUID.randomUUID();
        jdbc.update(
                "INSERT INTO calendario.organizacao (id, nome, tipo, ativo, parent_id, version) "
                        + "VALUES (?, 'Pastoral da Catequese Teste', 'PASTORAL', TRUE, ?, 0)",
                id, unidadeId);
        return id;
    }

    private UUID criarLocal(UUID unidadeId) {
        UUID id = UUID.randomUUID();
        String nome = "Sala Catequese IT " + id.toString().substring(0, 6);
        jdbc.update(
                "INSERT INTO calendario.locais (id, nome, tipo, capacidade, ativo, organizacao_id, "
                        + "criado_em_utc, atualizado_em_utc, criado_por, atualizado_por) "
                        + "VALUES (?, ?, 'SALA', 30, TRUE, ?, "
                        + "CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'teste', 'teste')",
                id, nome, unidadeId);
        return id;
    }

    private UsuarioDetails criarUsuario(String role, UUID fielId, UUID unidadeId) {
        UsuarioEntity u = new UsuarioEntity();
        u.setId(UUID.randomUUID());
        u.setUsername("cat_" + UUID.randomUUID().toString().substring(0, 8));
        u.setPasswordHash("{noop}senha");
        u.setEnabled(true);
        u.setRoles(role);
        u.setIgrejaId(unidadeId);
        u.setFielId(fielId);
        usuarioRepository.save(u);
        return new UsuarioDetails(u.getId(), u.getUsername(), u.getPasswordHash(), true, role, List.of());
    }

    private UUID criarFielComNascimento(LocalDate dataNasc) {
        UUID fielId = FielTestFixtures.criarFiel(fielRepository);
        jdbc.update("UPDATE calendario.fieis SET data_nascimento = ? WHERE id = ?", dataNasc, fielId);
        return fielId;
    }

    @Test
    @DisplayName("Bloqueia ADMIN com 403 e executa jornada completa até rascunho de Batismo em Sacramentos")
    void fluxoCompletoCatequese() throws Exception {
        UUID unidadeId = criarUnidade("Matriz Catequese IT " + UUID.randomUUID().toString().substring(0, 6));
        UUID orgId = criarPastoralCatequese(unidadeId);
        UUID localId = criarLocal(unidadeId);
        UUID parocoFiel = criarFielComNascimento(LocalDate.of(1980, 1, 1));
        UUID adminFiel = criarFielComNascimento(LocalDate.of(1985, 1, 1));
        UsuarioDetails paroco = criarUsuario("ROLE_GLOBAL_PAROCO", parocoFiel, unidadeId);
        UsuarioDetails admin = criarUsuario("ROLE_GLOBAL_ADMIN", adminFiel, unidadeId);

        // 1. ADMIN bloqueado (403)
        mockMvc.perform(get(BASE + "/acesso").with(user(admin)))
                .andExpect(status().isForbidden());

        // 2. Plano criado e homologado pelo Pároco
        MvcResult planoRes = mockMvc.perform(post(BASE + "/planos")
                        .with(user(paroco))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "anoReferencia": 2026,
                                  "unidadeTerritorialId": "%s",
                                  "titulo": "Plano Catequese IT 2026",
                                  "idadeMinimaInfantil": 7,
                                  "idadeMinimaCrisma": 14,
                                  "idadeMinimaAdultos": 18
                                }
                                """.formatted(unidadeId)))
                .andExpect(status().isCreated())
                .andReturn();
        String planoId = objectMapper.readTree(planoRes.getResponse().getContentAsString()).get("id").asString();

        mockMvc.perform(post(BASE + "/planos/" + planoId + "/homologar").with(user(paroco)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("VIGENTE"));

        // 3. Itinerário com material impresso (Confirmados na Fé — Editora Paulus)
        String codItin = "ITIN-" + UUID.randomUUID().toString().substring(0, 6);
        MvcResult itinRes = mockMvc.perform(post(BASE + "/itinerarios")
                        .with(user(paroco))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "codigo": "%s",
                                  "nome": "Crisma Própria",
                                  "modalidade": "CRISMA_JOVENS",
                                  "modeloItinerario": "PLANEJAMENTO_PROPRIO",
                                  "ativo": true,
                                  "etapas": [{
                                    "ordem": 1,
                                    "nome": "Etapa 1",
                                    "conteudos": [{"ordem": 1, "tema": "O Espírito Santo"}]
                                  }],
                                  "materiais": [{
                                    "titulo": "Confirmados na Fé",
                                    "editora": "Editora Paulus",
                                    "tipoMaterial": "LIVRO_CATEQUIZANDO"
                                  }]
                                }
                                """.formatted(codItin)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.materiais[0].titulo").value("Confirmados na Fé"))
                .andReturn();
        JsonNode itinNode = objectMapper.readTree(itinRes.getResponse().getContentAsString());
        String conteudoId = itinNode.get("etapas").get(0).get("conteudos").get(0).get("id").asString();

        // 4. Turma sem itinerário vinculado (EM_ANDAMENTO) exibe marcador explícito
        String codTurma = "TUR-" + UUID.randomUUID().toString().substring(0, 6);
        MvcResult turmaRes = mockMvc.perform(post(BASE + "/turmas")
                        .with(user(paroco))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "planoCatequeseId": "%s",
                                  "unidadeTerritorialId": "%s",
                                  "organizacaoId": "%s",
                                  "localId": "%s",
                                  "codigo": "%s",
                                  "nome": "Turma Infantil Teste",
                                  "modalidade": "INFANTIL_EUCARISTIA",
                                  "modeloItinerario": "PLANEJAMENTO_PROPRIO",
                                  "dataInicio": "2026-03-01",
                                  "capacidadeVagas": 20,
                                  "status": "EM_ANDAMENTO"
                                }
                                """.formatted(planoId, unidadeId, orgId, localId, codTurma)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.semItinerarioVinculado").value(true))
                .andReturn();
        String turmaId = objectMapper.readTree(turmaRes.getResponse().getContentAsString()).get("id").asString();

        // 5. Ministro catequista sem termo vigente é bloqueado em turma infantil
        UUID fielMin = criarFielComNascimento(LocalDate.of(1990, 5, 10));
        mockMvc.perform(post(BASE + "/ministros")
                        .with(user(paroco))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fielId": "%s",
                                  "dataInstituicao": "2025-01-10",
                                  "dioceseInstituicao": "Diocese Teste",
                                  "ativo": true
                                }
                                """.formatted(fielMin)))
                .andExpect(status().isCreated());

        mockMvc.perform(post(BASE + "/turmas/" + turmaId + "/catequistas")
                        .with(user(paroco))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "fielId": "%s", "papelNaTurma": "CATEQUISTA" }
                                """.formatted(fielMin)))
                .andExpect(status().isUnprocessableContent());

        // 6. Agenda vinculada cria evento no Calendário oficial
        mockMvc.perform(post(BASE + "/turmas/" + turmaId + "/agenda")
                        .with(user(paroco))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "tipoEventoTurma": "ENCONTRO_REGULAR",
                                  "titulo": "Encontro Catequese IT",
                                  "dataHoraInicioUtc": "2026-07-04T12:00:00Z",
                                  "dataHoraFimUtc": "2026-07-04T13:30:00Z",
                                  "localId": "%s",
                                  "ativoIds": [],
                                  "repeticoesSemanais": 1
                                }
                                """.formatted(localId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$[0].eventoCalendarioId").isNotEmpty());

        // 7. Inscrição de menor em turma EM_ANDAMENTO vai para discernimento de admissão tardia
        UUID fielMenor = criarFielComNascimento(LocalDate.of(2016, 4, 10));
        MvcResult insRes = mockMvc.perform(post(BASE + "/inscricoes")
                        .with(user(paroco))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "turmaId": "%s",
                                  "catequizandoFielId": "%s",
                                  "modalidade": "INFANTIL_EUCARISTIA",
                                  "unidadeTerritorialId": "%s",
                                  "dataInscricao": "2026-04-15",
                                  "jaBatizado": false,
                                  "jaFezPrimeiraEucaristia": false,
                                  "jaCrismado": false,
                                  "condicaoCatecumenal": "CATECUMENO",
                                  "responsavelNome": "Responsável Legal IT",
                                  "responsavelCpf": "52998224725",
                                  "parentescoResponsavel": "MAE",
                                  "consentimentoLgpdAceito": true,
                                  "motivoAdmissaoTardia": "Chegou à paróquia em abril"
                                }
                                """.formatted(turmaId, fielMenor, unidadeId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.admissaoTardia").value(true))
                .andExpect(jsonPath("$.status").value("EM_DISCERNIMENTO_ADMISSAO_TARDIA"))
                .andReturn();
        String inscricaoId = objectMapper.readTree(insRes.getResponse().getContentAsString()).get("id").asString();

        // 7b. Fiel que já fez a 1ª Eucaristia (declarado) não pode se inscrever na catequese de 1ª Eucaristia
        mockMvc.perform(post(BASE + "/inscricoes")
                        .with(user(paroco))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "catequizandoFielId": "%s",
                                  "modalidade": "INFANTIL_EUCARISTIA",
                                  "unidadeTerritorialId": "%s",
                                  "dataInscricao": "2026-04-15",
                                  "jaBatizado": true,
                                  "jaFezPrimeiraEucaristia": true,
                                  "jaCrismado": false,
                                  "condicaoCatecumenal": "BATIZADO_EM_INICIACAO",
                                  "responsavelNome": "Responsável Legal IT",
                                  "responsavelCpf": "52998224725",
                                  "parentescoResponsavel": "MAE",
                                  "consentimentoLgpdAceito": true
                                }
                                """.formatted(criarFielComNascimento(LocalDate.of(2016, 4, 10)), unidadeId)))
                .andExpect(status().is4xxClientError());

        // 7c. Sacramento declarado e não comprovado gera pendência no fiel e na inscrição; 1ª Eucaristia só confirma manualmente
        UUID fielAdulto = criarFielComNascimento(LocalDate.of(1990, 1, 1));
        mockMvc.perform(post(BASE + "/inscricoes")
                        .with(user(paroco))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "catequizandoFielId": "%s",
                                  "modalidade": "PERSEVERANCA",
                                  "unidadeTerritorialId": "%s",
                                  "dataInscricao": "2026-04-15",
                                  "jaBatizado": true,
                                  "jaFezPrimeiraEucaristia": true,
                                  "jaCrismado": false,
                                  "condicaoCatecumenal": "BATIZADO_EM_INICIACAO",
                                  "consentimentoLgpdAceito": true
                                }
                                """.formatted(fielAdulto, unidadeId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.pendenciasSacramentais[0]").value("BATISMO"))
                .andExpect(jsonPath("$.pendenciasSacramentais[1]").value("PRIMEIRA_EUCARISTIA"));
        UsuarioDetails secretariaFiel = criarUsuario("ROLE_SECRETARIA_PAROQUIAL", fielAdulto, unidadeId);
        mockMvc.perform(get("/api/v1/fieis/pendencias-sacramentais").with(user(secretariaFiel)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$['%s'].length()".formatted(fielAdulto)).value(2));
        mockMvc.perform(post("/api/v1/fieis/" + fielAdulto + "/pendencias-sacramentais/primeira-eucaristia/confirmacao")
                        .with(user(secretariaFiel)))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/v1/fieis/pendencias-sacramentais").with(user(secretariaFiel)))
                .andExpect(jsonPath("$['%s'].length()".formatted(fielAdulto)).value(1))
                .andExpect(jsonPath("$['%s'][0]".formatted(fielAdulto)).value("BATISMO"));

        mockMvc.perform(post(BASE + "/inscricoes/" + inscricaoId + "/discernimento-admissao-tardia")
                        .with(user(paroco))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "acolher": true, "parecerDiscernimento": "Família acompanhada e acolhida." }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EM_CAMINHADA"));

        // 8. Diário de bordo registra cobertura flexível e chamada
        mockMvc.perform(post(BASE + "/turmas/" + turmaId + "/diario-bordo")
                        .with(user(paroco))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "dataAtividade": "2026-07-04",
                                  "tituloAtividade": "Acolhida e Partilha",
                                  "resumoAtividades": "Dinâmica de acolhida com as famílias.",
                                  "conteudosTrabalhados": [
                                    { "encontroConteudoId": "%s", "statusCobertura": "ADAPTADO" }
                                  ],
                                  "presencas": [
                                    { "inscricaoId": "%s", "statusPresenca": "PRESENTE" }
                                  ]
                                }
                                """.formatted(conteudoId, inscricaoId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.presencas[0].statusPresenca").value("PRESENTE"));

        // 9. Celebração de Batismo gera rascunho DRAFT em Sacramentos
        MvcResult celRes = mockMvc.perform(post(BASE + "/celebracoes")
                        .with(user(paroco))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "turmaId": "%s",
                                  "tipoCelebracao": "BATISMO",
                                  "titulo": "Batismo Catecumenal IT",
                                  "dataHoraInicioUtc": "2026-08-15T13:00:00Z",
                                  "dataHoraFimUtc": "2026-08-15T14:30:00Z",
                                  "unidadeTerritorialId": "%s",
                                  "localId": "%s",
                                  "ativoIds": [],
                                  "participantes": [{
                                    "inscricaoId": "%s",
                                    "padrinhoNome": "Padrinho Exemplo",
                                    "padrinhoConfirmado": true,
                                    "presenteNaCelebracao": true
                                  }]
                                }
                                """.formatted(turmaId, unidadeId, localId, inscricaoId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.permiteGerarRascunhoAssento").value(true))
                .andReturn();
        String celId = objectMapper.readTree(celRes.getResponse().getContentAsString()).get("id").asString();

        mockMvc.perform(post(BASE + "/celebracoes/" + celId + "/gerar-rascunhos-sacramentos").with(user(paroco)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rascunhosGerados").value(1));

        // 9.1 Relatórios sintético (agregado) e gerencial (restrito)
        mockMvc.perform(get(BASE + "/relatorios/sintetico")
                        .with(user(paroco))
                        .param("ano", "2026")
                        .param("unidadeTerritorialId", unidadeId.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTurmas").value(1))
                .andExpect(jsonPath("$.turmasSemItinerario").value(1))
                // inscrição da turma (7) + inscrição em fila de espera da pendência sacramental (7c)
                .andExpect(jsonPath("$.totalInscritosAtivos").value(2))
                .andExpect(jsonPath("$.totalCelebracoes").value(1));

        mockMvc.perform(get(BASE + "/relatorios/gerencial")
                        .with(user(paroco))
                        .param("ano", "2026")
                        .param("unidadeTerritorialId", unidadeId.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTurmasSemItinerario").value(1))
                .andExpect(jsonPath("$.turmas[0].registrosDiario").value(1))
                .andExpect(jsonPath("$.celebracoesSacramentais[0].rascunhosGerados").value(1));

        mockMvc.perform(get(BASE + "/relatorios/gerencial").with(user(admin)))
                .andExpect(status().isForbidden());

        // 10. Portabilidade e anonimização reativa LGPD
        assertThat(portabilidadeAdapter.chave()).isEqualTo("catequese");
        assertThat(portabilidadeAdapter.exportarParaFiel(fielMenor)).isNotNull();

        anonimizarListener.onFielAnonimizado(new FielAnonimizadoEvent(fielMenor));
        assertThat(jdbc.queryForObject(
                "SELECT status FROM calendario.inscricoes_catequese WHERE id = ?",
                String.class, UUID.fromString(inscricaoId))).isEqualTo("DESLIGADA");
    }
}
