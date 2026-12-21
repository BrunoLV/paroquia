package br.com.nsfatima.gestao.governanca.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.governanca.domain.model.TipoTitularConsentimento;
import br.com.nsfatima.gestao.governanca.infrastructure.persistence.repository.HistoricoConsentimentoJpaRepository;
import br.com.nsfatima.gestao.support.application.port.out.ProvedorPortabilidadeTitularPort;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Anexa a trilha imutável de consentimentos do próprio titular à portabilidade (LGPD Art. 18, V). */
@Component
public class PortabilidadeConsentimentoAdapter implements ProvedorPortabilidadeTitularPort {

    private final HistoricoConsentimentoJpaRepository historicoRepository;

    public PortabilidadeConsentimentoAdapter(HistoricoConsentimentoJpaRepository historicoRepository) {
        this.historicoRepository = historicoRepository;
    }

    @Override
    public String chave() {
        return "historicoConsentimentos";
    }

    @Override
    public Object exportarParaFiel(UUID fielId) {
        return exportar(TipoTitularConsentimento.FIEL, fielId);
    }

    @Override
    public Object exportarParaClerigo(UUID clerigoId) {
        return exportar(TipoTitularConsentimento.CLERIGO, clerigoId);
    }

    private List<ConsentimentoPortabilidadeDto> exportar(TipoTitularConsentimento tipo, UUID titularId) {
        List<ConsentimentoPortabilidadeDto> itens = historicoRepository
                .findByTitularTipoAndTitularIdOrderByCriadoEmUtcDesc(tipo, titularId).stream()
                .map(h -> new ConsentimentoPortabilidadeDto(
                        h.getTipoEvento().name(),
                        h.getCanal(),
                        h.getMetodoAutenticacao(),
                        h.getTermoVersao(),
                        h.isTermoAceito(),
                        h.isUsoImagemAutorizado(),
                        h.isPermitirDivulgacaoAniversario(),
                        h.getCriadoEmUtc()))
                .toList();
        return itens.isEmpty() ? null : itens;
    }

    /** Projeção do histórico de consentimentos sem metadados técnicos de rede. */
    public record ConsentimentoPortabilidadeDto(
            String tipoEvento,
            String canal,
            String metodoAutenticacao,
            String termoVersao,
            boolean termoAceito,
            boolean usoImagemAutorizado,
            boolean permitirDivulgacaoAniversario,
            Instant registradoEmUtc) {
    }
}
