package br.com.nsfatima.gestao.iam.domain.repository;

import java.util.Optional;
import java.util.UUID;

/** Porta pura para resolver o identificador do clérigo vinculado a um usuário autenticado. */
public interface ConsultaClerigoDoUsuarioPort {

    Optional<UUID> buscarClerigoIdPorUsuarioId(UUID usuarioId);
}
