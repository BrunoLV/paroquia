package br.com.nsfatima.gestao.catequese.domain.exception;

/** Lançada quando o ator autenticado não possui permissão para a operação solicitada em Catequese. */
public class AcessoCatequeseNegadoException extends RuntimeException {
    public AcessoCatequeseNegadoException(String message) {
        super(message);
    }
}
