package br.com.nsfatima.gestao.calendario.infrastructure.export;

import br.com.nsfatima.gestao.calendario.application.export.ExportadorCalendario;
import br.com.nsfatima.gestao.calendario.infrastructure.persistence.entity.EventoEntity;
import br.com.nsfatima.gestao.calendario.infrastructure.persistence.entity.ParoquiaConfiguracaoEntity;
import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.Instant;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.openpdf.text.Document;
import org.openpdf.text.DocumentException;
import org.openpdf.text.Font;
import org.openpdf.text.PageSize;
import org.openpdf.text.Paragraph;
import org.openpdf.text.pdf.PdfWriter;
import org.springframework.stereotype.Component;

/**
 * Orquestra a exportação de eventos do calendário para PDF (via OpenPDF), delegando estilo,
 * grade mensal, cartões de evento e cabeçalho/rodapé/marca d'água aos colaboradores do pacote.
 */
@Component
public class ExportadorCalendarioPdf implements ExportadorCalendario {

    @Override
    public boolean suporta(String formato) {
        return "PDF".equalsIgnoreCase(formato);
    }

    @Override
    public byte[] exportar(
            List<EventoEntity> eventos,
            Map<UUID, String> localMap,
            Map<UUID, String> orgMap,
            Map<UUID, String> projetoMap,
            Instant start,
            Instant end,
            ParoquiaConfiguracaoEntity config,
            String visualizacao) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4.rotate(), 36f, 36f, 60f, 60f);
            PdfWriter writer = PdfWriter.getInstance(document, out);
            writer.setPageEvent(new ExportadorCalendarioPdfPaginaListener(config));
            document.open();

            Color primaryColor = ExportadorCalendarioPdfEstilo.parseColor(
                    config != null ? config.getCorPrimariaHex() : null,
                    ExportadorCalendarioPdfEstilo.COR_PADRAO);
            adicionarCabecalhoDocumento(document, primaryColor, start, end);

            if (eventos == null || eventos.isEmpty()) {
                Font fontInfo = new Font(Font.HELVETICA, 12, Font.NORMAL);
                Paragraph pInfo = new Paragraph("Nenhum evento cadastrado no período selecionado.", fontInfo);
                pInfo.setAlignment(Paragraph.ALIGN_CENTER);
                pInfo.setSpacingBefore(30);
                document.add(pInfo);
            } else if ("GRADE".equalsIgnoreCase(visualizacao)) {
                ExportadorCalendarioPdfGrade.adicionarPaginasGrade(document, eventos, primaryColor, localMap);
            } else {
                adicionarPaginasAgenda(document, eventos, primaryColor, localMap, orgMap, projetoMap);
            }

            document.close();
            return out.toByteArray();
        } catch (DocumentException | IOException e) {
            throw new RuntimeException("Erro ao gerar arquivo PDF", e);
        }
    }

    private void adicionarCabecalhoDocumento(
            Document document, Color primaryColor, Instant start, Instant end) throws DocumentException {
        Font fontTitle = new Font(Font.HELVETICA, 18, Font.BOLD, primaryColor);
        Paragraph title = new Paragraph("Relatório do Calendário de Eventos", fontTitle);
        title.setAlignment(Paragraph.ALIGN_CENTER);
        title.setSpacingAfter(5);
        document.add(title);

        Font fontSub = new Font(Font.HELVETICA, 10, Font.NORMAL);
        String periodoStr = "Período: " + ExportadorCalendarioPdfEstilo.formatInstantDateOnly(start)
                + " a " + ExportadorCalendarioPdfEstilo.formatInstantDateOnly(end);
        Paragraph subtitle = new Paragraph(periodoStr, fontSub);
        subtitle.setAlignment(Paragraph.ALIGN_CENTER);
        subtitle.setSpacingAfter(15);
        document.add(subtitle);
    }

    private void adicionarPaginasAgenda(
            Document document,
            List<EventoEntity> eventos,
            Color primaryColor,
            Map<UUID, String> localMap,
            Map<UUID, String> orgMap,
            Map<UUID, String> projetoMap) throws DocumentException {
        List<EventoEntity> eventosOrdenados = eventos.stream()
                .sorted(Comparator.comparing(EventoEntity::getInicioUtc))
                .toList();

        String ultimoMesAno = null;
        for (EventoEntity e : eventosOrdenados) {
            ZonedDateTime zdt = ZonedDateTime.ofInstant(e.getInicioUtc(), ExportadorCalendarioPdfEstilo.BR_ZONE);
            String mesAno = zdt.format(DateTimeFormatter.ofPattern("yyyy-MM"));
            if (!mesAno.equals(ultimoMesAno)) {
                if (ultimoMesAno != null) {
                    document.newPage();
                }
                ultimoMesAno = mesAno;
                String tituloMes = zdt.format(
                        DateTimeFormatter.ofPattern("MMMM 'de' yyyy", Locale.of("pt", "BR"))).toUpperCase();
                Font fontMonth = new Font(Font.HELVETICA, 12, Font.BOLD, primaryColor);
                Paragraph pMonth = new Paragraph(tituloMes, fontMonth);
                pMonth.setSpacingAfter(8);
                document.add(pMonth);
            }
            document.add(ExportadorCalendarioPdfCartao.criarCartaoEvento(e, localMap, orgMap, projetoMap));
        }
    }
}
