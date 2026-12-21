package br.com.nsfatima.gestao.fiel.api.v1.dto;

import java.time.Instant;

public record ConsentimentoLgpdDto(
        Boolean termoConsentimentoAceito,
        Instant dataHoraConsentimentoUtc,
        String ipConsentimento,
        String versaoTermoConsentimento,
        Boolean usoImagemAutorizado,
        Boolean permitirDivulgacaoAniversario,
        String responsavelMenorNome,
        String responsavelMenorCpf
) {
    public ConsentimentoLgpdDto(
            Boolean termoConsentimentoAceito,
            Instant dataHoraConsentimentoUtc,
            String ipConsentimento,
            String versaoTermoConsentimento,
            Boolean usoImagemAutorizado,
            Boolean permitirDivulgacaoAniversario) {
        this(termoConsentimentoAceito, dataHoraConsentimentoUtc, ipConsentimento,
                versaoTermoConsentimento, usoImagemAutorizado, permitirDivulgacaoAniversario, null, null);
    }
}
