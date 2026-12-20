package br.com.nsfatima.gestao.local.domain.port;

import java.time.Instant;
import java.util.UUID;

/**
 * Porta de saída para verificar se um local possui reservas ativas no período informado,
 * mantendo {@code local} desacoplado da persistência de {@code reserva}.
 */
public interface VerificadorReservasLocalPort {

    /** Indica se existe reserva ativa para o local até ou após o instante informado. */
    boolean existeReservaAtivaDeLocalAte(UUID localId, Instant agora);
}
