package br.com.nsfatima.gestao.support.domain.event;

import br.com.nsfatima.gestao.support.domain.model.TipoTitularLgpd;
import java.util.UUID;

/**
 * Evento publicado quando um titular revoga o consentimento geral (LGPD Art. 8º, § 5º),
 * permitindo que bounded contexts dependentes (como Dízimo) cancelem opt-ins derivados.
 */
public record ConsentimentoRevogadoEvent(TipoTitularLgpd tipoTitular, UUID titularId) {
}
