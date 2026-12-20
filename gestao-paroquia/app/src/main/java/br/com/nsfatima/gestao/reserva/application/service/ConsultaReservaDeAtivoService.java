package br.com.nsfatima.gestao.reserva.application.service;

import br.com.nsfatima.gestao.iam.domain.port.ConsultaNomeUsuarioPort;
import br.com.nsfatima.gestao.reserva.domain.model.Reserva;
import br.com.nsfatima.gestao.reserva.domain.repository.ReservaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * API pública do módulo de Reservas para o contexto de patrimônio: responde às três perguntas que
 * patrimônio precisa fazer sobre as reservas de um ativo, sem expor o agregado {@code Reserva}.
 */
@Service
public class ConsultaReservaDeAtivoService {

    private final ReservaRepository reservaRepository;
    private final ConsultaNomeUsuarioPort consultaNomeUsuario;

    public ConsultaReservaDeAtivoService(ReservaRepository reservaRepository,
                                         ConsultaNomeUsuarioPort consultaNomeUsuario) {
        this.reservaRepository = reservaRepository;
        this.consultaNomeUsuario = consultaNomeUsuario;
    }

    @Transactional(readOnly = true)
    public boolean temReservaAtivaAgora(UUID ativoId) {
        return reservaRepository.existeReservaAtivaNoInstante(ativoId, Instant.now());
    }

    @Transactional(readOnly = true)
    public boolean temReservaFuturaImpeditiva(UUID ativoId) {
        return reservaRepository.existeReservaFuturaImpeditiva(ativoId, Instant.now());
    }

    @Transactional(readOnly = true)
    public List<ReservaImpeditivaView> reservasImpeditivas(UUID ativoId, Instant inicio, Instant fim) {
        List<Reserva> reservas = reservaRepository.findImpeditivasParaManutencao(ativoId, inicio, fim);
        Map<UUID, String> nomes = resolverNomesSolicitantes(reservas);
        return reservas.stream()
                .map(r -> new ReservaImpeditivaView(
                        r.getId().value(),
                        r.getDescricao(),
                        r.getIntervalo().dataHoraInicio(),
                        r.getIntervalo().dataHoraFim(),
                        r.getStatus().name(),
                        nomes.getOrDefault(r.getSolicitanteId(), "Solicitante " + r.getSolicitanteId())))
                .toList();
    }

    private Map<UUID, String> resolverNomesSolicitantes(List<Reserva> reservas) {
        Set<UUID> ids = reservas.stream()
                .map(Reserva::getSolicitanteId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        return ids.isEmpty() ? Map.of() : consultaNomeUsuario.buscarUsernamesPorIds(ids);
    }
}
