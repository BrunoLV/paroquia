package br.com.nsfatima.gestao.reserva.domain.policy;

import br.com.nsfatima.gestao.reserva.domain.exception.ReservaNaoAutorizadaException;
import br.com.nsfatima.gestao.reserva.domain.model.Reserva;
import br.com.nsfatima.gestao.reserva.domain.model.StatusReserva;
import br.com.nsfatima.gestao.reserva.domain.service.ReservaAuthorizationService.UsuarioActor;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

/**
 * Política pura de autorização e alçada de aprovação de reservas.
 */
public final class ReservaAutorizacaoPolicy {

    private static final String OPERADOR_OBRIGATORIO = "Operador é obrigatório.";
    private static final String RESERVA_OBRIGATORIA = "Reserva é obrigatória.";

    /** Resolve o status inicial da reserva conforme a alçada do solicitante. */
    public StatusReserva resolveStatusInicial(UsuarioActor solicitante, UUID pastoralMovimentoId) {
        Objects.requireNonNull(solicitante, "Solicitante é obrigatório.");
        if (solicitante.isAdminOuParoco() || solicitante.isCoordenadorDaOrganizacao(pastoralMovimentoId)) {
            return StatusReserva.CONFIRMADA;
        }
        return StatusReserva.PENDENTE;
    }

    /** Garante alçada para aprovar ou recusar a reserva. */
    public void assertAutorizacaoAprovacao(UsuarioActor operador, Reserva reserva) {
        Objects.requireNonNull(operador, OPERADOR_OBRIGATORIO);
        Objects.requireNonNull(reserva, RESERVA_OBRIGATORIA);

        if (operador.isAdminOuParoco()) {
            return;
        }

        if (operador.isCoordenadorDaOrganizacao(reserva.getPastoralMovimentoId())) {
            return;
        }

        throw new ReservaNaoAutorizadaException(
                "Apenas administradores, o pároco ou o coordenador da respectiva pastoral podem "
                        + "aprovar/recusar esta reserva.");
    }

    /** Garante alçada para cancelar a reserva. */
    public void assertAutorizacaoCancelamento(UsuarioActor operador, Reserva reserva, Instant agora) {
        Objects.requireNonNull(operador, OPERADOR_OBRIGATORIO);
        Objects.requireNonNull(reserva, RESERVA_OBRIGATORIA);

        if (operador.isAdminOuParoco()) {
            return;
        }

        if (operador.isCoordenadorDaOrganizacao(reserva.getPastoralMovimentoId())) {
            return;
        }

        if (Objects.equals(operador.id(), reserva.getSolicitanteId())) {
            if (reserva.getIntervalo().dataHoraInicio().isBefore(agora)) {
                throw new ReservaNaoAutorizadaException("O solicitante só pode cancelar reservas com data futura.");
            }
            return;
        }

        throw new ReservaNaoAutorizadaException("Você não possui permissão para cancelar esta reserva.");
    }

    /** Garante alçada para finalizar o uso da reserva. */
    public void assertAutorizacaoFinalizacao(UsuarioActor operador, Reserva reserva) {
        exigirSolicitanteCoordenadorOuAdministracao(operador, reserva,
                "Apenas quem solicitou a reserva, o coordenador da pastoral ou a administração "
                        + "podem finalizar o uso.");
    }

    /** Garante alçada para registrar retirada ou devolução do ativo reservado. */
    public void assertAutorizacaoCustodia(UsuarioActor operador, Reserva reserva) {
        exigirSolicitanteCoordenadorOuAdministracao(operador, reserva,
                "Apenas quem solicitou a reserva, o coordenador da pastoral ou a administração "
                        + "podem registrar a retirada ou a devolução do ativo.");
    }

    private void exigirSolicitanteCoordenadorOuAdministracao(
            UsuarioActor operador, Reserva reserva, String mensagemNegacao) {
        Objects.requireNonNull(operador, OPERADOR_OBRIGATORIO);
        Objects.requireNonNull(reserva, RESERVA_OBRIGATORIA);

        boolean autorizado = operador.isAdminOuParoco()
                || operador.isCoordenadorDaOrganizacao(reserva.getPastoralMovimentoId())
                || Objects.equals(operador.id(), reserva.getSolicitanteId());
        if (!autorizado) {
            throw new ReservaNaoAutorizadaException(mensagemNegacao);
        }
    }
}
