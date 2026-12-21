package br.com.nsfatima.gestao.catequese.domain.model;

import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.type.StatusCoberturaConteudo;
import br.com.nsfatima.gestao.catequese.domain.type.StatusPresencaEncontro;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Entrada do diário de bordo pedagógico-pastoral da turma.
 * Registra atividades efetivas, cobertura flexível do itinerário e presenças.
 * Proibido registro de confissão individual ou foro interno (Cân. 983).
 */
public record DiarioBordoCatequese(
        UUID id,
        UUID turmaId,
        UUID encontroTurmaId,
        LocalDate dataAtividade,
        String tituloAtividade,
        String resumoAtividades,
        String materiaisUtilizados,
        String encaminhamentosProximoEncontro,
        String observacoesPastorais,
        List<ConteudoTrabalhado> conteudosTrabalhados,
        List<PresencaEncontro> presencas) {

    public DiarioBordoCatequese {
        if (id == null || turmaId == null) {
            throw new CatequeseDomainException("ID do diário e da turma são obrigatórios.");
        }
        if (dataAtividade == null) {
            throw new CatequeseDomainException("Data da atividade é obrigatória.");
        }
        if (tituloAtividade == null || tituloAtividade.isBlank()) {
            throw new CatequeseDomainException("Título da atividade é obrigatório.");
        }
        if (resumoAtividades == null || resumoAtividades.isBlank()) {
            throw new CatequeseDomainException("Resumo das atividades é obrigatório.");
        }
        tituloAtividade = tituloAtividade.trim();
        resumoAtividades = resumoAtividades.trim();
        conteudosTrabalhados = conteudosTrabalhados == null ? List.of() : List.copyOf(conteudosTrabalhados);
        presencas = presencas == null ? List.of() : List.copyOf(presencas);
    }

    /** Cobertura flexível de um conteúdo do itinerário (pode dispensar, adaptar ou marcar trabalhado). */
    public record ConteudoTrabalhado(
            UUID encontroConteudoId,
            StatusCoberturaConteudo statusCobertura,
            String nota) {
    }

    /** Presença individual não punitiva em uma atividade do diário de bordo. */
    public record PresencaEncontro(
            UUID id,
            UUID diarioBordoId,
            UUID inscricaoId,
            StatusPresencaEncontro statusPresenca) {
    }
}
