package br.com.nsfatima.gestao.governanca.domain.port;

import br.com.nsfatima.gestao.governanca.domain.model.RopaOperacao;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Porta de persistência pura para o inventário ROPA (Art. 37 LGPD). */
public interface RopaOperacaoRepository {

    List<RopaOperacao> listarTodas();

    Optional<RopaOperacao> buscarPorId(UUID id);

    RopaOperacao salvar(RopaOperacao operacao);
}
