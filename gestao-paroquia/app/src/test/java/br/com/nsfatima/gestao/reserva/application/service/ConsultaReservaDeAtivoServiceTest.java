package br.com.nsfatima.gestao.reserva.application.service;

import br.com.nsfatima.gestao.iam.domain.port.ConsultaNomeUsuarioPort;
import br.com.nsfatima.gestao.reserva.domain.model.IntervaloReserva;
import br.com.nsfatima.gestao.reserva.domain.model.Reserva;
import br.com.nsfatima.gestao.reserva.domain.model.ReservaId;
import br.com.nsfatima.gestao.reserva.domain.model.StatusReserva;
import br.com.nsfatima.gestao.reserva.domain.model.TipoItemReserva;
import br.com.nsfatima.gestao.reserva.domain.repository.ReservaRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ConsultaReservaDeAtivoServiceTest {

    @Mock private ReservaRepository reservaRepository;
    @Mock private ConsultaNomeUsuarioPort consultaNomeUsuario;

    private ConsultaReservaDeAtivoService service() {
        return new ConsultaReservaDeAtivoService(reservaRepository, consultaNomeUsuario);
    }

    @Test
    void temReservaAtivaAgoraDelegaAoRepositorio() {
        UUID ativoId = UUID.randomUUID();
        when(reservaRepository.existeReservaAtivaNoInstante(eq(ativoId), any())).thenReturn(true);
        assertThat(service().temReservaAtivaAgora(ativoId)).isTrue();
    }

    @Test
    void reservasImpeditivasResolveNomeDoSolicitante() {
        UUID ativoId = UUID.randomUUID();
        UUID solicitante = UUID.randomUUID();
        Instant ini = Instant.now();
        Instant fim = ini.plus(2, ChronoUnit.DAYS);

        Reserva r = Reserva.criar(
                ReservaId.gerar(), TipoItemReserva.ATIVO, ativoId,
                new IntervaloReserva(ini, fim, 30), "Missa",
                solicitante, UUID.randomUUID(), null, null, StatusReserva.CONFIRMADA, ini);
        when(reservaRepository.findImpeditivasParaManutencao(ativoId, ini, fim)).thenReturn(List.of(r));
        when(consultaNomeUsuario.buscarUsernamesPorIds(Set.of(solicitante)))
                .thenReturn(Map.of(solicitante, "maria.souza"));

        List<ReservaImpeditivaView> views = service().reservasImpeditivas(ativoId, ini, fim);

        assertThat(views).hasSize(1);
        assertThat(views.get(0).solicitanteNome()).isEqualTo("maria.souza");
        assertThat(views.get(0).status()).isEqualTo("CONFIRMADA");
    }
}
