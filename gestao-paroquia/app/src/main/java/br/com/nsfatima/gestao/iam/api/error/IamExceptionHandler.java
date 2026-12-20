package br.com.nsfatima.gestao.iam.api.error;

import br.com.nsfatima.gestao.iam.domain.exception.UsuarioNaoEncontradoException;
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

/** Traduz exceções de domínio do contexto {@code iam} em respostas HTTP padronizadas. */
@RestControllerAdvice
@Order(2)
public class IamExceptionHandler extends BaseExceptionHandler {

    public IamExceptionHandler(AuditoriaPort auditLogPersistenceService) {
        super(auditLogPersistenceService);
    }

    @ExceptionHandler(UsuarioNaoEncontradoException.class)
    public ResponseEntity<ValidationErrorResponse> handleUsuarioNotFound(UsuarioNaoEncontradoException ex) {
        return buildValidation(
                HttpStatus.NOT_FOUND,
                ErrorCodes.RESOURCE_NOT_FOUND,
                ex.getMessage(),
                List.of(new ValidationErrorItem(
                        ErrorCodes.RESOURCE_NOT_FOUND.name(),
                        "usuario",
                        ex.getMessage(),
                        null)));
    }
}
