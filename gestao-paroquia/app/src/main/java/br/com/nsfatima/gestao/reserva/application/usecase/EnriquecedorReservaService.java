package br.com.nsfatima.gestao.reserva.application.usecase;

import br.com.nsfatima.gestao.calendario.infrastructure.persistence.entity.EventoEntity;
import br.com.nsfatima.gestao.calendario.infrastructure.persistence.repository.EventoJpaRepository;
import br.com.nsfatima.gestao.iam.infrastructure.persistence.entity.UsuarioEntity;
import br.com.nsfatima.gestao.iam.infrastructure.persistence.repository.UsuarioJpaRepository;
import br.com.nsfatima.gestao.local.infrastructure.persistence.entity.LocalEntity;
import br.com.nsfatima.gestao.local.infrastructure.persistence.repository.LocalJpaRepository;
import br.com.nsfatima.gestao.organizacao.infrastructure.persistence.entity.OrganizacaoEntity;
import br.com.nsfatima.gestao.organizacao.infrastructure.persistence.repository.OrganizacaoJpaRepository;
import br.com.nsfatima.gestao.patrimonio.infrastructure.persistence.entity.AtivoPatrimonialEntity;
import br.com.nsfatima.gestao.patrimonio.infrastructure.persistence.repository.AtivoPatrimonialJpaRepository;
import br.com.nsfatima.gestao.reserva.application.dto.ReservaDetalheDto;
import br.com.nsfatima.gestao.reserva.domain.model.Reserva;
import br.com.nsfatima.gestao.reserva.domain.model.TipoItemReserva;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class EnriquecedorReservaService {

    private final LocalJpaRepository localRepository;
    private final AtivoPatrimonialJpaRepository ativoRepository;
    private final OrganizacaoJpaRepository organizacaoRepository;
    private final UsuarioJpaRepository usuarioRepository;
    private final EventoJpaRepository eventoRepository;

    public EnriquecedorReservaService(
            LocalJpaRepository localRepository,
            AtivoPatrimonialJpaRepository ativoRepository,
            OrganizacaoJpaRepository organizacaoRepository,
            UsuarioJpaRepository usuarioRepository,
            EventoJpaRepository eventoRepository
    ) {
        this.localRepository = localRepository;
        this.ativoRepository = ativoRepository;
        this.organizacaoRepository = organizacaoRepository;
        this.usuarioRepository = usuarioRepository;
        this.eventoRepository = eventoRepository;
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
        Map<UUID, String> nomesLocais = new HashMap<>();
        if (!ids.locais().isEmpty()) {
            for (LocalEntity e : localRepository.findAllById(ids.locais())) {
                nomesLocais.put(e.getId(), e.getNome());
            }
        }
        Map<UUID, String> nomesAtivos = new HashMap<>();
        if (!ids.ativos().isEmpty()) {
            for (AtivoPatrimonialEntity e : ativoRepository.findAllById(ids.ativos())) {
                nomesAtivos.put(e.getId(), e.getNome());
            }
        }
        Map<UUID, String> nomesOrgs = new HashMap<>();
        if (!ids.organizacoes().isEmpty()) {
            for (OrganizacaoEntity e : organizacaoRepository.findAllById(ids.organizacoes())) {
                nomesOrgs.put(e.getId(), e.getNome());
            }
        }
        Map<UUID, String> nomesUsuarios = new HashMap<>();
        if (!ids.usuarios().isEmpty()) {
            for (UsuarioEntity e : usuarioRepository.findAllById(ids.usuarios())) {
                nomesUsuarios.put(e.getId(), e.getUsername());
            }
        }
        Map<UUID, String> titulosEventos = new HashMap<>();
        if (!ids.eventos().isEmpty()) {
            for (EventoEntity e : eventoRepository.findAllById(ids.eventos())) {
                titulosEventos.put(e.getId(), e.getTitulo());
            }
        }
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
