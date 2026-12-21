package br.com.nsfatima.gestao.catequese.domain.type;

/** Modalidades catequéticas atendidas pela paróquia (DNC/CNBB Doc. 107). */
public enum ModalidadeCatequese {
    INFANTIL_EUCARISTIA(true),
    PERSEVERANCA(true),
    CRISMA_JOVENS(true),
    ADULTOS_IVC(false);

    private final boolean turmaDeMenores;

    ModalidadeCatequese(boolean turmaDeMenores) {
        this.turmaDeMenores = turmaDeMenores;
    }

    /** Indica se a modalidade exige bloqueio por termo de proteção de menores vigente. */
    public boolean ehTurmaDeMenores() {
        return turmaDeMenores;
    }
}
