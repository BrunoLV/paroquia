package br.com.nsfatima.gestao.support.domain.security;

import java.util.Collection;

/**
 * Normaliza nomes de autoridades de segurança (prefixos {@code ROLE_}, {@code ROLE_GLOBAL_},
 * {@code ROLE_CLERO_}) em Java puro, sem depender de Spring Security.
 */
public final class AutoridadeNormalizer {

    private static final String PREFIXO_GLOBAL = "ROLE_GLOBAL_";
    private static final String PREFIXO_CLERO = "ROLE_CLERO_";
    private static final String PREFIXO_ROLE = "ROLE_";

    private AutoridadeNormalizer() {
    }

    /** Remove prefixo {@code ROLE_GLOBAL_}, {@code ROLE_CLERO_} ou {@code ROLE_}, se presente. */
    public static String semPrefixoRole(String autoridade) {
        if (autoridade == null) {
            return null;
        }
        if (autoridade.startsWith(PREFIXO_GLOBAL)) {
            return autoridade.substring(PREFIXO_GLOBAL.length());
        }
        if (autoridade.startsWith(PREFIXO_CLERO)) {
            return autoridade.substring(PREFIXO_CLERO.length());
        }
        return autoridade.startsWith(PREFIXO_ROLE) ? autoridade.substring(PREFIXO_ROLE.length()) : autoridade;
    }

    /** Retorna {@code true} se a coleção contiver qualquer uma das autoridades exatas informadas. */
    public static boolean contemQualquer(Collection<String> autoridades, String... alvos) {
        if (autoridades == null || autoridades.isEmpty() || alvos == null) {
            return false;
        }
        for (String alvo : alvos) {
            if (autoridades.contains(alvo)) {
                return true;
            }
        }
        return false;
    }
}
