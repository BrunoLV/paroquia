package br.com.nsfatima.gestao.local.api.error;

import br.com.nsfatima.gestao.local.domain.exception.LocalNegocioException;
import br.com.nsfatima.gestao.support.api.v1.error.BaseExceptionHandler;
import br.com.nsfatima.gestao.support.api.v1.error.ErrorCodes;
import br.com.nsfatima.gestao.support.api.v1.error.ValidationErrorItem;
import br.com.nsfatima.gestao.support.api.v1.error.ValidationErrorResponse;
import br.com.nsfatima.gestao.support.application.port.out.AuditoriaPort;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.List;

/** Traduz exceções de regra de negócio do contexto {@code local} em respostas HTTP padronizadas. */
@RestControllerAdvice
@Order(2)
public class LocalExceptionHandler extends BaseExceptionHandler {

    public LocalExceptionHandler(AuditoriaPort auditLogPersistenceService) {
        super(auditLogPersistenceService);
    }

    @ExceptionHandler(LocalNegocioException.class)
    public ResponseEntity<ValidationErrorResponse> handleLocalBusiness(LocalNegocioException ex) {
        HttpStatus status = ex.getMessage().contains("not found") ? HttpStatus.NOT_FOUND : HttpStatus.CONFLICT;
        return buildValidation(
                status,
                ErrorCodes.DOMAIN_RULE_VIOLATION,
                ex.getMessage(),
                List.of(new ValidationErrorItem(
                        ErrorCodes.DOMAIN_RULE_VIOLATION.name(),
                        "local",
                        ex.getMessage(),
                        null)));
    }
}
