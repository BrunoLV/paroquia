package br.com.nsfatima.gestao.catequese.domain.model;

import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.type.StatusCelebracaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.TipoCelebracaoCatequese;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** Agendamento de sacramento ou rito catecumenal vinculado à turma e ao calendário oficial. */
public record AgendamentoCelebracaoCatequese(
        UUID id,
        UUID turmaId,
        TipoCelebracaoCatequese tipoCelebracao,
        String titulo,
        Instant dataHoraInicioUtc,
        Instant dataHoraFimUtc,
        UUID unidadeTerritorialId,
        UUID localId,
        List<UUID> ativoIds,
        UUID ministroClerigoId,
        UUID eventoCalendarioId,
        String observacoesLiturgicas,
        StatusCelebracaoCatequese status,
        List<ParticipanteCelebracao> participantes) {

    public AgendamentoCelebracaoCatequese {
        if (id == null || turmaId == null || tipoCelebracao == null || unidadeTerritorialId == null) {
            throw new CatequeseDomainException("Dados obrigatórios da celebração não informados.");
        }
        if (titulo == null || titulo.isBlank()) {
            throw new CatequeseDomainException("Título da celebração é obrigatório.");
        }
        if (dataHoraInicioUtc == null || dataHoraFimUtc == null || !dataHoraFimUtc.isAfter(dataHoraInicioUtc)) {
            throw new CatequeseDomainException("Horário de término da celebração deve ser posterior ao início.");
        }
        if (status == null) {
            status = StatusCelebracaoCatequese.PLANEJADA;
        }
        titulo = titulo.trim();
        ativoIds = ativoIds == null ? List.of() : List.copyOf(ativoIds);
        participantes = participantes == null ? List.of() : List.copyOf(participantes);
    }

    /** Atualiza o status da celebração. */
    public AgendamentoCelebracaoCatequese comStatus(StatusCelebracaoCatequese novoStatus) {
        return new AgendamentoCelebracaoCatequese(
                id, turmaId, tipoCelebracao, titulo, dataHoraInicioUtc, dataHoraFimUtc, unidadeTerritorialId,
                localId, ativoIds, ministroClerigoId, eventoCalendarioId, observacoesLiturgicas,
                novoStatus, participantes);
    }

    /** Participação de um catequizando em uma celebração agendada. */
    public record ParticipanteCelebracao(
            UUID id,
            UUID agendamentoId,
            UUID inscricaoId,
            String padrinhoNome,
            boolean padrinhoConfirmado,
            boolean presenteNaCelebracao,
            UUID assentoSacramentalId) {

        /** Associa o rascunho de assento sacramental criado no módulo {@code sacramento}. */
        public ParticipanteCelebracao vincularAssento(UUID novoAssentoId) {
            return new ParticipanteCelebracao(
                    id, agendamentoId, inscricaoId, padrinhoNome, padrinhoConfirmado,
                    presenteNaCelebracao, novoAssentoId);
        }
    }
}
