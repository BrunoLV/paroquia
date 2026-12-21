package br.com.nsfatima.gestao.clero.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.clero.infrastructure.persistence.entity.ClerigoEntity;
import br.com.nsfatima.gestao.clero.infrastructure.persistence.repository.ClerigoJpaRepository;
import br.com.nsfatima.gestao.support.application.port.out.AnonimizacaoTitularSobDemandaPort;
import br.com.nsfatima.gestao.support.application.port.out.RegistroConsentimentoPort;
import br.com.nsfatima.gestao.support.application.port.out.RegistroConsentimentoPort.TipoTitular;
import br.com.nsfatima.gestao.support.domain.event.ClerigoAnonimizadoEvent;
import jakarta.persistence.EntityNotFoundException;
import java.util.UUID;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Executa anonimização imediata sob demanda de clérigo (paridade LGPD Art. 18, VI) e publica
 * {@link ClerigoAnonimizadoEvent} para que IAM, vínculos familiares e ajustes reajam de forma desacoplada.
 */
@Component
public class AnonimizacaoClerigoSobDemandaAdapter implements AnonimizacaoTitularSobDemandaPort {

    private final ClerigoJpaRepository clerigoRepository;
    private final RegistroConsentimentoPort registroConsentimento;
    private final ApplicationEventPublisher eventPublisher;

    public AnonimizacaoClerigoSobDemandaAdapter(
            ClerigoJpaRepository clerigoRepository,
            RegistroConsentimentoPort registroConsentimento,
            ApplicationEventPublisher eventPublisher) {
        this.clerigoRepository = clerigoRepository;
        this.registroConsentimento = registroConsentimento;
        this.eventPublisher = eventPublisher;
    }

    @Override
    public TipoTitular tipoTitular() {
        return TipoTitular.CLERIGO;
    }

    @Override
    @Transactional
    public boolean anonimizar(UUID titularId, String ator) {
        ClerigoEntity clerigo = clerigoRepository.findById(titularId)
                .orElseThrow(() -> new EntityNotFoundException("Clérigo não encontrado."));
        if (clerigo.isDadosCadastraisEliminados()) {
            return false;
        }
        clerigo.anonimizar();
        registroConsentimento.anonimizarDadosPessoais(TipoTitular.CLERIGO, titularId);
        clerigoRepository.save(clerigo);
        eventPublisher.publishEvent(new ClerigoAnonimizadoEvent(titularId));
        return true;
    }
}
