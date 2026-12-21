package br.com.nsfatima.gestao.dizimo.domain.model;

import java.util.Objects;
import java.util.UUID;

/** Identificador fortemente tipado da raiz de agregado {@link SorteioDizimo}. */
public record SorteioDizimoId(UUID value) {

    public SorteioDizimoId {
        Objects.requireNonNull(value, "Identificador do sorteio é obrigatório.");
    }

    public static SorteioDizimoId novo() {
        return new SorteioDizimoId(UUID.randomUUID());
    }
}
