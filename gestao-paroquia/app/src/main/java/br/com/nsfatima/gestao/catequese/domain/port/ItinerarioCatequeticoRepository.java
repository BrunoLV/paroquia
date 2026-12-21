package br.com.nsfatima.gestao.catequese.domain.port;

import br.com.nsfatima.gestao.catequese.domain.model.ItinerarioCatequetico;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Porta de persistência para {@link ItinerarioCatequetico} e seus agregados filhos. */
public interface ItinerarioCatequeticoRepository {
    ItinerarioCatequetico salvar(ItinerarioCatequetico itinerario);

    Optional<ItinerarioCatequetico> buscarPorId(UUID id);

    List<ItinerarioCatequetico> listarTodos();

    boolean existePorCodigo(String codigo);
}
