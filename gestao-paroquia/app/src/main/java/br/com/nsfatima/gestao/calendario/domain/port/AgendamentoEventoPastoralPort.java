package br.com.nsfatima.gestao.calendario.domain.port;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Porta pura de integração pastoral para agendar e cancelar eventos no calendário oficial
 * (com geração/cancelamento automático de reservas de espaços físicos e ativos), sem vazar
 * DTOs de API nem entidades JPA para outros contextos.
 */
public interface AgendamentoEventoPastoralPort {

    /** Categoria semântica simplificada para eventos originados em módulos pastorais. */
    enum CategoriaAgendamentoPastoral {
        FORMATIVO,
        SACRAMENTAL,
        PASTORAL,
        LITURGICO
    }

    /** Desfecho do agendamento no calendário oficial. */
    enum StatusResultadoAgendamento {
        CRIADO,
        PENDENTE_APROVACAO,
        CANCELADO
    }

    /** Comando imutável para criação de evento pastoral no calendário. */
    record CriarEventoPastoralComando(
            String idempotencyKey,
            String titulo,
            String descricao,
            CategoriaAgendamentoPastoral categoria,
            UUID organizacaoResponsavelId,
            UUID localId,
            List<UUID> localIds,
            List<UUID> ativoIds,
            UUID igrejaVinculoId,
            Instant inicioUtc,
            Instant fimUtc,
            String justificativa) {

        public CriarEventoPastoralComando {
            localIds = localIds == null ? List.of() : List.copyOf(localIds);
            ativoIds = ativoIds == null ? List.of() : List.copyOf(ativoIds);
        }
    }

    /** Resultado imutável de agendamento ou cancelamento no calendário oficial. */
    record ResultadoAgendamentoPastoral(
            UUID eventoCalendarioId,
            UUID solicitacaoAprovacaoId,
            StatusResultadoAgendamento status,
            String mensagem) {
    }

    /** Agenda evento no calendário oficial (com criação automática de reservas de locais/ativos). */
    ResultadoAgendamentoPastoral agendar(CriarEventoPastoralComando comando);

    /** Cancela evento previamente agendado no calendário oficial (com cancelamento em cascata das reservas). */
    ResultadoAgendamentoPastoral cancelar(UUID eventoCalendarioId, String motivo);
}
