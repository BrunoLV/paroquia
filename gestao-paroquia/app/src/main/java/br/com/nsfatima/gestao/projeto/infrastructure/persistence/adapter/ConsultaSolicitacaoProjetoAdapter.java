package br.com.nsfatima.gestao.projeto.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.aprovacao.domain.model.AprovacaoStatus;
import br.com.nsfatima.gestao.projeto.domain.repository.ConsultaSolicitacaoProjetoPort;
import br.com.nsfatima.gestao.projeto.domain.repository.SolicitacaoProjetoResumo;
import br.com.nsfatima.gestao.projeto.infrastructure.persistence.entity.ProjetoSolicitacaoAprovacaoEntity;
import br.com.nsfatima.gestao.projeto.infrastructure.persistence.repository.ProjetoSolicitacaoAprovacaoJpaRepository;
import java.util.List;
import org.springframework.stereotype.Component;

/** Adaptador JPA de {@link ConsultaSolicitacaoProjetoPort}. */
@Component
public class ConsultaSolicitacaoProjetoAdapter implements ConsultaSolicitacaoProjetoPort {

    private final ProjetoSolicitacaoAprovacaoJpaRepository aprovacaoRepository;

    public ConsultaSolicitacaoProjetoAdapter(ProjetoSolicitacaoAprovacaoJpaRepository aprovacaoRepository) {
        this.aprovacaoRepository = aprovacaoRepository;
    }

    @Override
    public List<SolicitacaoProjetoResumo> listar(String status) {
        var solicitacoes = status != null
                ? aprovacaoRepository.findByStatus(AprovacaoStatus.fromJson(status))
                : aprovacaoRepository.findAll();
        return solicitacoes.stream().map(this::toResumo).toList();
    }

    private SolicitacaoProjetoResumo toResumo(ProjetoSolicitacaoAprovacaoEntity entity) {
        return new SolicitacaoProjetoResumo(
                entity.getId(),
                entity.getProjetoId(),
                entity.getTipoSolicitacao(),
                entity.getStatus().name(),
                entity.getSolicitanteId(),
                entity.getCriadoEmUtc(),
                entity.getDecididoEmUtc(),
                entity.getActionPayloadJson(),
                entity.getCancelarEventosVinculados());
    }
}
