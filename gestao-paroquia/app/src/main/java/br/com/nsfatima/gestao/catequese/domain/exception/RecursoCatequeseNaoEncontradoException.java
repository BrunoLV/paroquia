package br.com.nsfatima.gestao.catequese.domain.exception;

/** Lançada quando um recurso do módulo Catequese não é encontrado. */
public class RecursoCatequeseNaoEncontradoException extends RuntimeException {
    public RecursoCatequeseNaoEncontradoException(String message) {
        super(message);
    }
}
