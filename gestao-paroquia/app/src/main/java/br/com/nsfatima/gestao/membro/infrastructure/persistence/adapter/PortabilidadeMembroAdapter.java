package br.com.nsfatima.gestao.membro.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.membro.infrastructure.persistence.repository.MembroGrupoJpaRepository;
import br.com.nsfatima.gestao.support.application.port.out.ProvedorPortabilidadeTitularPort;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Anexa vínculos pastorais e grupos do fiel ao pacote de portabilidade (LGPD Art. 18, V). */
@Component
public class PortabilidadeMembroAdapter implements ProvedorPortabilidadeTitularPort {

    private final MembroGrupoJpaRepository vinculoRepository;

    public PortabilidadeMembroAdapter(MembroGrupoJpaRepository vinculoRepository) {
        this.vinculoRepository = vinculoRepository;
    }

    @Override
    public String chave() {
        return "vinculosPastorais";
    }

    @Override
    public Object exportarParaFiel(UUID fielId) {
        List<VinculoPortabilidadeDto> vinculos = vinculoRepository.findByFielId(fielId).stream()
                .map(v -> new VinculoPortabilidadeDto(
                        v.getOrganizacaoId(),
                        v.getTipoOrganizacao() == null ? null : v.getTipoOrganizacao().name(),
                        v.getPapel(),
                        v.isAtivo(),
                        v.getDataEntrada()))
                .toList();
        return vinculos.isEmpty() ? null : vinculos;
    }

    /** Projeção de vínculo pastoral para exportação interoperável. */
    public record VinculoPortabilidadeDto(
            UUID organizacaoId,
            String tipoOrganizacao,
            String papel,
            boolean ativo,
            LocalDate dataEntrada) {
    }
}
