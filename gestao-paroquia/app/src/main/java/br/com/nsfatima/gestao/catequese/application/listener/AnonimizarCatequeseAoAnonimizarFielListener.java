package br.com.nsfatima.gestao.catequese.application.listener;

import br.com.nsfatima.gestao.catequese.domain.model.InscricaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.port.InscricaoCatequeseRepository;
import br.com.nsfatima.gestao.catequese.domain.port.MinistroCatequistaRepository;
import br.com.nsfatima.gestao.support.domain.event.FielAnonimizadoEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Reage à anonimização irreversível de um fiel (LGPD Art. 16), limpando dados pessoais sensíveis
 * nas inscrições catequéticas e desativando eventual registro de ministro catequista.
 */
@Component
public class AnonimizarCatequeseAoAnonimizarFielListener {

    private final InscricaoCatequeseRepository inscricaoRepository;
    private final MinistroCatequistaRepository ministroRepository;

    public AnonimizarCatequeseAoAnonimizarFielListener(
            InscricaoCatequeseRepository inscricaoRepository,
            MinistroCatequistaRepository ministroRepository) {
        this.inscricaoRepository = inscricaoRepository;
        this.ministroRepository = ministroRepository;
    }

    @EventListener
    @Transactional
    public void onFielAnonimizado(FielAnonimizadoEvent event) {
        for (InscricaoCatequese inscricao : inscricaoRepository.listarPorFiel(event.fielId())) {
            inscricaoRepository.salvar(inscricao.anonimizarPorLgpd());
        }
        ministroRepository.buscarPorFielId(event.fielId())
                .ifPresent(ministro -> ministroRepository.salvar(ministro.desativar()));
    }
}
