package br.com.nsfatima.gestao.calendario.infrastructure.security;

import br.com.nsfatima.gestao.calendario.domain.policy.CompatibilidadePapelOrganizacionalPolicy;
import br.com.nsfatima.gestao.iam.application.service.PapelGlobalAuthorizationService;
import br.com.nsfatima.gestao.iam.domain.model.PapelGlobal;
import br.com.nsfatima.gestao.iam.infrastructure.security.LeitorVinculoExterno;
import br.com.nsfatima.gestao.iam.infrastructure.security.UsuarioDetails;
import br.com.nsfatima.gestao.organizacao.domain.model.PapelOrganizacional;
import br.com.nsfatima.gestao.organizacao.domain.model.TipoOrganizacao;
import br.com.nsfatima.gestao.support.application.port.out.ResolvedorAtorPort;
import br.com.nsfatima.gestao.support.domain.security.AtorContexto;
import br.com.nsfatima.gestao.support.domain.security.AutoridadeNormalizer;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Deriva o {@link EventoActorContext} do ator autenticado atual a partir do
 * {@code SecurityContextHolder}, centralizando em um único ponto a lógica de "quem está agindo, com
 * qual papel organizacional e em qual escopo de organização", para que casos de uso e serviços de
 * autorização do contexto de calendário não precisem repetir essa derivação a partir da
 * {@code Authentication} bruta.
 */
@Component
public class EventoActorContextResolver implements ResolvedorAtorPort {

    private static final String ORG_ADMIN = "ADMIN";
    private static final String ORG_CLERO = "CLERO";
    private static final String ORG_SECRETARIA = "SECRETARIA";

    private static final List<MapeamentoPapelGlobal> MAPEAMENTOS_PAPEL_GLOBAL = List.of(
            new MapeamentoPapelGlobal(PapelGlobal.ADMIN, ORG_ADMIN,
                    List.of(ORG_ADMIN, "ROLE_ADMIN", "ROLE_GLOBAL_ADMIN")),
            new MapeamentoPapelGlobal(PapelGlobal.PAROCO, ORG_CLERO,
                    List.of("ROLE_GLOBAL_PAROCO", "ROLE_CLERO_PAROCO", "PAROCO", "ROLE_PAROCO")),
            new MapeamentoPapelGlobal(PapelGlobal.BISPO_DIOCESANO, ORG_CLERO,
                    List.of("ROLE_GLOBAL_BISPO_DIOCESANO", "ROLE_CLERO_BISPO_DIOCESANO",
                            "BISPO_DIOCESANO", "ROLE_BISPO_DIOCESANO")),
            new MapeamentoPapelGlobal(PapelGlobal.VIGARIO, ORG_CLERO,
                    List.of("ROLE_GLOBAL_VIGARIO", "ROLE_CLERO_VIGARIO", "VIGARIO", "ROLE_VIGARIO")),
            new MapeamentoPapelGlobal(PapelGlobal.DIACONO_PAROQUIAL, ORG_CLERO,
                    List.of("ROLE_GLOBAL_DIACONO_PAROQUIAL", "ROLE_CLERO_DIACONO_PAROQUIAL",
                            "DIACONO_PAROQUIAL", "ROLE_DIACONO_PAROQUIAL")),
            new MapeamentoPapelGlobal(PapelGlobal.SECRETARIA_PAROQUIAL, ORG_SECRETARIA,
                    List.of("ROLE_GLOBAL_SECRETARIA_PAROQUIAL",
                            "SECRETARIA_PAROQUIAL", "ROLE_SECRETARIA_PAROQUIAL"))
    );

    private static final List<String> ALIASES_FIEL =
            List.of("ROLE_GLOBAL_FIEL", "FIEL", "ROLE_FIEL", "ROLE_USER");

    private final List<CompatibilidadePapelOrganizacionalPolicy> compatibilidadePolicies;
    private final PapelGlobalAuthorizationService papelGlobalAuthorizationService;

    private record MapeamentoPapelGlobal(PapelGlobal papel, String organizacao, List<String> aliases) {
    }

