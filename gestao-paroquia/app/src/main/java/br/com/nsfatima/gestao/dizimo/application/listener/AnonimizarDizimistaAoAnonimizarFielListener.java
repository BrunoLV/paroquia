package br.com.nsfatima.gestao.dizimo.application.listener;

import br.com.nsfatima.gestao.dizimo.domain.model.SorteioDizimo;
import br.com.nsfatima.gestao.dizimo.domain.port.DizimistaRepository;
import br.com.nsfatima.gestao.dizimo.domain.port.SorteioDizimoRepository;
import br.com.nsfatima.gestao.support.domain.event.FielAnonimizadoEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Reage à anonimização irreversível de um fiel (LGPD Art. 16), desvinculando dados identificadores
 * do cadastro de dizimista e do histórico de sorteios, preservando lançamentos contábeis anônimos (Cân. 1284).
 */
@Component
public class AnonimizarDizimistaAoAnonimizarFielListener {

    private final DizimistaRepository dizimistaRepository;
    private final SorteioDizimoRepository sorteioRepository;

    public AnonimizarDizimistaAoAnonimizarFielListener(
            DizimistaRepository dizimistaRepository,
            SorteioDizimoRepository sorteioRepository) {
        this.dizimistaRepository = dizimistaRepository;
        this.sorteioRepository = sorteioRepository;
    }

    @EventListener
    @Transactional
    public void onFielAnonimizado(FielAnonimizadoEvent event) {
        dizimistaRepository.buscarPorFielId(event.fielId()).ifPresent(dizimista -> {
            dizimista.anonimizarPorLgpd();
            dizimistaRepository.salvar(dizimista);
            for (SorteioDizimo sorteio : sorteioRepository.listarPorGanhador(dizimista.getId())) {
                sorteio.anonimizarGanhadorPorLgpd();
                sorteioRepository.salvar(sorteio);
            }
        });
    }
}
