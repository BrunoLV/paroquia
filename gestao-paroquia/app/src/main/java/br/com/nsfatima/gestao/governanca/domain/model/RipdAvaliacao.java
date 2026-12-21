package br.com.nsfatima.gestao.governanca.domain.model;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

/** Modelo de domínio puro do Relatório de Impacto à Proteção de Dados (RIPD — Art. 38 LGPD). */
public record RipdAvaliacao(
        UUID id,
        String codigo,
        String titulo,
        String processoRelacionado,
        String dadosSensiveisEnvolvidos,
        boolean envolveMenores,
        NivelRiscoRipd nivelRisco,
        String riscosIdentificados,
        String medidasMitigacao,
        String parecerDpo,
        StatusRipd status,
        Instant revisadoEmUtc) {

    public RipdAvaliacao {
        Objects.requireNonNull(id, "Identificador do RIPD é obrigatório.");
        Objects.requireNonNull(nivelRisco, "Nível de risco é obrigatório.");
        Objects.requireNonNull(status, "Status do RIPD é obrigatório.");
        codigo = exigir(codigo, "Código do RIPD é obrigatório.");
        titulo = exigir(titulo, "Título do RIPD é obrigatório.");
        processoRelacionado = exigir(processoRelacionado, "Processo relacionado é obrigatório.");
        dadosSensiveisEnvolvidos = exigir(dadosSensiveisEnvolvidos, "Descrição dos dados sensíveis é obrigatória.");
        riscosIdentificados = exigir(riscosIdentificados, "Riscos identificados são obrigatórios.");
        medidasMitigacao = exigir(medidasMitigacao, "Medidas de mitigação são obrigatórias.");
        parecerDpo = parecerDpo == null || parecerDpo.isBlank() ? null : parecerDpo.trim();
    }

    private static String exigir(String valor, String msg) {
        if (valor == null || valor.isBlank()) {
            throw new IllegalArgumentException(msg);
        }
        return valor.trim();
    }
}
