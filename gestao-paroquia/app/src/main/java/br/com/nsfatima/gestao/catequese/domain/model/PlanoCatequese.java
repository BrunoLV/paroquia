package br.com.nsfatima.gestao.catequese.domain.model;

import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.type.StatusPlanoCatequese;
import java.time.Instant;
import java.util.UUID;

/**
 * Plano paroquial ou comunitário de catequese (Cân. 776 CIC).
 * Mantém idades referenciais orientativas, sem impedir discernimento pastoral.
 */
public record PlanoCatequese(
        UUID id,
        int anoReferencia,
        UUID unidadeTerritorialId,
        String titulo,
        String diretrizDiocesana,
        String objetivosPastorais,
        String planoFormacaoCatequistas,
        String planoEncontrosFamilias,
        int idadeMinimaInfantil,
        int idadeMinimaCrisma,
        int idadeMinimaAdultos,
        StatusPlanoCatequese status,
        String homologadoPor,
        Instant homologadoEmUtc) {

    public PlanoCatequese {
        if (id == null) {
            throw new CatequeseDomainException("ID do plano de catequese é obrigatório.");
        }
        if (anoReferencia < 2000 || anoReferencia > 2100) {
            throw new CatequeseDomainException("Ano de referência do plano inválido.");
        }
        if (titulo == null || titulo.isBlank()) {
            throw new CatequeseDomainException("Título do plano de catequese é obrigatório.");
        }
        if (idadeMinimaInfantil < 4 || idadeMinimaCrisma < 10 || idadeMinimaAdultos < 18) {
            throw new CatequeseDomainException("Idades referenciais mínimas fora do intervalo pastoral válido.");
        }
        if (status == null) {
            status = StatusPlanoCatequese.RASCUNHO;
        }
        titulo = titulo.trim();
    }

    /** Homologa o plano tornando-o vigente (exclusivo Pároco / Bispo Diocesano). */
    public PlanoCatequese homologar(String ator, Instant agoraUtc) {
        if (status == StatusPlanoCatequese.ARQUIVADO) {
            throw new CatequeseDomainException("Plano arquivado não pode ser homologado.");
        }
        return new PlanoCatequese(
                id, anoReferencia, unidadeTerritorialId, titulo, diretrizDiocesana, objetivosPastorais,
                planoFormacaoCatequistas, planoEncontrosFamilias, idadeMinimaInfantil, idadeMinimaCrisma,
                idadeMinimaAdultos, StatusPlanoCatequese.VIGENTE, ator, agoraUtc);
    }

    /** Encerra a vigência do plano. */
    public PlanoCatequese encerrar() {
        return new PlanoCatequese(
                id, anoReferencia, unidadeTerritorialId, titulo, diretrizDiocesana, objetivosPastorais,
                planoFormacaoCatequistas, planoEncontrosFamilias, idadeMinimaInfantil, idadeMinimaCrisma,
                idadeMinimaAdultos, StatusPlanoCatequese.ENCERRADO, homologadoPor, homologadoEmUtc);
    }

    /** Arquiva o plano histórico. */
    public PlanoCatequese arquivar() {
        return new PlanoCatequese(
                id, anoReferencia, unidadeTerritorialId, titulo, diretrizDiocesana, objetivosPastorais,
                planoFormacaoCatequistas, planoEncontrosFamilias, idadeMinimaInfantil, idadeMinimaCrisma,
                idadeMinimaAdultos, StatusPlanoCatequese.ARQUIVADO, homologadoPor, homologadoEmUtc);
    }
}
