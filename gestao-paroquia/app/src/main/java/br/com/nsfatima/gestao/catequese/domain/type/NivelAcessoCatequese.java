package br.com.nsfatima.gestao.catequese.domain.type;

/** Níveis de autorização RBAC + ABAC do módulo Catequese (LGPD e CIC 1983). */
public enum NivelAcessoCatequese {
    NEGADO,
    PLENO,
    COORDENACAO_CATEQUESE,
    SECRETARIA,
    CLERO_CONSULTIVO,
    CATEQUISTA_TURMA,
    PROPRIO_FIEL
}
