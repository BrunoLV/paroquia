package br.com.nsfatima.gestao.calendario.infrastructure.export;

import br.com.nsfatima.gestao.calendario.infrastructure.persistence.entity.ParoquiaConfiguracaoEntity;
import java.awt.Color;
import org.jspecify.annotations.NonNull;
import org.openpdf.text.Document;
import org.openpdf.text.Font;
import org.openpdf.text.Image;
import org.openpdf.text.Phrase;
import org.openpdf.text.pdf.PdfContentByte;
import org.openpdf.text.pdf.PdfGState;
import org.openpdf.text.pdf.PdfPCell;
import org.openpdf.text.pdf.PdfPTable;
import org.openpdf.text.pdf.PdfPageEventHelper;
import org.openpdf.text.pdf.PdfWriter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/** Listener OpenPDF que desenha marca d'água, cabeçalho e rodapé institucionais em cada página. */
final class ExportadorCalendarioPdfPaginaListener extends PdfPageEventHelper {

    private static final Logger LOGGER = LoggerFactory.getLogger(ExportadorCalendarioPdfPaginaListener.class);

    private final Image logoWatermark;
    private final Image logoHeader;
    private final Font headerFont;
    private final Font footerFont;
    private final String paroquiaNome;
    private final String footerText;

    ExportadorCalendarioPdfPaginaListener(ParoquiaConfiguracaoEntity config) {
        Image tempWatermark = null;
        Image logoHeaderImg = null;
        byte[] logoBytes = config != null ? config.getLogoBytes() : null;

        if (logoBytes != null && logoBytes.length > 0) {
            try {
                tempWatermark = Image.getInstance(logoBytes);
                tempWatermark.scaleAbsolute(222, 250);
                tempWatermark.setAbsolutePosition(310f, 172.5f);

                logoHeaderImg = Image.getInstance(logoBytes);
                logoHeaderImg.scaleToFit(25, 25);
            } catch (Exception e) {
                LOGGER.debug("Ausência ou falha ao carregar logo no PDF: {}", e.getMessage());
            }
        }
        this.logoWatermark = tempWatermark;
        this.logoHeader = logoHeaderImg;

        String nome = config != null ? config.getNome() : "Paróquia Nossa Senhora de Fátima";
        String diocese = config != null ? config.getDiocese() : "Diocese de São Miguel Paulista";
        String endereco =
                config != null ? config.getEndereco() : "Rua Gijoca, 7 - Vila Curuçá Velha - São Paulo/SP";
        this.paroquiaNome = nome;
        this.footerText = nome + "\nEndereço: " + endereco + ", " + diocese;

        Color primaryColor = ExportadorCalendarioPdfEstilo.parseColor(
                config != null ? config.getCorPrimariaHex() : null, ExportadorCalendarioPdfEstilo.COR_PADRAO);
        this.headerFont = new Font(Font.HELVETICA, 10, Font.BOLD, primaryColor);
        this.footerFont = new Font(Font.HELVETICA, 8, Font.NORMAL, Color.GRAY);
    }

    @Override
    public void onEndPage(PdfWriter writer, Document document) {
        PdfContentByte canvasUnder = writer.getDirectContentUnder();
        PdfContentByte canvasOver = writer.getDirectContent();

        if (logoWatermark != null) {
            try {
                canvasUnder.saveState();
                PdfGState gstate = new PdfGState();
                gstate.setFillOpacity(0.08f);
                gstate.setStrokeOpacity(0.08f);
                canvasUnder.setGState(gstate);
                canvasUnder.addImage(logoWatermark);
                canvasUnder.restoreState();
            } catch (Exception e) {
                LOGGER.debug("Falha ao renderizar marca d'água no PDF: {}", e.getMessage());
            }
        }

        try {
            createHeaderTable().writeSelectedRows(0, -1, 36, 565, canvasOver);
        } catch (Exception e) {
            LOGGER.debug("Falha ao renderizar cabeçalho no PDF: {}", e.getMessage());
        }

        try {
            PdfPTable footerTable = new PdfPTable(1);
            footerTable.setTotalWidth(770);

            PdfPCell footerCell = new PdfPCell(new Phrase(footerText, footerFont));
            footerCell.setBorder(PdfPCell.TOP);
            footerCell.setBorderColor(Color.LIGHT_GRAY);
            footerCell.setPaddingTop(5);
            footerCell.setHorizontalAlignment(PdfPCell.ALIGN_CENTER);
            footerTable.addCell(footerCell);

            footerTable.writeSelectedRows(0, -1, 36, 45, canvasOver);
        } catch (Exception e) {
            LOGGER.debug("Falha ao renderizar rodapé no PDF: {}", e.getMessage());
        }
    }

    private @NonNull PdfPTable createHeaderTable() {
        PdfPTable headerTable = new PdfPTable(2);
        headerTable.setTotalWidth(770);
        headerTable.setWidths(new float[] {1, 25});

        PdfPCell logoCell = logoHeader != null ? new PdfPCell(logoHeader) : new PdfPCell(new Phrase(""));
        logoCell.setBorder(PdfPCell.BOTTOM);
        logoCell.setBorderColor(Color.LIGHT_GRAY);
        logoCell.setPaddingBottom(5);
        logoCell.setVerticalAlignment(PdfPCell.ALIGN_MIDDLE);
        headerTable.addCell(logoCell);

        PdfPCell textCell = new PdfPCell(new Phrase(paroquiaNome, headerFont));
        textCell.setBorder(PdfPCell.BOTTOM);
        textCell.setBorderColor(Color.LIGHT_GRAY);
        textCell.setPaddingBottom(5);
        textCell.setVerticalAlignment(PdfPCell.ALIGN_MIDDLE);
        textCell.setHorizontalAlignment(PdfPCell.ALIGN_LEFT);
        headerTable.addCell(textCell);
        return headerTable;
    }
}
