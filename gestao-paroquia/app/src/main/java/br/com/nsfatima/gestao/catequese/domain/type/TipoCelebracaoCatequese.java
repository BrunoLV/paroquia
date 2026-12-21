package br.com.nsfatima.gestao.catequese.domain.type;

/** Sacramentos e ritos catecumenais agendáveis no decorrer da turma. */
public enum TipoCelebracaoCatequese {
    BATISMO(true),
    PRIMEIRA_EUCARISTIA(false),
    CONFIRMACAO(true),
    CELEBRACAO_PENITENCIA_COMUNITARIA(false),
    RITO_ADMISSAO(false),
    ENTREGA_CREDO(false),
    ENTREGA_PAI_NOSSO(false),
    ESCRUTINIO(false),
    ENVIO_MISTAGOGICO(false);

    private final boolean geraAssento;

    TipoCelebracaoCatequese(boolean geraAssento) {
        this.geraAssento = geraAssento;
    }

    /** Indica se o sacramento exige assento perpétuo no módulo {@code sacramento} (Cân. 535). */
    public boolean geraAssentoSacramental() {
        return geraAssento;
    }
}
