package br.com.nsfatima.gestao.fiel.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.fiel.infrastructure.persistence.entity.FielEntity;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.repository.FielDependenteJpaRepository;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.repository.FielJpaRepository;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.repository.RelacionamentoFamiliarJpaRepository;
import br.com.nsfatima.gestao.support.application.port.out.AnonimizacaoTitularSobDemandaPort;
import br.com.nsfatima.gestao.support.application.port.out.RegistroConsentimentoPort;
import br.com.nsfatima.gestao.support.application.port.out.RegistroConsentimentoPort.TipoTitular;
import br.com.nsfatima.gestao.support.domain.event.FielAnonimizadoEvent;
import jakarta.persistence.EntityNotFoundException;
import java.time.Instant;
import java.util.UUID;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Executa anonimização imediata sob demanda de um fiel (LGPD Art. 18, VI) e publica
 * {@link FielAnonimizadoEvent} para que IAM, Dízimo e ajustes cadastrais reajam de forma desacoplada.
 */
@Component
public class AnonimizacaoFielSobDemandaAdapter implements AnonimizacaoTitularSobDemandaPort {

    private final FielJpaRepository fielRepository;
    private final FielDependenteJpaRepository dependenteRepository;
    private final RelacionamentoFamiliarJpaRepository relacionamentoRepository;
    private final RegistroConsentimentoPort registroConsentimento;
    private final ApplicationEventPublisher eventPublisher;

    public AnonimizacaoFielSobDemandaAdapter(
            FielJpaRepository fielRepository,
            FielDependenteJpaRepository dependenteRepository,
            RelacionamentoFamiliarJpaRepository relacionamentoRepository,
            RegistroConsentimentoPort registroConsentimento,
            ApplicationEventPublisher eventPublisher) {
        this.fielRepository = fielRepository;
        this.dependenteRepository = dependenteRepository;
        this.relacionamentoRepository = relacionamentoRepository;
        this.registroConsentimento = registroConsentimento;
        this.eventPublisher = eventPublisher;
    }

    @Override
    public TipoTitular tipoTitular() {
        return TipoTitular.FIEL;
    }

    @Override
    @Transactional
    public boolean anonimizar(UUID titularId, String ator) {
        FielEntity fiel = fielRepository.findById(titularId)
                .orElseThrow(() -> new EntityNotFoundException("Fiel não encontrado."));
        if (fiel.isDadosCadastraisEliminados()) {
            return false;
        }
        Instant agora = Instant.now();
        fiel.anonimizar(agora, ator == null || ator.isBlank() ? "dpo-sob-demanda" : ator);
        dependenteRepository.excluirPorFiel(titularId);
        relacionamentoRepository.findVigentesDaPessoa(titularId).forEach(r -> r.setDeletedAt(agora));
        registroConsentimento.anonimizarDadosPessoais(TipoTitular.FIEL, titularId);
        fielRepository.save(fiel);
        eventPublisher.publishEvent(new FielAnonimizadoEvent(titularId));
        return true;
    }
}
