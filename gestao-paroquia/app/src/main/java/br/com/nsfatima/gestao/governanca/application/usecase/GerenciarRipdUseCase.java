package br.com.nsfatima.gestao.governanca.application.usecase;

import br.com.nsfatima.gestao.governanca.domain.model.NivelRiscoRipd;
import br.com.nsfatima.gestao.governanca.domain.model.RipdAvaliacao;
import br.com.nsfatima.gestao.governanca.domain.model.StatusRipd;
import br.com.nsfatima.gestao.governanca.domain.port.RipdAvaliacaoRepository;
import br.com.nsfatima.gestao.support.application.port.out.AuditoriaPort;
import jakarta.persistence.EntityNotFoundException;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Caso de uso dos Relatórios de Impacto à Proteção de Dados (RIPD — Art. 38 LGPD). */
@Service
public class GerenciarRipdUseCase {

    private final RipdAvaliacaoRepository repository;
    private final AuditoriaPort auditoria;

    public GerenciarRipdUseCase(RipdAvaliacaoRepository repository, AuditoriaPort auditoria) {
        this.repository = repository;
        this.auditoria = auditoria;
    }

    @Transactional(readOnly = true)
    public List<RipdAvaliacao> listar() {
        return repository.listarTodas();
    }

    @Transactional
    public RipdAvaliacao criar(SalvarRipdComando cmd, String ator) {
        Instant revisadoEm = cmd.status() == StatusRipd.APROVADO ? Instant.now() : null;
        RipdAvaliacao salvo = repository.salvar(cmd.paraDominio(UUID.randomUUID(), revisadoEm));
        auditoria.log(ator, "CRIAR_RIPD", "ripd:" + salvo.id(), "SUCESSO");
        return salvo;
    }

    @Transactional
    public RipdAvaliacao atualizar(UUID id, SalvarRipdComando cmd, String ator) {
        RipdAvaliacao existente = repository.buscarPorId(id)
                .orElseThrow(() -> new EntityNotFoundException("Avaliação RIPD não encontrada."));
        Instant revisadoEm = cmd.status() == StatusRipd.APROVADO
                ? (existente.revisadoEmUtc() != null ? existente.revisadoEmUtc() : Instant.now())
                : existente.revisadoEmUtc();
        RipdAvaliacao salvo = repository.salvar(cmd.paraDominio(id, revisadoEm));
        auditoria.log(ator, "ATUALIZAR_RIPD", "ripd:" + salvo.id(), "SUCESSO");
        return salvo;
    }

    /** Comando imutável para criação ou atualização de RIPD. */
    public record SalvarRipdComando(
            String codigo,
            String titulo,
            String processoRelacionado,
            String dadosSensiveisEnvolvidos,
            boolean envolveMenores,
            NivelRiscoRipd nivelRisco,
            String riscosIdentificados,
            String medidasMitigacao,
            String parecerDpo,
            StatusRipd status) {

        RipdAvaliacao paraDominio(UUID id, Instant revisadoEmUtc) {
            return new RipdAvaliacao(id, codigo, titulo, processoRelacionado, dadosSensiveisEnvolvidos,
                    envolveMenores, nivelRisco, riscosIdentificados, medidasMitigacao, parecerDpo,
                    status, revisadoEmUtc);
        }
    }
}
