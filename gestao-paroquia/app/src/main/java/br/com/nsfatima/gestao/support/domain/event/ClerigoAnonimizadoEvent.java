package br.com.nsfatima.gestao.support.domain.event;

import java.util.UUID;

/** Evento publicado após a anonimização irreversível de um clérigo (paridade LGPD com {@link FielAnonimizadoEvent}). */
public record ClerigoAnonimizadoEvent(UUID clerigoId) {
}
