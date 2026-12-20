package br.com.nsfatima.gestao.reserva.infrastructure.security;

import br.com.nsfatima.gestao.iam.infrastructure.security.LeitorVinculoExterno;
import br.com.nsfatima.gestao.iam.infrastructure.security.UsuarioDetails;
import br.com.nsfatima.gestao.reserva.domain.service.ReservaAuthorizationService.UsuarioActor;
import br.com.nsfatima.gestao.support.domain.security.AutoridadeNormalizer;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Resolve o ator da requisição a partir do contexto de segurança. Fail-closed: sem usuário autenticado
 * (UsuarioDetails) o acesso é negado, nunca se assume um ator privilegiado.
 */
@Component
public class ReservaSecurityAdapter {

    public UsuarioActor obterAtorAutenticado() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || !(auth.getPrincipal() instanceof UsuarioDetails userDetails)) {
            throw new AccessDeniedException("Operação de reserva exige um usuário autenticado.");
        }

        List<String> roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .map(AutoridadeNormalizer::semPrefixoRole)
                .toList();

        List<UUID> coords = new ArrayList<>();
        List<UUID> membros = new ArrayList<>();
        extrairEscoposDeVinculos(userDetails.getVinculos(), coords, membros);

        return new UsuarioActor(
                userDetails.getUsuarioId(),
                userDetails.getUsername(),
                roles,
                coords,
                membros
        );
    }

    private void extrairEscoposDeVinculos(
            List<LeitorVinculoExterno.Vinculo> vinculos, List<UUID> coords, List<UUID> membros) {
        if (vinculos == null) {
            return;
        }
        for (LeitorVinculoExterno.Vinculo vinculo : vinculos) {
            if (vinculo.organizationId() == null) {
                continue;
            }
            membros.add(vinculo.organizationId());
            if ("COORDENADOR".equalsIgnoreCase(vinculo.role())) {
                coords.add(vinculo.organizationId());
            }
        }
    }
}
