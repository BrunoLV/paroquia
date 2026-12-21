package br.com.nsfatima.gestao.catequese.domain.model;

import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.type.StatusEncontroTurma;
import br.com.nsfatima.gestao.catequese.domain.type.TipoEventoTurma;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** Item da agenda vinculada da turma sincronizado com o módulo calendário e reservas. */
public record EncontroTurma(
        UUID id,
        UUID turmaId,
        TipoEventoTurma tipoEventoTurma,
        String titulo,
        String descricao,
        Instant dataHoraInicioUtc,
        Instant dataHoraFimUtc,
        UUID localId,
        List<UUID> ativoIds,
        UUID eventoCalendarioId,
        UUID encontroConteudoId,
        StatusEncontroTurma status) {

    public EncontroTurma {
        if (id == null || turmaId == null) {
            throw new CatequeseDomainException("ID do encontro e da turma são obrigatórios.");
        }
        if (titulo == null || titulo.isBlank()) {
            throw new CatequeseDomainException("Título do encontro é obrigatório.");
        }
        if (dataHoraInicioUtc == null || dataHoraFimUtc == null || !dataHoraFimUtc.isAfter(dataHoraInicioUtc)) {
            throw new CatequeseDomainException("O horário de término do encontro deve ser posterior ao início.");
        }
        if (tipoEventoTurma == null) {
            tipoEventoTurma = TipoEventoTurma.ENCONTRO_REGULAR;
        }
        if (status == null) {
            status = StatusEncontroTurma.AGENDADO;
        }
        titulo = titulo.trim();
        ativoIds = ativoIds == null ? List.of() : List.copyOf(ativoIds);
    }

    /** Marca o encontro como realizado. */
    public EncontroTurma marcarRealizado() {
        if (status == StatusEncontroTurma.CANCELADO) {
            throw new CatequeseDomainException("Encontro cancelado não pode ser marcado como realizado.");
        }
        return new EncontroTurma(
                id, turmaId, tipoEventoTurma, titulo, descricao, dataHoraInicioUtc, dataHoraFimUtc,
                localId, ativoIds, eventoCalendarioId, encontroConteudoId, StatusEncontroTurma.REALIZADO);
    }

    /** Cancela o encontro. */
    public EncontroTurma cancelar() {
        return new EncontroTurma(
                id, turmaId, tipoEventoTurma, titulo, descricao, dataHoraInicioUtc, dataHoraFimUtc,
                localId, ativoIds, eventoCalendarioId, encontroConteudoId, StatusEncontroTurma.CANCELADO);
    }
}
