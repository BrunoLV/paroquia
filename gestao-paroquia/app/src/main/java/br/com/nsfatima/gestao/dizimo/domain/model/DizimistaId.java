package br.com.nsfatima.gestao.dizimo.domain.model;

import java.util.Objects;
import java.util.UUID;

/** Identificador fortemente tipado da raiz de agregado {@link Dizimista}. */
public record DizimistaId(UUID value) {

    public DizimistaId {
        Objects.requireNonNull(value, "Identificador do dizimista é obrigatório.");
    }

    public static DizimistaId novo() {
        return new DizimistaId(UUID.randomUUID());
    }
}
