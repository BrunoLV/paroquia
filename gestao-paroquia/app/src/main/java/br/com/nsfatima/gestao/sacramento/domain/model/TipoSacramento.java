package br.com.nsfatima.gestao.sacramento.domain.model;

/**
 * Sacramentos que geram assento perpétuo em livro paroquial. Penitência é deliberadamente ausente
 * (sigilo sacramental, Cân. 983). A Primeira Eucaristia tem livro <b>facultativo</b>: o Cân. 535 §1 não o
 * exige, mas admite outros livros conforme a Conferência Episcopal ou o Bispo diocesano; por isso a sua
 * ausência nunca impede a catequese (resolve-se por confirmação manual no cadastro do fiel).
 */
public enum TipoSacramento {
    BATISMO,
    CONFIRMACAO,
    PRIMEIRA_EUCARISTIA,
    MATRIMONIO,
    ORDEM
}
