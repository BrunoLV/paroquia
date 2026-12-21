package br.com.nsfatima.gestao.catequese.infrastructure.persistence.support;

import br.com.nsfatima.gestao.catequese.domain.model.DiarioBordoCatequese.ConteudoTrabalhado;
import java.util.List;
import java.util.UUID;
import tools.jackson.core.JacksonException;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;

/** Conversor JSON enxuto para listas estruturadas persistidas em colunas {@code TEXT}. */
public final class CatequeseJsonHelper {

    private static final ObjectMapper MAPPER = JsonMapper.builder().findAndAddModules().build();
    private static final TypeReference<List<UUID>> LISTA_UUID_TYPE = new TypeReference<>() {
    };
    private static final TypeReference<List<ConteudoTrabalhado>> LISTA_CONTEUDO_TYPE = new TypeReference<>() {
    };

    private CatequeseJsonHelper() {
    }

    public static String paraJsonUuids(List<UUID> ids) {
        if (ids == null || ids.isEmpty()) {
            return null;
        }
        try {
            return MAPPER.writeValueAsString(ids);
        } catch (JacksonException ex) {
            throw new IllegalArgumentException("Falha ao serializar lista de IDs em JSON.", ex);
        }
    }

    public static List<UUID> deJsonUuids(String json) {
        if (json == null || json.isBlank()) {
            return List.of();
        }
        try {
            return MAPPER.readValue(json, LISTA_UUID_TYPE);
        } catch (JacksonException ex) {
            throw new IllegalArgumentException("Falha ao ler lista de IDs em JSON.", ex);
        }
    }

    public static String paraJsonConteudos(List<ConteudoTrabalhado> conteudos) {
        if (conteudos == null || conteudos.isEmpty()) {
            return null;
        }
        try {
            return MAPPER.writeValueAsString(conteudos);
        } catch (JacksonException ex) {
            throw new IllegalArgumentException("Falha ao serializar conteúdos trabalhados em JSON.", ex);
        }
    }

    public static List<ConteudoTrabalhado> deJsonConteudos(String json) {
        if (json == null || json.isBlank()) {
            return List.of();
        }
        try {
            return MAPPER.readValue(json, LISTA_CONTEUDO_TYPE);
        } catch (JacksonException ex) {
            throw new IllegalArgumentException("Falha ao ler conteúdos trabalhados em JSON.", ex);
        }
    }
}
