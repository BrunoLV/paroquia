package br.com.nsfatima.gestao.calendario.infrastructure.acl;

import br.com.nsfatima.gestao.calendario.api.v1.dto.evento.CancelamentoPendenteResponse;
import br.com.nsfatima.gestao.calendario.api.v1.dto.evento.CancelarEventoRequest;
import br.com.nsfatima.gestao.calendario.api.v1.dto.evento.CriarEventoRequest;
import br.com.nsfatima.gestao.calendario.api.v1.dto.evento.EventoAprovacaoPendenteResponse;
import br.com.nsfatima.gestao.calendario.api.v1.dto.evento.EventoCanceladoResponse;
import br.com.nsfatima.gestao.calendario.api.v1.dto.evento.EventoResponse;
import br.com.nsfatima.gestao.calendario.api.v1.dto.evento.ResultadoOperacaoEvento;
import br.com.nsfatima.gestao.calendario.application.usecase.evento.CancelarEventoUseCase;
import br.com.nsfatima.gestao.calendario.application.usecase.evento.CriarEventoUseCase;
import br.com.nsfatima.gestao.calendario.domain.port.AgendamentoEventoPastoralPort;
import br.com.nsfatima.gestao.calendario.domain.type.CategoriaEvento;
import br.com.nsfatima.gestao.calendario.domain.type.EventoStatusInput;
import br.com.nsfatima.gestao.calendario.domain.type.FormatoEvento;
import br.com.nsfatima.gestao.calendario.domain.type.TipoHorarioEvento;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Component;

/**
 * Adaptador ACL que expõe criação e cancelamento de eventos do calendário oficial para módulos
 * pastorais (como {@code catequese}) sem acoplar seus casos de uso a DTOs da API de calendário.
 */
@Component
public class AgendamentoEventoPastoralAdapter implements AgendamentoEventoPastoralPort {

    private final CriarEventoUseCase criarEventoUseCase;
    private final CancelarEventoUseCase cancelarEventoUseCase;

    public AgendamentoEventoPastoralAdapter(
            CriarEventoUseCase criarEventoUseCase,
            CancelarEventoUseCase cancelarEventoUseCase) {
        this.criarEventoUseCase = criarEventoUseCase;
        this.cancelarEventoUseCase = cancelarEventoUseCase;
    }

    @Override
    public ResultadoAgendamentoPastoral agendar(CriarEventoPastoralComando comando) {
        FormatoEvento formato = comando.localId() != null || !comando.localIds().isEmpty()
                ? FormatoEvento.PRESENCIAL
                : FormatoEvento.ONLINE;
        CriarEventoRequest request = new CriarEventoRequest(
                comando.titulo(),
                comando.descricao(),
                mapearCategoria(comando.categoria()),
                comando.organizacaoResponsavelId(),
                null,
                comando.localId(),
                comando.localIds(),
                comando.igrejaVinculoId(),
                comando.inicioUtc(),
                comando.fimUtc(),
                EventoStatusInput.CONFIRMADO,
                comando.justificativa(),
                List.of(),
                false,
                comando.ativoIds(),
                null,
                false,
                TipoHorarioEvento.PERSONALIZADO,
                formato,
                List.of());

        ResultadoOperacaoEvento resultado = criarEventoUseCase.execute(comando.idempotencyKey(), request);
        return switch (resultado) {
            case ResultadoOperacaoEvento.Sucesso sucesso when sucesso.resposta() instanceof EventoResponse ev ->
                    new ResultadoAgendamentoPastoral(
                            ev.id(), null, StatusResultadoAgendamento.CRIADO, "Evento criado no calendário oficial.");
            case ResultadoOperacaoEvento.Pendente pendente
                    when pendente.resposta() instanceof EventoAprovacaoPendenteResponse pend ->
                    new ResultadoAgendamentoPastoral(
                            null,
                            pend.solicitacaoAprovacaoId(),
                            StatusResultadoAgendamento.PENDENTE_APROVACAO,
                            pend.mensagem());
            default -> new ResultadoAgendamentoPastoral(
                    null, null, StatusResultadoAgendamento.PENDENTE_APROVACAO, "Solicitação registrada.");
        };
    }

    @Override
    public ResultadoAgendamentoPastoral cancelar(UUID eventoCalendarioId, String motivo) {
        String justificativa = motivo == null || motivo.isBlank()
                ? "Cancelamento de atividade pastoral vinculada."
                : motivo.trim();
        ResultadoOperacaoEvento resultado = cancelarEventoUseCase.execute(
                eventoCalendarioId, new CancelarEventoRequest(justificativa));
        return switch (resultado) {
            case ResultadoOperacaoEvento.Sucesso sucesso
                    when sucesso.resposta() instanceof EventoCanceladoResponse canc ->
                    new ResultadoAgendamentoPastoral(
                            canc.id(), null, StatusResultadoAgendamento.CANCELADO, "Evento cancelado no calendário.");
            case ResultadoOperacaoEvento.Pendente pendente
                    when pendente.resposta() instanceof CancelamentoPendenteResponse pend ->
                    new ResultadoAgendamentoPastoral(
                            pend.eventoId(),
                            pend.solicitacaoAprovacaoId(),
                            StatusResultadoAgendamento.PENDENTE_APROVACAO,
                            pend.mensagem());
            default -> new ResultadoAgendamentoPastoral(
                    eventoCalendarioId, null, StatusResultadoAgendamento.CANCELADO, "Cancelamento processado.");
        };
    }

    private static CategoriaEvento mapearCategoria(CategoriaAgendamentoPastoral categoria) {
        if (categoria == null) {
            return CategoriaEvento.FORMATIVO;
        }
        return switch (categoria) {
            case FORMATIVO -> CategoriaEvento.FORMATIVO;
            case SACRAMENTAL -> CategoriaEvento.SACRAMENTAL;
            case PASTORAL -> CategoriaEvento.PASTORAL;
            case LITURGICO -> CategoriaEvento.LITURGICO;
        };
    }
}
