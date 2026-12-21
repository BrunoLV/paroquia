package br.com.nsfatima.gestao.dizimo.domain.exception;

/** Sinaliza tentativa de acesso a sorteio inexistente. */
public class SorteioNaoEncontradoException extends RuntimeException {

    public SorteioNaoEncontradoException(String message) {
        super(message);
    }
}
