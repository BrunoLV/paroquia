package br.com.nsfatima.gestao.local.domain.port;

import java.time.Instant;
import java.util.UUID;

/**
 * Porta de saída para verificar se um local possui vínculo com eventos do calendário,
 * mantendo {@code local} desacoplado da persistência de {@code calendario}.
 */
public interface VerificadorUsoLocalEventosPort {

    /** Indica se existe ao menos um evento associado ao local. */
    boolean existeEventoComLocal(UUID localId);

    /** Indica se existe evento não cancelado com término posterior ao instante informado. */
    boolean existeEventoFuturoComLocal(UUID localId, Instant agora);
}
