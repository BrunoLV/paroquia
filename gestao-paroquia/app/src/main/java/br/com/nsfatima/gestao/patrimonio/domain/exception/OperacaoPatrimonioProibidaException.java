package br.com.nsfatima.gestao.patrimonio.domain.exception;

/**
 * Exceção de domínio lançada quando um ator tenta executar uma operação patrimonial fora de sua alçada
 * canônica ou unidade territorial (Cânn. 532, 537 e 1291–1295).
 */
public class OperacaoPatrimonioProibidaException extends RuntimeException {

    public OperacaoPatrimonioProibidaException(String message) {
        super(message);
    }
}
