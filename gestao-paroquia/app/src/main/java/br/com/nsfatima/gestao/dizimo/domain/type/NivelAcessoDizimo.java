package br.com.nsfatima.gestao.dizimo.domain.type;

/**
 * Nível de acesso efetivo ao módulo Dízimo (RBAC + ABAC conforme LGPD e CIC 1983).
 */
public enum NivelAcessoDizimo {
    PLENO,
    SECRETARIA,
    CONTABIL_CAEP,
    PASTORAL_COMUNIDADE,
    CLERO_CONSULTIVO,
    PROPRIO_FIEL,
    NEGADO
}
