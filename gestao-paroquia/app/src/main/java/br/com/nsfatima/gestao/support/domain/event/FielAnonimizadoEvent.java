package br.com.nsfatima.gestao.support.domain.event;

import java.util.UUID;

/**
 * Evento de domínio disparado após a anonimização irreversível de um cadastro de fiel (LGPD Art. 16),
 * permitindo que contextos dependentes (ex.: {@code dizimo}) desvinculam/anonimizem projeções sem
 * criar ciclo de dependência com {@code fiel}.
 *
 * @param fielId identificador opaco do fiel anonimizado
 */
public record FielAnonimizadoEvent(UUID fielId) {
}
