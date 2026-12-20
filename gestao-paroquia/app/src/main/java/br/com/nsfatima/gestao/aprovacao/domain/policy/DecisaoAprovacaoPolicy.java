package br.com.nsfatima.gestao.aprovacao.domain.policy;

import br.com.nsfatima.gestao.aprovacao.domain.model.AprovacaoStatus;

/**
 * Política pura para validação e classificação de decisões e falhas no fluxo de aprovação.
 */
public final class DecisaoAprovacaoPolicy {

    /**
     * Só as decisões finais existem: aprovar ou reprovar. {@code PENDENTE} e {@code FALHA_EXECUCAO} são estados
     * do sistema. A reprovação exige parecer fundamentado (RN-APR-02).
     */
    public static void validarDecisao(AprovacaoStatus status, String observacao) {
        if (status != AprovacaoStatus.APROVADA && status != AprovacaoStatus.REPROVADA) {
            throw new IllegalArgumentException("A decisão deve ser APROVADA ou REPROVADA");
        }
        if (status == AprovacaoStatus.REPROVADA && (observacao == null || observacao.isBlank())) {
            throw new IllegalArgumentException("A reprovação exige parecer fundamentado (observação)");
        }
    }

    /** Classifica se uma exceção de execução decorre de regra de negócio/cadastro. */
    public static boolean isFalhaNegocio(RuntimeException ex) {
        String className = ex.getClass().getSimpleName();
        if (className.contains("ViolacaoRegraNegocio")
                || className.contains("Conflito")
                || className.contains("Negocio")
                || className.contains("Invalido")) {
            return true;
        }
        String msg = ex.getMessage() != null ? ex.getMessage().toLowerCase() : "";
        return msg.contains("conflito") || msg.contains("expirad")
                || msg.contains("inválid") || msg.contains("invalido");
    }

    /** Compõe a descrição técnica resumida da falha para diagnóstico operacional. */
    public static String extrairDetalheErro(RuntimeException ex) {
        StringBuilder sb = new StringBuilder();
        sb.append(ex.getClass().getName()).append(": ").append(ex.getMessage());
        if (ex.getCause() != null) {
            sb.append(" | Causa: ").append(ex.getCause().getClass().getName())
                    .append(": ").append(ex.getCause().getMessage());
        }
        return sb.toString();
    }

    private DecisaoAprovacaoPolicy() {
    }
}
