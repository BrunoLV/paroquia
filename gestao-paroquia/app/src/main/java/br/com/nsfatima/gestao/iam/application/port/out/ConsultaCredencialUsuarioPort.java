package br.com.nsfatima.gestao.iam.application.port.out;

import java.util.Optional;
import java.util.UUID;

/** Porta de leitura de credenciais de usuário sem expor entidades ou repositórios JPA à camada API. */
public interface ConsultaCredencialUsuarioPort {

    Optional<CredencialUsuario> buscarPorId(UUID usuarioId);

    Optional<CredencialUsuario> buscarPorUsernameIgnoreCase(String username);
}
