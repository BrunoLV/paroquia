package br.com.nsfatima.gestao.catequese.domain.model;

import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import java.time.LocalDate;
import java.util.UUID;

/** Registro canônico de Ministro Catequista instituído (Motu Proprio Antiquum Ministerium — Cân. 230 §1). */
public record MinistroCatequista(
        UUID id,
        UUID fielId,
        LocalDate dataInstituicao,
        String dioceseInstituicao,
        String referenciaDecreto,
        LocalDate termoProtecaoMenoresEm,
        LocalDate termoProtecaoMenoresValidoAte,
        boolean ativo) {

    public MinistroCatequista {
        if (id == null || fielId == null) {
            throw new CatequeseDomainException("Identificadores do ministro catequista e do fiel são obrigatórios.");
        }
        if (dataInstituicao == null) {
            throw new CatequeseDomainException("Data de instituição ministerial é obrigatória.");
        }
        if (dioceseInstituicao == null || dioceseInstituicao.isBlank()) {
            throw new CatequeseDomainException("Diocese de instituição é obrigatória.");
        }
        if (termoProtecaoMenoresValidoAte != null
                && (termoProtecaoMenoresEm == null || !termoProtecaoMenoresValidoAte.isAfter(termoProtecaoMenoresEm))) {
            throw new CatequeseDomainException(
                    "A validade do termo de proteção de menores deve ser posterior à data de assinatura.");
        }
        dioceseInstituicao = dioceseInstituicao.trim();
    }

    /** Indica se o termo de proteção de menores está vigente na data informada. */
    public boolean termoVigenteEm(LocalDate data) {
        return termoProtecaoMenoresEm != null
                && (termoProtecaoMenoresValidoAte == null || !termoProtecaoMenoresValidoAte.isBefore(data));
    }

    /** Desativa o exercício ministerial do registro. */
    public MinistroCatequista desativar() {
        return new MinistroCatequista(
                id, fielId, dataInstituicao, dioceseInstituicao, referenciaDecreto,
                termoProtecaoMenoresEm, termoProtecaoMenoresValidoAte, false);
    }
}
