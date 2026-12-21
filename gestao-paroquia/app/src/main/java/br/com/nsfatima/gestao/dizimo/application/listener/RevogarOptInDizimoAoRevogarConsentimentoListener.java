package br.com.nsfatima.gestao.dizimo.application.listener;

import br.com.nsfatima.gestao.dizimo.domain.port.DizimistaRepository;
import br.com.nsfatima.gestao.support.application.port.out.AuditoriaPort;
import br.com.nsfatima.gestao.support.domain.event.ConsentimentoRevogadoEvent;
import br.com.nsfatima.gestao.support.domain.model.TipoTitularLgpd;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Sincroniza a revogação de consentimento geral do portal com os opt-ins opcionais de Dízimo
 * (intenção de aniversário e participação em sorteio — LGPD Art. 8º, § 5º).
 */
@Component
public class RevogarOptInDizimoAoRevogarConsentimentoListener {

    private final DizimistaRepository dizimistaRepository;
    private final AuditoriaPort auditoria;

    public RevogarOptInDizimoAoRevogarConsentimentoListener(
            DizimistaRepository dizimistaRepository,
            AuditoriaPort auditoria) {
        this.dizimistaRepository = dizimistaRepository;
        this.auditoria = auditoria;
    }

    @EventListener
    @Transactional
    public void onConsentimentoRevogado(ConsentimentoRevogadoEvent event) {
        if (event.tipoTitular() != TipoTitularLgpd.FIEL) {
            return;
        }
        dizimistaRepository.buscarPorFielId(event.titularId()).ifPresent(dizimista -> {
            dizimista.revogarOptInsSecundarios();
            dizimistaRepository.salvar(dizimista);
            auditoria.log("portal-consentimento", "REVOGACAO_OPTIN_DIZIMO",
                    "dizimista:" + dizimista.getId().value(), "SUCESSO");
        });
    }
}
