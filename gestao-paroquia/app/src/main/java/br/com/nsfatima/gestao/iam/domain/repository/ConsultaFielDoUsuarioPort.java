package br.com.nsfatima.gestao.iam.domain.repository;

import java.util.Optional;
import java.util.UUID;

/** Porta pura de consulta do identificador de fiel vinculado a uma conta de usuário. */
public interface ConsultaFielDoUsuarioPort {

    Optional<UUID> buscarFielIdPorUsuarioId(UUID usuarioId);
}
