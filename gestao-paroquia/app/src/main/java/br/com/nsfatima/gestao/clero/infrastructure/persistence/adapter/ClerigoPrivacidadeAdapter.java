package br.com.nsfatima.gestao.clero.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.clero.domain.port.ClerigoPrivacidadePort;
import br.com.nsfatima.gestao.clero.infrastructure.persistence.entity.ClerigoEntity;
import br.com.nsfatima.gestao.clero.infrastructure.persistence.repository.ClerigoJpaRepository;
import br.com.nsfatima.gestao.clero.infrastructure.persistence.repository.SolicitacaoAjusteClericalJpaRepository;
import jakarta.persistence.EntityNotFoundException;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Adaptador JPA da porta {@link ClerigoPrivacidadePort}. */
@Component
public class ClerigoPrivacidadeAdapter implements ClerigoPrivacidadePort {

    private final ClerigoJpaRepository clerigoRepository;
    private final SolicitacaoAjusteClericalJpaRepository ajusteRepository;

    public ClerigoPrivacidadeAdapter(
            ClerigoJpaRepository clerigoRepository,
            SolicitacaoAjusteClericalJpaRepository ajusteRepository) {
        this.clerigoRepository = clerigoRepository;
        this.ajusteRepository = ajusteRepository;
    }

    @Override
    public Optional<PreferenciasClerigoSnapshot> buscarPreferencias(UUID clerigoId) {
        return clerigoRepository.findById(clerigoId).map(this::toSnapshot);
    }

    @Override
    public PreferenciasClerigoSnapshot atualizarPreferencias(
            UUID clerigoId,
            Boolean usoImagemAutorizado,
            Boolean permitirDivulgacaoAniversario) {
        ClerigoEntity clerigo = clerigoRepository.findById(clerigoId)
                .orElseThrow(() -> new EntityNotFoundException("Clérigo não encontrado."));
        if (usoImagemAutorizado != null) {
            clerigo.setUsoImagemAutorizado(usoImagemAutorizado);
        }
        if (permitirDivulgacaoAniversario != null) {
            clerigo.setPermitirDivulgacaoAniversario(permitirDivulgacaoAniversario);
        }
        return toSnapshot(clerigoRepository.save(clerigo));
    }

    @Override
    public List<AjusteClericalResumo> listarAjustes(UUID clerigoId) {
        return ajusteRepository.findByClerigoIdOrderByCriadoEmUtcDesc(clerigoId).stream()
                .map(a -> new AjusteClericalResumo(a.getStatus(), a.getCriadoEmUtc()))
                .toList();
    }

    private PreferenciasClerigoSnapshot toSnapshot(ClerigoEntity e) {
        return new PreferenciasClerigoSnapshot(
                e.getId(),
                e.isTermoConsentimentoAceito(),
                e.isUsoImagemAutorizado(),
                e.isPermitirDivulgacaoAniversario());
    }
}
