package br.com.nsfatima.gestao.calendario.infrastructure.export;

import br.com.nsfatima.gestao.calendario.infrastructure.persistence.entity.EventoEntity;
import java.awt.Color;
import java.util.Map;
import java.util.UUID;
import org.openpdf.text.Chunk;
import org.openpdf.text.Font;
import org.openpdf.text.Paragraph;
import org.openpdf.text.pdf.PdfPCell;
import org.openpdf.text.pdf.PdfPTable;

/** Renderiza o cartão visual de um evento no modo agenda do relatório PDF. */
final class ExportadorCalendarioPdfCartao {

    private ExportadorCalendarioPdfCartao() {
    }

    static PdfPTable criarCartaoEvento(
            EventoEntity e,
            Map<UUID, String> localMap,
            Map<UUID, String> orgMap,
            Map<UUID, String> projetoMap) {
        Color corCategoria = CorCategoriaEventoResolver.resolve(e.getCategoria());
        Color corFundo = ExportadorCalendarioPdfEstilo.clarear(corCategoria, 0.9f);

        PdfPTable table = new PdfPTable(1);
        table.setWidthPercentage(100);
        table.setSpacingAfter(6);

        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(corFundo);
        cell.setBorder(PdfPCell.LEFT);
        cell.setBorderWidthLeft(4);
        cell.setBorderColorLeft(corCategoria);
        cell.setPadding(8);

        Font fontTitulo = new Font(Font.HELVETICA, 11, Font.BOLD, Color.DARK_GRAY);
        Font fontBadge = new Font(Font.HELVETICA, 8, Font.BOLD, corCategoria);
        Font fontMeta = new Font(Font.HELVETICA, 9, Font.NORMAL, Color.GRAY);

        Paragraph conteudo = new Paragraph();
        conteudo.setLeading(13f);
        conteudo.add(new Chunk(e.getTitulo() != null ? e.getTitulo() : "", fontTitulo));

        if (e.getRecorrenciaId() != null) {
            conteudo.add(new Chunk("  [RECORRENTE]", fontBadge));
        }
        if (e.getEstadoConflito() != null) {
            Font fontConflito = new Font(Font.HELVETICA, 8, Font.BOLD, new Color(0xC6, 0x28, 0x28));
            conteudo.add(new Chunk("  [CONFLITO DE AGENDA]", fontConflito));
        }
        conteudo.add(Chunk.NEWLINE);

        String na = ExportadorCalendarioPdfEstilo.NA;
        String metaLinha1 = "Categoria: " + (e.getCategoria() != null ? e.getCategoria().name() : na)
                + "  |  Formato: " + e.getFormato().getDescricao()
                + "  |  Turno: " + ExportadorCalendarioPdfEstilo.turnoLabel(e)
                + "  |  " + ExportadorCalendarioPdfEstilo.formatInstant(e.getInicioUtc())
                + " às " + ExportadorCalendarioPdfEstilo.formatInstant(e.getFimUtc());
        conteudo.add(new Chunk(metaLinha1, fontMeta));
        conteudo.add(Chunk.NEWLINE);

        String metaLinha2 = "Local: " + ExportadorCalendarioPdfEstilo.localLabel(e, localMap)
                + "  |  Organização: " + orgMap.getOrDefault(e.getOrganizacaoResponsavelId(), na)
                + "  |  Status: " + (e.getStatus() != null ? e.getStatus() : na);
        String nomeProjeto = e.getProjetoId() != null ? projetoMap.get(e.getProjetoId()) : null;
        if (nomeProjeto != null) {
            metaLinha2 += "  |  Projeto: " + nomeProjeto;
        }
        conteudo.add(new Chunk(metaLinha2, fontMeta));

        if (e.getDescricao() != null && !e.getDescricao().isBlank()) {
            conteudo.add(Chunk.NEWLINE);
            conteudo.add(new Chunk(e.getDescricao(), fontMeta));
        }

        Font fontAlerta = new Font(Font.HELVETICA, 9, Font.ITALIC, new Color(0xC6, 0x28, 0x28));
        if (e.getEstadoConflito() != null && e.getMotivoConflito() != null && !e.getMotivoConflito().isBlank()) {
            conteudo.add(Chunk.NEWLINE);
            conteudo.add(new Chunk("Conflito: " + e.getMotivoConflito(), fontAlerta));
        }
        if ("CANCELADO".equalsIgnoreCase(e.getStatus())
                && e.getCanceladoMotivo() != null && !e.getCanceladoMotivo().isBlank()) {
            conteudo.add(Chunk.NEWLINE);
            conteudo.add(new Chunk("Cancelamento: " + e.getCanceladoMotivo(), fontAlerta));
        }
        if (e.getAdicionadoExtraJustificativa() != null && !e.getAdicionadoExtraJustificativa().isBlank()) {
            conteudo.add(Chunk.NEWLINE);
            conteudo.add(new Chunk("Justificativa: " + e.getAdicionadoExtraJustificativa(), fontMeta));
        }

        cell.addElement(conteudo);
        table.addCell(cell);
        return table;
    }
}