    public EventoActorContextResolver(List<CompatibilidadePapelOrganizacionalPolicy> compatibilidadePolicies,
                                       PapelGlobalAuthorizationService papelGlobalAuthorizationService) {
        this.compatibilidadePolicies = List.copyOf(compatibilidadePolicies);
        this.papelGlobalAuthorizationService = papelGlobalAuthorizationService;
    }

    /**
     * Resolve o contexto do ator autenticado atual, exigindo uma autenticação válida.
     * <p>
     * A resolução segue, em ordem: (1) se o principal for {@code UsuarioDetails} com papel de
     * administrador, retorna um contexto de escopo global (organização {@code null}, papel
     * {@code PAROCO} no tipo {@code CLERO}); (2) se for {@code UsuarioDetails} sem papel de
     * administrador, procura entre seus vínculos organizacionais o primeiro cujo papel seja
     * permitido pela {@link AuthorizationPolicy} para o tipo de organização do vínculo; (3) caso o
     * principal não seja {@code UsuarioDetails}, tenta inferir papel e tipo de organização a partir
     * das {@code GrantedAuthority} no formato {@code ROLE_<TIPO>_<PAPEL>}; (4) por fim, nega o
     * acesso: um principal sem papel reconhecido nunca recebe privilégio por omissão.
     *
     * @return o contexto do ator resolvido (ator, papel, tipo e id de organização, usuário e vínculo)
     * @throws org.springframework.security.access.AccessDeniedException se não houver autenticação,
     *     se a autenticação não estiver autenticada, ou se for uma autenticação anônima
     * @throws PapelEscopoInvalidoException se o único papel do usuário não for compatível com o tipo
     *     de organização do seu vínculo
     */
    @Override
    public AtorContexto resolverObrigatorio() {
        EventoActorContext ctx = resolveRequired();
        return new AtorContexto(
                ctx.actor(),
                ctx.role(),
                ctx.organizationType(),
                ctx.organizationId(),
                ctx.usuarioId(),
                ctx.igrejaVinculoId());
    }

