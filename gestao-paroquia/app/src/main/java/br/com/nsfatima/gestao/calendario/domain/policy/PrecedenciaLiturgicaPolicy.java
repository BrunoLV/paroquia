package br.com.nsfatima.gestao.calendario.domain.policy;

import br.com.nsfatima.gestao.calendario.domain.model.TipoCicloLiturgico;

/**
 * Precedência entre tempos e celebrações conforme a Tabela dos Dias Litúrgicos (GNLYC n. 59).
 * Menor número indica maior prioridade. Stateless e zero-I/O.
 */
public final class PrecedenciaLiturgicaPolicy {

    private PrecedenciaLiturgicaPolicy() {
    }

    public static int peso(TipoCicloLiturgico tipoCiclo) {
        if (tipoCiclo == null) {
            return 4;
        }
        return switch (tipoCiclo) {
            case TRIDUO_PASCAL -> 1;
            case SOLENIDADE, PASCOA, FESTA_PADROEIRA -> 2;
            case ADVENTO, QUARESMA, NATAL -> 3;
            case TEMPO_COMUM -> 4;
        };
    }
}
