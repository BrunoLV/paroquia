package br.com.nsfatima.gestao.calendario.infrastructure.export;

import br.com.nsfatima.gestao.calendario.infrastructure.persistence.entity.EventoEntity;
import java.awt.Color;
import java.time.LocalDate;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.openpdf.text.Chunk;
import org.openpdf.text.Document;
import org.openpdf.text.DocumentException;
import org.openpdf.text.Font;
import org.openpdf.text.Paragraph;
import org.openpdf.text.Phrase;
import org.openpdf.text.pdf.PdfPCell;
import org.openpdf.text.pdf.PdfPTable;

/** Renderiza páginas em formato de grade mensal (7 colunas) para o relatório PDF de calendário. */
final class ExportadorCalendarioPdfGrade {

    private static final int MAX_EVENTOS_CELULA_GRADE = 2;

    private ExportadorCalendarioPdfGrade() {
    }

    static void adicionarPaginasGrade(
            Document document,
            List<EventoEntity> eventos,
            Color primaryColor,
            Map<UUID, String> localMap) throws DocumentException {
        Map<String, List<EventoEntity>> porMes = eventos.stream()
                .sorted(Comparator.comparing(EventoEntity::getInicioUtc))
                .collect(Collectors.groupingBy(
                        e -> ZonedDateTime.ofInstant(e.getInicioUtc(), ExportadorCalendarioPdfEstilo.BR_ZONE)
                                .format(DateTimeFormatter.ofPattern("yyyy-MM")),
                        LinkedHashMap::new,
                        Collectors.toList()));

        boolean primeiraPagina = true;
        for (Map.Entry<String, List<EventoEntity>> entry : porMes.entrySet()) {
            if (!primeiraPagina) {
                document.newPage();
            }
            primeiraPagina = false;

            int ano = Integer.parseInt(entry.getKey().substring(0, 4));
            int mes = Integer.parseInt(entry.getKey().substring(5, 7));
            criarPaginaGradeMes(document, ano, mes, entry.getValue(), primaryColor, localMap);
        }
    }

    private static void criarPaginaGradeMes(
            Document document,
            int ano,
            int mes,
            List<EventoEntity> eventosDoMes,
            Color primaryColor,
            Map<UUID, String> localMap) throws DocumentException {
        LocalDate referencia = LocalDate.of(ano, mes, 1);
        String tituloMes = referencia.format(DateTimeFormatter.ofPattern("MMMM 'de' yyyy", Locale.of("pt", "BR")))
                .toUpperCase();

        Font fontMonth = new Font(Font.HELVETICA, 12, Font.BOLD, primaryColor);
        Paragraph pMonth = new Paragraph(tituloMes, fontMonth);
        pMonth.setSpacingAfter(8);
        document.add(pMonth);

        Map<LocalDate, List<EventoEntity>> porDia = eventosDoMes.stream()
                .collect(Collectors.groupingBy(
                        e -> ZonedDateTime.ofInstant(e.getInicioUtc(), ExportadorCalendarioPdfEstilo.BR_ZONE)
                                .toLocalDate()));

        String[] diasSemana = {"Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"};
        PdfPTable cabecalho = new PdfPTable(7);
        cabecalho.setWidthPercentage(100);
        Font fontCabecalho = new Font(Font.HELVETICA, 9, Font.BOLD, Color.WHITE);
        for (String dia : diasSemana) {
            PdfPCell cell = new PdfPCell(new Phrase(dia, fontCabecalho));
            cell.setBackgroundColor(primaryColor);
            cell.setHorizontalAlignment(PdfPCell.ALIGN_CENTER);
            cell.setPadding(5);
            cabecalho.addCell(cell);
        }
        document.add(cabecalho);

        PdfPTable grade = new PdfPTable(7);
        grade.setWidthPercentage(100);
        for (GradeMensalCalculator.DiaGrade dia : GradeMensalCalculator.calcular(ano, mes)) {
            grade.addCell(criarCelulaGrade(dia, porDia.getOrDefault(dia.data(), List.of()), localMap));
        }
        document.add(grade);
    }

    private static PdfPCell criarCelulaGrade(
            GradeMensalCalculator.DiaGrade dia,
            List<EventoEntity> eventosDoDia,
            Map<UUID, String> localMap) {
        PdfPCell cell = new PdfPCell();
        cell.setPadding(4);
        cell.setMinimumHeight(70);
        cell.setVerticalAlignment(PdfPCell.ALIGN_TOP);
        cell.setBackgroundColor(dia.mesAtual() ? Color.WHITE : new Color(0xF5, 0xF5, 0xF5));

        Paragraph conteudo = new Paragraph();
        conteudo.setLeading(11f);

        Font fontDia = new Font(Font.HELVETICA, 9, Font.BOLD, dia.mesAtual() ? Color.DARK_GRAY : Color.LIGHT_GRAY);
        conteudo.add(new Chunk(String.valueOf(dia.data().getDayOfMonth()), fontDia));

        List<EventoEntity> ordenados = eventosDoDia.stream()
                .sorted(Comparator.comparing(EventoEntity::getInicioUtc))
                .toList();

        for (EventoEntity evento : ordenados.stream().limit(MAX_EVENTOS_CELULA_GRADE).toList()) {
            Color corCategoria = CorCategoriaEventoResolver.resolve(evento.getCategoria());
            Font fontEvento = new Font(Font.HELVETICA, 7, Font.NORMAL, corCategoria);
            String titulo = ExportadorCalendarioPdfEstilo.truncar(evento.getTitulo(), 16);
            String local = ExportadorCalendarioPdfEstilo.truncar(
                    ExportadorCalendarioPdfEstilo.localLabel(evento, localMap), 12);
            conteudo.add(Chunk.NEWLINE);
            conteudo.add(new Chunk(
                    "• " + ExportadorCalendarioPdfEstilo.formatInstant(evento.getInicioUtc())
                            + " " + titulo + " (" + local + ")", fontEvento));
        }

        if (ordenados.size() > MAX_EVENTOS_CELULA_GRADE) {
            Font fontMais = new Font(Font.HELVETICA, 7, Font.ITALIC, Color.GRAY);
            conteudo.add(Chunk.NEWLINE);
            conteudo.add(new Chunk("+" + (ordenados.size() - MAX_EVENTOS_CELULA_GRADE) + " mais", fontMais));
        }

        cell.addElement(conteudo);
        return cell;
    }
}
