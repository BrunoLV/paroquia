package br.com.nsfatima.gestao.dizimo.domain.exception;

/** Sinaliza acesso negado por RBAC/ABAC canônico ou minimização LGPD (HTTP 403). */
public class AcessoDizimoNegadoException extends RuntimeException {

    public AcessoDizimoNegadoException(String message) {
        super(message);
    }
}