    public EventoActorContext resolveRequired() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            throw new AccessDeniedException("Authenticated user required");
        }

        Object principal = authentication.getPrincipal();
        if (principal instanceof UsuarioDetails usuarioDetails) {
            return resolverPorUsuarioDetails(authentication.getName(), usuarioDetails);
        }
        return resolverPorAutoridades(authentication);
    }

    private EventoActorContext resolverPorUsuarioDetails(String nomeAutenticado, UsuarioDetails usuarioDetails) {
        UUID primaryOrgId = usuarioDetails.vinculoPrimario()
                .map(LeitorVinculoExterno.Vinculo::organizationId)
                .orElse(null);
        UUID primaryIgrejaId = usuarioDetails.vinculoPrimario()
                .map(LeitorVinculoExterno.Vinculo::igrejaVinculoId)
                .orElse(null);
        UUID usuarioId = usuarioDetails.getUsuarioId();

        Set<String> autorizacoes = usuarioDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        for (MapeamentoPapelGlobal mapeamento : MAPEAMENTOS_PAPEL_GLOBAL) {
            if (AutoridadeNormalizer.contemQualquer(autorizacoes, mapeamento.aliases().toArray(String[]::new))) {
                return new EventoActorContext(
                        nomeAutenticado,
                        mapeamento.papel().storedValue(),
                        mapeamento.organizacao(),
                        primaryOrgId,
                        usuarioId,
                        primaryIgrejaId);
            }
        }

        boolean isFiel = AutoridadeNormalizer.contemQualquer(autorizacoes, ALIASES_FIEL.toArray(String[]::new))
                || usuarioDetails.getVinculos().isEmpty();
        boolean hasValidOrganizationalVinculo = usuarioDetails.getVinculos().stream()
                .anyMatch(m -> aceitaPapel(m.organizationType(), m.role()));
        if (isFiel && !hasValidOrganizationalVinculo) {
            return new EventoActorContext(
                    nomeAutenticado, PapelGlobal.FIEL.storedValue(), "PAROQUIA",
                    primaryOrgId, usuarioId, primaryIgrejaId);
        }

        LeitorVinculoExterno.Vinculo vinculo = usuarioDetails.getVinculos().stream()
                .filter(m -> aceitaPapel(m.organizationType(), m.role()))
                .findFirst()
                .orElseThrow(() -> new PapelEscopoInvalidoException("Papel incompatível com o tipo de organização"));
        return new EventoActorContext(
                nomeAutenticado, vinculo.role(), vinculo.organizationType(),
                vinculo.organizationId(), usuarioId, vinculo.igrejaVinculoId());
    }

    private EventoActorContext resolverPorAutoridades(Authentication authentication) {
        String nomeAutenticado = authentication.getName();
        for (GrantedAuthority authority : authentication.getAuthorities()) {
            EventoActorContext resolvido = tentarResolverAutoridade(nomeAutenticado, authority.getAuthority());
            if (resolvido != null) {
                return resolvido;
            }
        }
        throw new AccessDeniedException("Nenhum papel reconhecido para o usuário autenticado");
    }

    private EventoActorContext tentarResolverAutoridade(String nomeAutenticado, String raw) {
        if (raw == null || !raw.startsWith("ROLE_") || "ROLE_USER".equals(raw)) {
            return null;
        }
        String stripped = raw.substring("ROLE_".length());
        PapelGlobal directGlobal = PapelGlobal.fromStoredValue(stripped);
        if (directGlobal != null) {
            return new EventoActorContext(
                    nomeAutenticado, directGlobal.storedValue(), resolveOrgTypeForPapelGlobal(directGlobal),
                    null, null, null);
        }
        PapelOrganizacional directPapel = PapelOrganizacional.fromStoredValue(stripped);
        if (directPapel != null) {
            String defaultOrgType = switch (directPapel) {
                case SECRETARIO_CONSELHO, MEMBRO_CONSELHO_PASTORAL, MEMBRO_CONSELHO_ECONOMICO ->
                        TipoOrganizacao.CONSELHO.name();
                default -> TipoOrganizacao.PASTORAL.name();
            };
            return new EventoActorContext(
                    nomeAutenticado, directPapel.storedValue(), defaultOrgType, null, null, null);
        }
        String[] parts = stripped.split("_", 2);
        if (parts.length != 2) {
            return null;
        }
        PapelGlobal globalPapel = PapelGlobal.fromStoredValue(parts[1]);
        if (globalPapel != null) {
            String orgType = "GLOBAL".equalsIgnoreCase(parts[0])
                    ? resolveOrgTypeForPapelGlobal(globalPapel)
                    : parts[0].toUpperCase(Locale.ROOT);
            return new EventoActorContext(nomeAutenticado, globalPapel.storedValue(), orgType, null, null, null);
        }
        String organizationType = parts[0].toUpperCase(Locale.ROOT);
        String role = parts[1].toLowerCase(Locale.ROOT).replace('_', '-');
        return aceitaPapel(organizationType, role)
                ? new EventoActorContext(nomeAutenticado, role, organizationType, null, null, null)
                : null;
    }

    private boolean aceitaPapel(String tipoOrganizacaoBruto, String papelBruto) {
        PapelOrganizacional papel = PapelOrganizacional.fromStoredValue(papelBruto);
        if (papel == null) {
            return false;
        }
        TipoOrganizacao tipoOrganizacao;
        try {
            tipoOrganizacao = TipoOrganizacao.fromStoredValue(tipoOrganizacaoBruto);
        } catch (IllegalArgumentException ex) {
            return false;
        }
        String tipoNormalizado = tipoOrganizacao == null ? tipoOrganizacaoBruto : tipoOrganizacao.name();
        return compatibilidadePolicies.stream()
                .anyMatch(policy -> policy.aceita(tipoNormalizado, papel));
    }

    private String resolveOrgTypeForPapelGlobal(PapelGlobal papelGlobal) {
        return switch (papelGlobal) {
            case PAROCO, VIGARIO, DIACONO_PAROQUIAL, BISPO_DIOCESANO -> ORG_CLERO;
            case ADMIN -> ORG_ADMIN;
            case SECRETARIA_PAROQUIAL -> ORG_SECRETARIA;
            default -> TipoOrganizacao.PASTORAL.name();
        };
    }
}
