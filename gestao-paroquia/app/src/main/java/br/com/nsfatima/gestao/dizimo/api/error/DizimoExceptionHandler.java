package br.com.nsfatima.gestao.dizimo.api.error;

import br.com.nsfatima.gestao.dizimo.domain.exception.AcessoDizimoNegadoException;
import br.com.nsfatima.gestao.dizimo.domain.exception.DevolucaoNaoEncontradaException;
import br.com.nsfatima.gestao.dizimo.domain.exception.DizimistaNaoEncontradoException;
import br.com.nsfatima.gestao.dizimo.domain.exception.DizimoDomainException;
import br.com.nsfatima.gestao.dizimo.domain.exception.SorteioNaoEncontradoException;
import br.com.nsfatima.gestao.support.api.v1.error.BaseExceptionHandler;
import br.com.nsfatima.gestao.support.api.v1.error.ErrorCodes;
import br.com.nsfatima.gestao.support.api.v1.error.ValidationErrorItem;
import br.com.nsfatima.gestao.support.api.v1.error.ValidationErrorResponse;
import br.com.nsfatima.gestao.support.application.port.out.AuditoriaPort;
import java.util.List;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** Traduz exceções de domínio e autorização do bounded context Dízimo para respostas HTTP semânticas. */
@RestControllerAdvice
@Order(2)
public class DizimoExceptionHandler extends BaseExceptionHandler {

    public DizimoExceptionHandler(AuditoriaPort auditoriaPort) {
        super(auditoriaPort);
    }

    @ExceptionHandler(AcessoDizimoNegadoException.class)
    public ResponseEntity<ValidationErrorResponse> handleAcessoNegado(AcessoDizimoNegadoException ex) {
        return buildValidation(HttpStatus.FORBIDDEN, ErrorCodes.FORBIDDEN, ex.getMessage(),
                List.of(new ValidationErrorItem(ErrorCodes.FORBIDDEN.name(), "acesso", ex.getMessage(), null)));
    }

    @ExceptionHandler({
            DizimistaNaoEncontradoException.class,
            DevolucaoNaoEncontradaException.class,
            SorteioNaoEncontradoException.class
    })
    public ResponseEntity<ValidationErrorResponse> handleNaoEncontrado(RuntimeException ex) {
        return buildValidation(HttpStatus.NOT_FOUND, ErrorCodes.RESOURCE_NOT_FOUND, ex.getMessage(),
                List.of(new ValidationErrorItem(
                        ErrorCodes.RESOURCE_NOT_FOUND.name(), "dizimo", ex.getMessage(), null)));
    }

    @ExceptionHandler(DizimoDomainException.class)
    public ResponseEntity<ValidationErrorResponse> handleRegraDominio(DizimoDomainException ex) {
        return buildValidation(HttpStatus.UNPROCESSABLE_CONTENT, ErrorCodes.DOMAIN_RULE_VIOLATION, ex.getMessage(),
                List.of(new ValidationErrorItem(
                        ErrorCodes.DOMAIN_RULE_VIOLATION.name(), "dizimo", ex.getMessage(), null)));
    }
}
