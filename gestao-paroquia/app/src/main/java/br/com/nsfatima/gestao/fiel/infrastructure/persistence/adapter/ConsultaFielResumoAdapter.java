package br.com.nsfatima.gestao.fiel.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.fiel.domain.model.FielResumo;
import br.com.nsfatima.gestao.fiel.domain.repository.ConsultaFielResumoPort;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.entity.FielEntity;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.repository.FielJpaRepository;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

/** Adaptador JPA de {@link ConsultaFielResumoPort} sem expor CPF, RG ou endereço completo. */
@Component
public class ConsultaFielResumoAdapter implements ConsultaFielResumoPort {

    private final FielJpaRepository fielRepository;

    public ConsultaFielResumoAdapter(FielJpaRepository fielRepository) {
        this.fielRepository = fielRepository;
    }

    @Override
    public Optional<FielResumo> buscarPorId(UUID fielId) {
        return fielRepository.findById(fielId).map(this::toResumo);
    }

    @Override
    public Map<UUID, FielResumo> buscarPorIds(Collection<UUID> fielIds) {
        if (fielIds == null || fielIds.isEmpty()) {
            return Map.of();
        }
        return fielRepository.findAllById(fielIds).stream()
                .map(this::toResumo)
                .collect(Collectors.toMap(FielResumo::id, Function.identity()));
    }

    @Override
    public List<FielResumo> listarAtivosComAniversarioNoMes(int mes) {
        return fielRepository.findByAtivoTrue().stream()
                .filter(f -> f.getDataNascimento() != null && f.getDataNascimento().getMonthValue() == mes)
                .map(this::toResumo)
                .toList();
    }

    private FielResumo toResumo(FielEntity entity) {
        return new FielResumo(
                entity.getId(),
                entity.getNome(),
                entity.getDataNascimento(),
                entity.getEmail(),
                entity.getCelular(),
                entity.isAtivo(),
                entity.isPermitirDivulgacaoAniversario()
        );
    }
}
