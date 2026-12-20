package br.com.nsfatima.gestao.fiel.domain.repository;

import java.util.Optional;
import java.util.UUID;

/** Porta pura de leitura do nome de um fiel para consumo entre contextos sem expor JPA. */
public interface ConsultaNomeFielPort {

    Optional<String> buscarNomePorId(UUID fielId);
}
