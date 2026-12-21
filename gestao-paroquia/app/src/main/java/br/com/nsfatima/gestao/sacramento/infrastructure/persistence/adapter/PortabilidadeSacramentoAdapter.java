package br.com.nsfatima.gestao.sacramento.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.sacramento.domain.model.Visibilidade;
import br.com.nsfatima.gestao.sacramento.infrastructure.persistence.repository.AssentoSacramentalJpaRepository;
import br.com.nsfatima.gestao.support.application.port.out.ProvedorPortabilidadeTitularPort;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Component;

/**
 * Anexa referências de assentos sacramentais não reservados (Cân. 1133) à portabilidade do titular
 * (LGPD Art. 18, V), preservando o sigilo sacramental e a guarda histórica (Art. 16, I).
 */
@Component
public class PortabilidadeSacramentoAdapter implements ProvedorPortabilidadeTitularPort {

    private final AssentoSacramentalJpaRepository assentoRepository;

    public PortabilidadeSacramentoAdapter(AssentoSacramentalJpaRepository assentoRepository) {
        this.assentoRepository = assentoRepository;
    }

    @Override
    public String chave() {
        return "sacramentos";
    }

    @Override
    public Object exportarParaFiel(UUID fielId) {
        return exportar(fielId);
    }

    @Override
    public Object exportarParaClerigo(UUID clerigoId) {
        return exportar(clerigoId);
    }

    private List<AssentoPortabilidadeDto> exportar(UUID pessoaId) {
        List<AssentoPortabilidadeDto> assentos = assentoRepository
                .buscarPorVinculo(pessoaId, List.of(Visibilidade.COMUM)).stream()
                .map(a -> new AssentoPortabilidadeDto(
                        a.getTipo() == null ? null : a.getTipo().name(),
                        a.getStatus() == null ? null : a.getStatus().name(),
                        a.getDataLavratura(),
                        a.getLivro(),
                        a.getFolha(),
                        a.getTermo(),
                        a.getParoquiaCustodiante()))
                .toList();
        return assentos.isEmpty() ? null : assentos;
    }

    /** Referência bibliográfica do assento sacramental para exportação interoperável. */
    public record AssentoPortabilidadeDto(
            String tipo,
            String status,
            LocalDate dataLavratura,
            String livro,
            String folha,
            String termo,
            String paroquiaCustodiante) {
    }
}
