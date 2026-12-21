package br.com.nsfatima.gestao.organizacao.domain.policy;

import br.com.nsfatima.gestao.support.domain.security.AtorContexto;
import br.com.nsfatima.gestao.support.domain.security.AutoridadeNormalizer;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

/**
 * Política pura e stateless de autorização (ABAC) para consulta de membros de uma organização,
 * prevenindo IDOR (LGPD Art. 6º, III e Art. 46) e mantendo paridade com o isolamento do {@code ADMIN} técnico.
 */
public final class PoliticaAcessoMembrosOrganizacao {

    private static final Set<String> ESCOPO_GLOBAL = Set.of(
            "PAROCO",
            "BISPO_DIOCESANO",
            "SECRETARIA_PAROQUIAL",
            "VIGARIO",
            "DIACONO_PAROQUIAL",
            "MEMBRO_CONSELHO_PASTORAL",
            "MEMBRO_CONSELHO_ECONOMICO",
            "SECRETARIO_CONSELHO");

    private static final Set<String> ESCOPO_LOCAL = Set.of(
            "COORDENADOR",
            "SECRETARIO_GRUPO",
            "MEMBRO_ATIVO",
            "VOLUNTARIO");

    private static final Set<String> PODE_VER_PENDENCIAS = Set.of(
            "PAROCO",
            "BISPO_DIOCESANO",
            "SECRETARIA_PAROQUIAL",
            "VIGARIO",
            "DIACONO_PAROQUIAL",
            "MEMBRO_CONSELHO_PASTORAL",
            "MEMBRO_CONSELHO_ECONOMICO",
            "SECRETARIO_CONSELHO",
            "COORDENADOR");

    private PoliticaAcessoMembrosOrganizacao() {
    }

    /** Avalia se o ator autenticado pode consultar a lista de membros da organização informada. */
    public static boolean podeConsultar(AtorContexto ator, UUID organizacaoId) {
        if (ator == null || organizacaoId == null) {
            return false;
        }
        String papel = normalizar(ator.role());
        return ESCOPO_GLOBAL.contains(papel)
                || (ESCOPO_LOCAL.contains(papel) && organizacaoId.equals(ator.organizationId()));
    }

    /** Avalia se o ator pode visualizar pendências individuais de idoneidade pastoral. */
    public static boolean podeVerPendenciasIdoneidade(AtorContexto ator) {
        return ator != null && PODE_VER_PENDENCIAS.contains(normalizar(ator.role()));
    }

    private static String normalizar(String role) {
        String semPrefixo = AutoridadeNormalizer.semPrefixoRole(role);
        if (semPrefixo == null) {
            return "";
        }
        String upper = semPrefixo.trim().toUpperCase(Locale.ROOT).replace('-', '_');
        return upper.startsWith("GLOBAL_") ? upper.substring("GLOBAL_".length()) : upper;
    }
}
