package br.com.nsfatima.gestao.fiel.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.fiel.infrastructure.persistence.repository.FielDependenteJpaRepository;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.repository.RelacionamentoFamiliarJpaRepository;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.repository.SolicitacaoAjusteCadastralJpaRepository;
import br.com.nsfatima.gestao.support.application.port.out.ProvedorPortabilidadeTitularPort;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Anexa dependentes, vínculos familiares e solicitações de ajuste à portabilidade do fiel (LGPD Art. 18, V). */
@Component
public class PortabilidadeFielRelacoesAdapter implements ProvedorPortabilidadeTitularPort {

    private final FielDependenteJpaRepository dependenteRepository;
    private final RelacionamentoFamiliarJpaRepository relacionamentoRepository;
    private final SolicitacaoAjusteCadastralJpaRepository ajusteRepository;

    public PortabilidadeFielRelacoesAdapter(
            FielDependenteJpaRepository dependenteRepository,
            RelacionamentoFamiliarJpaRepository relacionamentoRepository,
            SolicitacaoAjusteCadastralJpaRepository ajusteRepository) {
        this.dependenteRepository = dependenteRepository;
        this.relacionamentoRepository = relacionamentoRepository;
        this.ajusteRepository = ajusteRepository;
    }

    @Override
    public String chave() {
        return "relacoesEAjustes";
    }

    @Override
    public Object exportarParaFiel(UUID fielId) {
        List<DependenteDto> dependentes = dependenteRepository.findByFielId(fielId).stream()
                .map(d -> new DependenteDto(
                        d.getNome(),
                        d.getDataNascimento(),
                        d.getParentesco() == null ? null : d.getParentesco().name(),
                        d.isBatizado(),
                        d.isPrimeiraComunhao(),
                        d.isCrismado()))
                .toList();
        List<RelacaoDto> relacoes = relacionamentoRepository.findVigentesDaPessoa(fielId).stream()
                .map(r -> new RelacaoDto(
                        r.getTipo() == null ? null : r.getTipo().name(),
                        r.getPessoaOrigemId(),
                        r.getPessoaDestinoId()))
                .toList();
        List<AjusteDto> ajustes = ajusteRepository.findByFielIdOrderByCriadoEmUtcDesc(fielId).stream()
                .map(a -> new AjusteDto(a.getStatus(), a.getCriadoEmUtc()))
                .toList();
        if (dependentes.isEmpty() && relacoes.isEmpty() && ajustes.isEmpty()) {
            return null;
        }
        return new RelacoesEAjustesDto(dependentes, relacoes, ajustes);
    }

    /** Agrupamento de dependentes, vínculos familiares e ajustes cadastrais do fiel. */
    public record RelacoesEAjustesDto(
            List<DependenteDto> dependentes,
            List<RelacaoDto> relacionamentosFamiliares,
            List<AjusteDto> solicitacoesAjuste) {
    }

    /** Projeção de dependente do titular. */
    public record DependenteDto(
            String nome,
            LocalDate dataNascimento,
            String parentesco,
            boolean batizado,
            boolean primeiraComunhao,
            boolean crismado) {
    }

    /** Projeção de relacionamento familiar vigente. */
    public record RelacaoDto(String tipo, UUID pessoaOrigemId, UUID pessoaDestinoId) {
    }

    /** Projeção de solicitação de ajuste cadastral. */
    public record AjusteDto(String status, Instant solicitadoEmUtc) {
    }
}
