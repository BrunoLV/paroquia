package br.com.nsfatima.gestao.fiel.domain.repository;

import java.util.UUID;

/** Porta pura de atualização das preferências secundárias de privacidade do titular (Art. 8º, § 5º LGPD). */
public interface PreferenciasPrivacidadeFielPort {

    void atualizarPreferencias(
            UUID fielId,
            Boolean usoImagemAutorizado,
            Boolean permitirDivulgacaoAniversario);
}
