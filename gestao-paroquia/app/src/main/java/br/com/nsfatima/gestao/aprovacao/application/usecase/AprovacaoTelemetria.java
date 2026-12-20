package br.com.nsfatima.gestao.aprovacao.application.usecase;

import br.com.nsfatima.gestao.aprovacao.application.port.out.AprovacaoMetricsPublisher;
import br.com.nsfatima.gestao.aprovacao.domain.model.Aprovacao;
import br.com.nsfatima.gestao.aprovacao.domain.model.AprovacaoStatus;
import br.com.nsfatima.gestao.calendario.domain.type.TipoSolicitacaoInput;

import java.time.Duration;
import java.time.Instant;

/** Publica métricas e latências do ciclo de decisão/execução de aprovações sem acoplamento a JPA. */
final class AprovacaoTelemetria {

    private AprovacaoTelemetria() {
    }

    static void registrarDecisao(
            AprovacaoMetricsPublisher publisher, Aprovacao aprovacao, AprovacaoStatus status, String fluxo) {
        if (publisher == null) {
            return;
        }
        String tipoNome = aprovacao.getTipoSolicitacao() == null ? "UNKNOWN" : aprovacao.getTipoSolicitacao();
        publisher.publishAprovacaoFlow(tipoNome, fluxo);
        publisher.recordRejeicao(tipoNome);
        if (aprovacao.getCriadoEmUtc() != null && aprovacao.getDecididoEmUtc() != null) {
            publisher.publishAprovacaoDecisionLatency(
                    tipoNome, status.name(),
                    Duration.between(aprovacao.getCriadoEmUtc(), aprovacao.getDecididoEmUtc()));
        }
    }

    static void registrarExecucao(
            AprovacaoMetricsPublisher publisher, Aprovacao aprovacao, TipoSolicitacaoInput tipo, Instant executedAt) {
        if (publisher == null) {
            return;
        }
        publisher.publishAprovacaoFlow(tipo.name(), "EXECUTED");
        publisher.recordAprovacao(tipo.name());
        if (tipo == TipoSolicitacaoInput.CANCELAMENTO) {
            publisher.recordDelecao("EVENTO", "APROVACAO");
        } else if (tipo == TipoSolicitacaoInput.EDICAO_EVENTO || tipo == TipoSolicitacaoInput.ALTERACAO_HORARIO) {
            publisher.recordEdicao("EVENTO", "APROVACAO");
        }
        if (aprovacao.getCriadoEmUtc() != null && aprovacao.getDecididoEmUtc() != null) {
            publisher.publishAprovacaoDecisionLatency(tipo.name(), AprovacaoStatus.APROVADA.name(),
                    Duration.between(aprovacao.getCriadoEmUtc(), aprovacao.getDecididoEmUtc()));
        }
        if (aprovacao.getDecididoEmUtc() != null) {
            publisher.publishAprovacaoExecutionLatency(
                    tipo.name(), Duration.between(aprovacao.getDecididoEmUtc(), executedAt));
        }
        if (aprovacao.getCriadoEmUtc() != null) {
            publisher.publishAprovacaoTotalLatency(
                    tipo.name(), Duration.between(aprovacao.getCriadoEmUtc(), executedAt));
        }
    }
}
