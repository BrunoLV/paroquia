package br.com.nsfatima.gestao.governanca.domain.port;

import br.com.nsfatima.gestao.governanca.domain.model.RipdAvaliacao;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Porta de persistência pura para avaliações RIPD (Art. 38 LGPD). */
public interface RipdAvaliacaoRepository {

    List<RipdAvaliacao> listarTodas();

    Optional<RipdAvaliacao> buscarPorId(UUID id);

    RipdAvaliacao salvar(RipdAvaliacao avaliacao);
}
