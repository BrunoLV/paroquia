package br.com.nsfatima.gestao.catequese.domain.model;

import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.type.ModalidadeCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.ModeloItinerario;
import br.com.nsfatima.gestao.catequese.domain.type.QualificacaoCatequista;
import br.com.nsfatima.gestao.catequese.domain.type.StatusTurmaCatequese;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

/**
 * Turma de catequese com modelo pedagógico explícito ({@code IVC_RICA} ou {@code PLANEJAMENTO_PROPRIO})
 * e vínculo opcional de itinerário (enquanto nulo, sinaliza {@code Sem itinerário vinculado}).
 */
public record TurmaCatequese(
        UUID id,
        UUID planoCatequeseId,
        UUID itinerarioId,
        UUID etapaItinerarioId,
        UUID unidadeTerritorialId,
        UUID organizacaoId,
        UUID localId,
        String codigo,
        String nome,
        ModalidadeCatequese modalidade,
        ModeloItinerario modeloItinerario,
        String diaSemana,
        LocalTime horarioInicio,
        LocalTime horarioFim,
        LocalDate dataInicio,
        LocalDate dataFimPrevista,
        int capacidadeVagas,
        StatusTurmaCatequese status,
        List<CatequistaAlocado> catequistas) {

    public TurmaCatequese {
        if (id == null || planoCatequeseId == null || unidadeTerritorialId == null || organizacaoId == null) {
            throw new CatequeseDomainException(
                    "IDs de turma, plano, unidade territorial e organização são obrigatórios.");
        }
        if (codigo == null || codigo.isBlank() || nome == null || nome.isBlank()) {
            throw new CatequeseDomainException("Código e nome da turma são obrigatórios.");
        }
        if (modalidade == null || modeloItinerario == null) {
            throw new CatequeseDomainException("Modalidade e modelo pedagógico da turma são obrigatórios.");
        }
        if (dataInicio == null) {
            throw new CatequeseDomainException("Data de início da turma é obrigatória.");
        }
        if (dataFimPrevista != null && dataFimPrevista.isBefore(dataInicio)) {
            throw new CatequeseDomainException("Data prevista de término não pode ser anterior à data de início.");
        }
        if (capacidadeVagas < 1) {
            throw new CatequeseDomainException("Capacidade orientativa de vagas deve ser positiva.");
        }
        if (status == null) {
            status = StatusTurmaCatequese.PLANEJADA;
        }
        codigo = codigo.trim();
        nome = nome.trim();
        catequistas = catequistas == null ? List.of() : List.copyOf(catequistas);
    }

    /** Indica a marca visual obrigatória enquanto não houver itinerário vinculado. */
    public boolean semItinerarioVinculado() {
        return itinerarioId == null;
    }

    /** Retorna {@code true} quando a turma já iniciou suas atividades. */
    public boolean jaIniciada() {
        return status == StatusTurmaCatequese.EM_ANDAMENTO;
    }

    /** Atualiza o vínculo de itinerário e etapa da turma. */
    public TurmaCatequese vincularItinerario(UUID novoItinerarioId, UUID novaEtapaId) {
        return new TurmaCatequese(
                id, planoCatequeseId, novoItinerarioId, novaEtapaId, unidadeTerritorialId, organizacaoId, localId,
                codigo, nome, modalidade, modeloItinerario, diaSemana, horarioInicio, horarioFim,
                dataInicio, dataFimPrevista, capacidadeVagas, status, catequistas);
    }

    /** Atualiza o status operacional da turma. */
    public TurmaCatequese comStatus(StatusTurmaCatequese novoStatus) {
        if (novoStatus == null) {
            throw new CatequeseDomainException("Novo status da turma é obrigatório.");
        }
        return new TurmaCatequese(
                id, planoCatequeseId, itinerarioId, etapaItinerarioId, unidadeTerritorialId, organizacaoId, localId,
                codigo, nome, modalidade, modeloItinerario, diaSemana, horarioInicio, horarioFim,
                dataInicio, dataFimPrevista, capacidadeVagas, novoStatus, catequistas);
    }

    /** Verifica se o fiel informado está alocado como catequista desta turma. */
    public boolean possuiCatequista(UUID fielId) {
        return fielId != null && catequistas.stream().anyMatch(c -> fielId.equals(c.fielId()));
    }

    /** Catequista qualificado alocado em uma turma. */
    public record CatequistaAlocado(
            UUID id,
            UUID turmaId,
            UUID fielId,
            QualificacaoCatequista qualificacao,
            String papelNaTurma) {
    }
}
