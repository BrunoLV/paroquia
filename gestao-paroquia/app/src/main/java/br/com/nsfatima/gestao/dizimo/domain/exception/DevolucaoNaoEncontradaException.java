package br.com.nsfatima.gestao.dizimo.domain.exception;

/** Sinaliza tentativa de acesso a devolução inexistente. */
public class DevolucaoNaoEncontradaException extends RuntimeException {

    public DevolucaoNaoEncontradaException(String message) {
        super(message);
    }
}
