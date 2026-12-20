package br.com.nsfatima.gestao.reserva.application.usecase;

import br.com.nsfatima.gestao.calendario.domain.port.ConsultaTituloEventoPort;
import br.com.nsfatima.gestao.iam.domain.port.ConsultaNomeUsuarioPort;
import br.com.nsfatima.gestao.local.domain.port.ConsultaNomeLocalPort;
import br.com.nsfatima.gestao.organizacao.domain.port.ConsultaNomeOrganizacaoPort;
import br.com.nsfatima.gestao.patrimonio.domain.port.ConsultaNomeAtivoPort;
import br.com.nsfatima.gestao.reserva.application.dto.ReservaDetalheDto;
import br.com.nsfatima.gestao.reserva.domain.model.Reserva;
import br.com.nsfatima.gestao.reserva.domain.model.TipoItemReserva;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class EnriquecedorReservaService {

    private final ConsultaNomeLocalPort consultaNomeLocal;
    private final ConsultaNomeAtivoPort consultaNomeAtivo;
    private final ConsultaNomeOrganizacaoPort consultaNomeOrganizacao;
    private final ConsultaNomeUsuarioPort consultaNomeUsuario;
    private final ConsultaTituloEventoPort consultaTituloEvento;

    public EnriquecedorReservaService(
            ConsultaNomeLocalPort consultaNomeLocal,
            ConsultaNomeAtivoPort consultaNomeAtivo,
            ConsultaNomeOrganizacaoPort consultaNomeOrganizacao,
            ConsultaNomeUsuarioPort consultaNomeUsuario,
            ConsultaTituloEventoPort consultaTituloEvento
    ) {
        this.consultaNomeLocal = consultaNomeLocal;
        this.consultaNomeAtivo = consultaNomeAtivo;
        this.consultaNomeOrganizacao = consultaNomeOrganizacao;
        this.consultaNomeUsuario = consultaNomeUsuario;
        this.consultaTituloEvento = consultaTituloEvento;
    }

    @Transactional(readOnly = true)
    public List<ReservaDetalheDto> enriquecer(List<Reserva> reservas) {
        if (reservas == null || reservas.isEmpty()) {
            return Collections.emptyList();
        }
        IdsParaEnriquecimento ids = coletarIds(reservas);
        NomesResolvidos nomes = carregarNomes(ids);
        return reservas.stream().map(reserva -> montarDetalhe(reserva, nomes)).toList();
    }

    private IdsParaEnriquecimento coletarIds(List<Reserva> reservas) {
        Set<UUID> localIds = new HashSet<>();
        Set<UUID> ativoIds = new HashSet<>();
        Set<UUID> orgIds = new HashSet<>();
        Set<UUID> usuarioIds = new HashSet<>();
        Set<UUID> eventoIds = new HashSet<>();
        for (Reserva r : reservas) {
            if (r.getTipoItem() == TipoItemReserva.LOCAL) {
                localIds.add(r.getItemId());
            } else if (r.getTipoItem() == TipoItemReserva.ATIVO) {
                ativoIds.add(r.getItemId());
            }
            adicionarSePresente(orgIds, r.getPastoralMovimentoId());
            adicionarSePresente(usuarioIds, r.getSolicitanteId());
            adicionarSePresente(usuarioIds, r.getAprovadorId());
            adicionarSePresente(usuarioIds, r.getCanceladoPorId());
            adicionarSePresente(eventoIds, r.getEventoId());
        }
        return new IdsParaEnriquecimento(localIds, ativoIds, orgIds, usuarioIds, eventoIds);
    }

    private void adicionarSePresente(Set<UUID> destino, UUID id) {
        if (id != null) {
            destino.add(id);
        }
    }

    private NomesResolvidos carregarNomes(IdsParaEnriquecimento ids) {
        Map<UUID, String> nomesLocais = ids.locais().isEmpty()
                ? Map.of() : consultaNomeLocal.buscarNomesPorIds(ids.locais());
        Map<UUID, String> nomesAtivos = ids.ativos().isEmpty()
                ? Map.of() : consultaNomeAtivo.buscarNomesPorIds(ids.ativos());
        Map<UUID, String> nomesOrgs = ids.organizacoes().isEmpty()
                ? Map.of() : consultaNomeOrganizacao.buscarNomesPorIds(ids.organizacoes());
        Map<UUID, String> nomesUsuarios = ids.usuarios().isEmpty()
                ? Map.of() : consultaNomeUsuario.buscarUsernamesPorIds(ids.usuarios());
        Map<UUID, String> titulosEventos = ids.eventos().isEmpty()
                ? Map.of() : consultaTituloEvento.buscarTitulosPorIds(ids.eventos());
        return new NomesResolvidos(nomesLocais, nomesAtivos, nomesOrgs, nomesUsuarios, titulosEventos);
    }

    private ReservaDetalheDto montarDetalhe(Reserva r, NomesResolvidos nomes) {
        String itemNome = r.getTipoItem() == TipoItemReserva.LOCAL
                ? nomes.locais().getOrDefault(r.getItemId(), "Local " + r.getItemId())
                : nomes.ativos().getOrDefault(r.getItemId(), "Ativo " + r.getItemId());
        return new ReservaDetalheDto(
                r.getId().value(),
                r.getTipoItem(),
                r.getItemId(),
                itemNome,
                r.getIntervalo().dataHoraInicio(),
                r.getIntervalo().dataHoraFim(),
                r.getIntervalo().bufferMinutos(),
                r.getIntervalo().fimComBuffer(),
                r.getDescricao(),
                r.getSolicitanteId(),
                nomes.usuarios().getOrDefault(r.getSolicitanteId(), "Usuário"),
                r.getPastoralMovimentoId(),
                nomes.organizacoes().getOrDefault(r.getPastoralMovimentoId(), "Pastoral"),
                r.getEventoId(),
                r.getEventoId() != null ? nomes.eventos().getOrDefault(r.getEventoId(), "Evento") : null,
                r.getGrupoRecorrenciaId(),
                r.getStatus(),
                r.getAprovadorId(),
                r.getAprovadorId() != null ? nomes.usuarios().get(r.getAprovadorId()) : null,
                r.getAprovadoEm(),
                r.getMotivoCancelamento(),
                r.getCanceladoPorId(),
                r.getCanceladoPorId() != null ? nomes.usuarios().get(r.getCanceladoPorId()) : null,
                r.getCheckAvarias(),
                r.getCreatedAt(),
                r.getUpdatedAt()
        );
    }

    private record IdsParaEnriquecimento(
            Set<UUID> locais, Set<UUID> ativos, Set<UUID> organizacoes, Set<UUID> usuarios, Set<UUID> eventos) {
    }

    private record NomesResolvidos(
            Map<UUID, String> locais, Map<UUID, String> ativos, Map<UUID, String> organizacoes,
            Map<UUID, String> usuarios, Map<UUID, String> eventos) {
    }

    @Transactional(readOnly = true)
    public ReservaDetalheDto enriquecer(Reserva reserva) {
        if (reserva == null) {
            return null;
        }
        List<ReservaDetalheDto> lista = enriquecer(List.of(reserva));
        return lista.isEmpty() ? null : lista.get(0);
    }
}
