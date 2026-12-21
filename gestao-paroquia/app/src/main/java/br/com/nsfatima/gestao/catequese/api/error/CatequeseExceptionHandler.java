package br.com.nsfatima.gestao.catequese.api.error;

import br.com.nsfatima.gestao.catequese.domain.exception.AcessoCatequeseNegadoException;
import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.exception.RecursoCatequeseNaoEncontradoException;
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

/** Traduz exceções de domínio e autorização do bounded context Catequese para HTTP semântico. */
@RestControllerAdvice
@Order(2)
public class CatequeseExceptionHandler extends BaseExceptionHandler {

    public CatequeseExceptionHandler(AuditoriaPort auditoriaPort) {
        super(auditoriaPort);
    }

    @ExceptionHandler(AcessoCatequeseNegadoException.class)
    public ResponseEntity<ValidationErrorResponse> handleAcessoNegado(AcessoCatequeseNegadoException ex) {
        return buildValidation(HttpStatus.FORBIDDEN, ErrorCodes.FORBIDDEN, ex.getMessage(),
                List.of(new ValidationErrorItem(ErrorCodes.FORBIDDEN.name(), "acesso", ex.getMessage(), null)));
    }

    @ExceptionHandler(RecursoCatequeseNaoEncontradoException.class)
    public ResponseEntity<ValidationErrorResponse> handleNaoEncontrado(RecursoCatequeseNaoEncontradoException ex) {
        return buildValidation(HttpStatus.NOT_FOUND, ErrorCodes.RESOURCE_NOT_FOUND, ex.getMessage(),
                List.of(new ValidationErrorItem(
                        ErrorCodes.RESOURCE_NOT_FOUND.name(), "catequese", ex.getMessage(), null)));
    }

    @ExceptionHandler(CatequeseDomainException.class)
    public ResponseEntity<ValidationErrorResponse> handleRegraDominio(CatequeseDomainException ex) {
        return buildValidation(HttpStatus.UNPROCESSABLE_CONTENT, ErrorCodes.DOMAIN_RULE_VIOLATION, ex.getMessage(),
                List.of(new ValidationErrorItem(
                        ErrorCodes.DOMAIN_RULE_VIOLATION.name(), "catequese", ex.getMessage(), null)));
    }
}
