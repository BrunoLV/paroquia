package br.com.nsfatima.gestao.clero.domain.port;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Porta pura de leitura/atualização das preferências LGPD e ajustes do clérigo titular. */
public interface ClerigoPrivacidadePort {

    Optional<PreferenciasClerigoSnapshot> buscarPreferencias(UUID clerigoId);

    PreferenciasClerigoSnapshot atualizarPreferencias(
            UUID clerigoId,
            Boolean usoImagemAutorizado,
            Boolean permitirDivulgacaoAniversario);

    List<AjusteClericalResumo> listarAjustes(UUID clerigoId);

    /** Snapshot imutável das preferências LGPD do clérigo. */
    record PreferenciasClerigoSnapshot(
            UUID clerigoId,
            boolean termoAceito,
            boolean usoImagemAutorizado,
            boolean permitirDivulgacaoAniversario) {
    }

    /** Resumo de solicitação de ajuste clerical para exportação de portabilidade. */
    record AjusteClericalResumo(String status, Instant solicitadoEmUtc) {
    }
}
