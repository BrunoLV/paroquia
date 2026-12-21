package br.com.nsfatima.gestao.clero.infrastructure.scheduling;

import br.com.nsfatima.gestao.clero.application.usecase.GerenciarCicloVidaClerigoUseCase;
import br.com.nsfatima.gestao.clero.infrastructure.persistence.entity.ClerigoEntity;
import br.com.nsfatima.gestao.clero.infrastructure.persistence.repository.ClerigoJpaRepository;
import br.com.nsfatima.gestao.support.domain.event.ClerigoAnonimizadoEvent;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Executa diariamente a retenção de cinco anos dos clérigos inativos, sem registrar dados pessoais em log. */
@Component
public class AgendadorAnonimizacaoCadastroClerigoJob {

    private static final int ANOS_RETENCAO = 5;

    private final GerenciarCicloVidaClerigoUseCase cicloVidaClerigoUseCase;
    private final ClerigoJpaRepository clerigoRepository;
    private final ApplicationEventPublisher eventPublisher;

    public AgendadorAnonimizacaoCadastroClerigoJob(
            GerenciarCicloVidaClerigoUseCase cicloVidaClerigoUseCase,
            ClerigoJpaRepository clerigoRepository,
            ApplicationEventPublisher eventPublisher) {
        this.cicloVidaClerigoUseCase = cicloVidaClerigoUseCase;
        this.clerigoRepository = clerigoRepository;
        this.eventPublisher = eventPublisher;
    }

    @Scheduled(cron = "0 20 0 * * *", zone = "UTC")
    public void executar() {
        Instant limite = Instant.now().atZone(ZoneOffset.UTC).minusYears(ANOS_RETENCAO).toInstant();
        List<UUID> idsVencidos = clerigoRepository
                .findByAtivoFalseAndDadosCadastraisEliminadosFalseAndDeletedAtBefore(limite).stream()
                .map(ClerigoEntity::getId)
                .toList();
        cicloVidaClerigoUseCase.anonimizarCadastrosVencidos();
        for (UUID clerigoId : idsVencidos) {
            eventPublisher.publishEvent(new ClerigoAnonimizadoEvent(clerigoId));
        }
    }
}
