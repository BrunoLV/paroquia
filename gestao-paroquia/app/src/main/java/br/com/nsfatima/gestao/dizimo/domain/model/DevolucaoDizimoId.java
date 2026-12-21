package br.com.nsfatima.gestao.dizimo.domain.model;

import java.util.Objects;
import java.util.UUID;

/** Identificador fortemente tipado da raiz de agregado {@link DevolucaoDizimo}. */
public record DevolucaoDizimoId(UUID value) {

    public DevolucaoDizimoId {
        Objects.requireNonNull(value, "Identificador da devolução é obrigatório.");
    }

    public static DevolucaoDizimoId novo() {
        return new DevolucaoDizimoId(UUID.randomUUID());
    }
}
