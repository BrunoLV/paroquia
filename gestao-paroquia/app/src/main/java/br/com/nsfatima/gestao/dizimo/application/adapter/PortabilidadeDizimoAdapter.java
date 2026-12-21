package br.com.nsfatima.gestao.dizimo.application.adapter;

import br.com.nsfatima.gestao.dizimo.domain.model.DevolucaoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.model.Dizimista;
import br.com.nsfatima.gestao.dizimo.domain.port.DevolucaoDizimoRepository;
import br.com.nsfatima.gestao.dizimo.domain.port.DizimistaRepository;
import br.com.nsfatima.gestao.support.application.port.out.ProvedorPortabilidadeTitularPort;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/**
 * Contribuição do módulo Dízimo ao payload de portabilidade do titular (LGPD Art. 18, V).
 */
@Component
public class PortabilidadeDizimoAdapter implements ProvedorPortabilidadeTitularPort {

    private final DizimistaRepository dizimistaRepository;
    private final DevolucaoDizimoRepository devolucaoRepository;

    public PortabilidadeDizimoAdapter(
            DizimistaRepository dizimistaRepository,
            DevolucaoDizimoRepository devolucaoRepository) {
        this.dizimistaRepository = dizimistaRepository;
        this.devolucaoRepository = devolucaoRepository;
    }

    @Override
    public String chave() {
        return "dizimo";
    }

    @Override
    public Object exportarParaFiel(UUID fielId) {
        Optional<Dizimista> opt = dizimistaRepository.buscarPorFielId(fielId);
        if (opt.isEmpty()) {
            return null;
        }
        Dizimista dz = opt.get();
        List<ItemDevolucaoPortabilidade> devolucoes = devolucaoRepository.listarPorDizimista(dz.getId()).stream()
                .map(this::toItem)
                .toList();
        return new DadosPortabilidadeDizimo(
                dz.getCodigoDizimista(),
                dz.getStatus().name(),
                dz.getDataAdesao(),
                dz.getNomeParaIntencao(),
                dz.getDataAniversarioMatrimonio(),
                dz.getDiaPreferencial(),
                dz.getValorCompromisso(),
                dz.getMeioPreferencial() == null ? null : dz.getMeioPreferencial().name(),
                dz.isAutorizarIntencaoAniversario(),
                dz.isAutorizarParticipacaoSorteio(),
                devolucoes
        );
    }

    private ItemDevolucaoPortabilidade toItem(DevolucaoDizimo d) {
        return new ItemDevolucaoPortabilidade(
                d.getCompetencia().toString(),
                d.getTipoDevolucao().name(),
                d.getValor(),
                d.getDataDevolucao(),
                d.getMeioPagamento().name(),
                d.getNumeroRecibo(),
                d.getStatus().name()
        );
    }

    private record DadosPortabilidadeDizimo(
            String codigoDizimista,
            String status,
            LocalDate dataAdesao,
            String nomeParaIntencao,
            LocalDate dataAniversarioMatrimonio,
            Integer diaPreferencial,
            BigDecimal valorCompromisso,
            String meioPreferencial,
            boolean autorizarIntencaoAniversario,
            boolean autorizarParticipacaoSorteio,
            List<ItemDevolucaoPortabilidade> devolucoes
    ) {
    }

    private record ItemDevolucaoPortabilidade(
            String competencia,
            String tipoDevolucao,
            BigDecimal valor,
            LocalDate dataDevolucao,
            String meioPagamento,
            String numeroRecibo,
            String status
    ) {
    }
}
