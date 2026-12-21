package br.com.nsfatima.gestao.fiel.infrastructure.scheduling;

import br.com.nsfatima.gestao.fiel.application.usecase.GerenciarCicloVidaFielUseCase;
import br.com.nsfatima.gestao.support.domain.event.FielAnonimizadoEvent;
import java.util.UUID;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Executa diariamente a retenção de cinco anos, sem registrar dados pessoais em log. */
@Component
public class AgendadorAnonimizacaoCadastroFielJob {

    private final GerenciarCicloVidaFielUseCase cicloVidaFielUseCase;
    private final ApplicationEventPublisher eventPublisher;

    public AgendadorAnonimizacaoCadastroFielJob(
            GerenciarCicloVidaFielUseCase cicloVidaFielUseCase,
            ApplicationEventPublisher eventPublisher) {
        this.cicloVidaFielUseCase = cicloVidaFielUseCase;
        this.eventPublisher = eventPublisher;
    }

    @Scheduled(cron = "0 10 0 * * *", zone = "UTC")
    public void executar() {
        for (UUID fielId : cicloVidaFielUseCase.anonimizarCadastrosVencidos()) {
            eventPublisher.publishEvent(new FielAnonimizadoEvent(fielId));
        }
    }
}
