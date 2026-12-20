package br.com.nsfatima.gestao.iam.application.port.out;

import java.util.UUID;

/** Projeção mínima de credencial usada na verificação de senha e solicitação de redefinição. */
public record CredencialUsuario(UUID id, String passwordHash, boolean enabled) {
}
