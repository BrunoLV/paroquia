package br.com.nsfatima.gestao.catequese.domain.exception;

/** Exceção base para violações de regra de negócio do módulo Catequese. */
public class CatequeseDomainException extends RuntimeException {
    public CatequeseDomainException(String message) {
        super(message);
    }
}
