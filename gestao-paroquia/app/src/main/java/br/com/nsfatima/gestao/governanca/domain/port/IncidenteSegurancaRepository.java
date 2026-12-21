package br.com.nsfatima.gestao.governanca.domain.port;

import br.com.nsfatima.gestao.governanca.domain.model.IncidenteSeguranca;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

/** Porta de persistência pura para {@link IncidenteSeguranca}. */
public interface IncidenteSegurancaRepository {

    Optional<IncidentePersistido> buscarPorId(UUID id);

    IncidentePersistido salvar(IncidenteSeguranca incidente);

    /** Snapshot imutável de um incidente persistido com seu carimbo de criação. */
    record IncidentePersistido(IncidenteSeguranca incidente, Instant criadoEmUtc) {
    }
}
