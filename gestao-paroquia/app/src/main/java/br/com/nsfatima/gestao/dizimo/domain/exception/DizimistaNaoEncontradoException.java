package br.com.nsfatima.gestao.dizimo.domain.exception;

/** Sinaliza tentativa de acesso a dizimista inexistente. */
public class DizimistaNaoEncontradoException extends RuntimeException {

    public DizimistaNaoEncontradoException(String message) {
        super(message);
    }
}
