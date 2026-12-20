package br.com.nsfatima.gestao.fiel.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.fiel.domain.repository.PreferenciasPrivacidadeFielPort;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.repository.FielJpaRepository;
import java.util.UUID;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Adaptador JPA de {@link PreferenciasPrivacidadeFielPort}. */
@Component
public class PreferenciasPrivacidadeFielAdapter implements PreferenciasPrivacidadeFielPort {

    private final FielJpaRepository fielRepository;

    public PreferenciasPrivacidadeFielAdapter(FielJpaRepository fielRepository) {
        this.fielRepository = fielRepository;
    }

    @Override
    @Transactional
    public void atualizarPreferencias(
            UUID fielId,
            Boolean usoImagemAutorizado,
            Boolean permitirDivulgacaoAniversario) {
        var fiel = fielRepository.findById(fielId)
                .orElseThrow(() -> new IllegalArgumentException("Fiel não encontrado."));
        if (usoImagemAutorizado != null) {
            fiel.setUsoImagemAutorizado(usoImagemAutorizado);
        }
        if (permitirDivulgacaoAniversario != null) {
            fiel.setPermitirDivulgacaoAniversario(permitirDivulgacaoAniversario);
        }
        fielRepository.save(fiel);
    }
}
