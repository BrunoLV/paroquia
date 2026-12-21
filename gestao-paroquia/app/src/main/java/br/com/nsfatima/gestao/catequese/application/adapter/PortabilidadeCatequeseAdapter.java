package br.com.nsfatima.gestao.catequese.application.adapter;

import br.com.nsfatima.gestao.catequese.domain.model.InscricaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.port.InscricaoCatequeseRepository;
import br.com.nsfatima.gestao.support.application.port.out.ProvedorPortabilidadeTitularPort;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Contribuição do módulo Catequese ao payload de portabilidade do titular (LGPD Art. 18, V). */
@Component
public class PortabilidadeCatequeseAdapter implements ProvedorPortabilidadeTitularPort {

    private final InscricaoCatequeseRepository inscricaoRepository;

    public PortabilidadeCatequeseAdapter(InscricaoCatequeseRepository inscricaoRepository) {
        this.inscricaoRepository = inscricaoRepository;
    }

    @Override
    public String chave() {
        return "catequese";
    }

    @Override
    public Object exportarParaFiel(UUID fielId) {
        List<InscricaoCatequese> inscricoes = inscricaoRepository.listarPorFiel(fielId);
        if (inscricoes.isEmpty()) {
            return null;
        }
        return inscricoes.stream()
                .map(i -> new ItemPortabilidadeCatequese(
                        i.id(),
                        i.modalidade().name(),
                        i.dataInscricao(),
                        i.status().name(),
                        i.batismoPrevio().condicaoCatecumenal().name(),
                        i.admissaoTardia().tardia(),
                        i.necessidadeAdaptacaoPedagogica()))
                .toList();
    }

    private record ItemPortabilidadeCatequese(
            UUID inscricaoId,
            String modalidade,
            LocalDate dataInscricao,
            String status,
            String condicaoCatecumenal,
            boolean admissaoTardia,
            String necessidadeAdaptacaoPedagogica) {
    }
}
