package br.com.nsfatima.gestao.fiel.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.fiel.domain.model.SacramentoDeclarado;
import br.com.nsfatima.gestao.fiel.domain.repository.ComprovacaoSacramentalFielPort;
import br.com.nsfatima.gestao.fiel.domain.repository.PendenciaSacramentalFielPort;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.entity.PendenciaSacramentalFielEntity;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.repository.PendenciaSacramentalFielJpaRepository;
import java.time.Instant;
import java.util.Collection;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Adaptador JPA de {@link PendenciaSacramentalFielPort}; descarta na leitura o que o assento selado já comprova. */
@Component
public class PendenciaSacramentalFielAdapter implements PendenciaSacramentalFielPort {

    private static final String ABERTA = "ABERTA";
    private static final String RESOLVIDA = "RESOLVIDA";

    private final PendenciaSacramentalFielJpaRepository repository;
    private final ComprovacaoSacramentalFielPort comprovacao;

    public PendenciaSacramentalFielAdapter(
            PendenciaSacramentalFielJpaRepository repository, ComprovacaoSacramentalFielPort comprovacao) {
        this.repository = repository;
        this.comprovacao = comprovacao;
    }

    @Override
    @Transactional
    public void registrarSeAusente(UUID fielId, SacramentoDeclarado sacramento, UUID inscricaoOrigemId) {
        if (repository.findByFielIdAndSacramentoAndStatus(fielId, sacramento.name(), ABERTA).isPresent()) {
            return;
        }
        PendenciaSacramentalFielEntity e = new PendenciaSacramentalFielEntity();
        e.setId(UUID.randomUUID());
        e.setFielId(fielId);
        e.setSacramento(sacramento.name());
        e.setInscricaoOrigemId(inscricaoOrigemId);
        e.setStatus(ABERTA);
        repository.save(e);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<UUID, Set<SacramentoDeclarado>> listarAbertasPorFieis(Collection<UUID> fielIds) {
        if (fielIds == null || fielIds.isEmpty()) {
            return Map.of();
        }
        return efetivas(repository.findByStatusAndFielIdIn(ABERTA, fielIds));
    }

    @Override
    @Transactional(readOnly = true)
    public Map<UUID, Set<SacramentoDeclarado>> listarTodasAbertas() {
        return efetivas(repository.findByStatus(ABERTA));
    }

    @Override
    @Transactional
    public boolean confirmarManualmente(UUID fielId, SacramentoDeclarado sacramento, String ator) {
        return repository.findByFielIdAndSacramentoAndStatus(fielId, sacramento.name(), ABERTA)
                .map(e -> {
                    e.setStatus(RESOLVIDA);
                    e.setResolucao("CONFIRMACAO_MANUAL");
                    e.setResolvidaPor(ator);
                    e.setResolvidaEmUtc(Instant.now());
                    repository.save(e);
                    return true;
                })
                .orElse(false);
    }

    private Map<UUID, Set<SacramentoDeclarado>> efetivas(List<PendenciaSacramentalFielEntity> abertas) {
        Map<UUID, Set<SacramentoDeclarado>> comprovadosPorFiel = new HashMap<>();
        Map<UUID, Set<SacramentoDeclarado>> resultado = new HashMap<>();
        for (PendenciaSacramentalFielEntity e : abertas) {
            SacramentoDeclarado sacramento = SacramentoDeclarado.valueOf(e.getSacramento());
            boolean comprovado = comprovadosPorFiel
                    .computeIfAbsent(e.getFielId(), comprovacao::comprovados)
                    .contains(sacramento);
            if (!comprovado) {
                resultado.computeIfAbsent(e.getFielId(), k -> EnumSet.noneOf(SacramentoDeclarado.class))
                        .add(sacramento);
            }
        }
        return resultado;
    }
}
