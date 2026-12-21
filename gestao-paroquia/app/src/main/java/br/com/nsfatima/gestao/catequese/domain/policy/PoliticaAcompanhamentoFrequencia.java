package br.com.nsfatima.gestao.catequese.domain.policy;

import br.com.nsfatima.gestao.catequese.domain.type.StatusPresencaEncontro;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/**
 * Policy stateless de acompanhamento pastoral de frequência (não punitivo):
 * calcula percentual de presença e emite indicador de atenção quando há 3 ou mais faltas
 * consecutivas ou frequência abaixo de 75%, convidando a catequese ao cuidado junto à família.
 */
public final class PoliticaAcompanhamentoFrequencia {

    private static final BigDecimal CEM = new BigDecimal("100");
    private static final BigDecimal LIMIAR_PERCENTUAL = new BigDecimal("75");
    private static final int LIMIAR_FALTAS_CONSECUTIVAS = 3;

    public ResumoFrequencia avaliar(List<StatusPresencaEncontro> presencasOrdenadasPorData) {
        if (presencasOrdenadasPorData == null || presencasOrdenadasPorData.isEmpty()) {
            return new ResumoFrequencia(0, 0, 0, 0, BigDecimal.ZERO, 0, false, null);
        }
        int presentes = 0;
        int justificadas = 0;
        int ausentes = 0;
        int faltasSeguidas = 0;

        for (StatusPresencaEncontro status : presencasOrdenadasPorData) {
            if (status == StatusPresencaEncontro.PRESENTE) {
                presentes++;
                faltasSeguidas = 0;
            } else if (status == StatusPresencaEncontro.JUSTIFICADA) {
                justificadas++;
                faltasSeguidas = 0;
            } else {
                ausentes++;
                faltasSeguidas++;
            }
        }
        int total = presentes + justificadas + ausentes;
        BigDecimal efetivos = BigDecimal.valueOf(presentes + justificadas);
        BigDecimal percentual = efetivos
                .multiply(CEM)
                .divide(BigDecimal.valueOf(total), 2, RoundingMode.HALF_UP);

        boolean atencao = faltasSeguidas >= LIMIAR_FALTAS_CONSECUTIVAS
                || (total >= 4 && percentual.compareTo(LIMIAR_PERCENTUAL) < 0);
        String motivo = atencao ? montarMotivo(faltasSeguidas, percentual) : null;
        return new ResumoFrequencia(
                total, presentes, justificadas, ausentes, percentual, faltasSeguidas, atencao, motivo);
    }

    private static String montarMotivo(int faltasConsecutivas, BigDecimal percentual) {
        if (faltasConsecutivas >= LIMIAR_FALTAS_CONSECUTIVAS) {
            return "Atenção pastoral: " + faltasConsecutivas
                    + " ausências seguidas (convite ao diálogo com a família).";
        }
        return "Atenção pastoral: frequência em " + percentual + "% (abaixo de 75%).";
    }

    public record ResumoFrequencia(
            int totalEncontros,
            int presentes,
            int justificadas,
            int ausentes,
            BigDecimal percentualParticipacao,
            int faltasConsecutivasAtuais,
            boolean atencaoPastoral,
            String motivoAtencao) {
    }
}
