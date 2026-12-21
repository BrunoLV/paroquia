package br.com.nsfatima.gestao.dizimo.domain.exception;

/** Exceção base para violações de regra de negócio do bounded context Dízimo. */
public class DizimoDomainException extends RuntimeException {

    public DizimoDomainException(String message) {
        super(message);
    }

    public DizimoDomainException(String message, Throwable cause) {
        super(message, cause);
    }
}
