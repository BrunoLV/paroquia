package br.com.nsfatima.gestao.fiel.domain.repository;

import br.com.nsfatima.gestao.fiel.domain.model.FielResumo;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * Porta pura de leitura resumida de fiéis (sem documentos civis) para consumo por outros contextos.
 */
public interface ConsultaFielResumoPort {

    Optional<FielResumo> buscarPorId(UUID fielId);

    Map<UUID, FielResumo> buscarPorIds(Collection<UUID> fielIds);

    List<FielResumo> listarAtivosComAniversarioNoMes(int mes);
}
