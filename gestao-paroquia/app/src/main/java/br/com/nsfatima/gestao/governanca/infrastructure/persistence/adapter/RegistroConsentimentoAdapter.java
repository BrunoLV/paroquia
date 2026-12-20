package br.com.nsfatima.gestao.governanca.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.governanca.infrastructure.persistence.repository.HistoricoConsentimentoJpaRepository;
import br.com.nsfatima.gestao.support.application.port.out.RegistroConsentimentoPort;
import org.springframework.stereotype.Component;

import java.util.UUID;

/**
 * Adaptador JPA da porta {@link RegistroConsentimentoPort} para anonimização LGPD da trilha de consentimento.
 */
@Component
public class RegistroConsentimentoAdapter implements RegistroConsentimentoPort {

    private final HistoricoConsentimentoJpaRepository historicoRepository;

    public RegistroConsentimentoAdapter(HistoricoConsentimentoJpaRepository historicoRepository) {
        this.historicoRepository = historicoRepository;
    }

    @Override
    public void anonimizarDadosPessoais(TipoTitular titular, UUID titularId) {
        historicoRepository.anonimizarDadosPessoais(titular.name(), titularId);
    }
}
