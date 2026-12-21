package br.com.nsfatima.gestao.catequese.domain.type;

/** Estados do ciclo de inscrição e acompanhamento catequético. */
public enum StatusInscricaoCatequese {
    FILA_ESPERA,
    INSCRITA,
    EM_DISCERNIMENTO_ADMISSAO_TARDIA,
    EM_CAMINHADA,
    PRONTO_CELEBRACAO,
    PRORROGAR_CAMINHADA,
    TRANSFERIDA_TURMA,
    CONCLUIDA,
    DESLIGADA
}
