package br.com.nsfatima.gestao.observabilidade.domain.port;

import br.com.nsfatima.gestao.observabilidade.domain.model.AuditoriaOperacaoRegistro;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Porta de saída pura para persistência e consulta da trilha de auditoria em {@code observabilidade}.
 */
public interface AuditoriaOperacaoRepositoryPort {

    /** Parâmetros de filtro para consulta cronológica da trilha de auditoria. */
    record FiltroTrilha(
            UUID organizacaoId,
            Instant inicio,
            Instant fim,
            String ator,
            String acao,
            String resultado,
            String correlationId) {
    }

    /** Persiste um novo registro auditável. */
    void salvar(AuditoriaOperacaoRegistro registro);

    /** Busca registros da trilha de auditoria conforme os filtros informados. */
    List<AuditoriaOperacaoRegistro> buscarTrilha(FiltroTrilha filtro);
}
