package br.com.nsfatima.gestao.calendario.infrastructure.export;

import br.com.nsfatima.gestao.calendario.domain.type.TipoHorarioEvento;
import br.com.nsfatima.gestao.calendario.infrastructure.persistence.entity.EventoEntity;
import java.awt.Color;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/** Utilitários puros de formatação, cores e rótulos compartilhados pelo exportador PDF. */
final class ExportadorCalendarioPdfEstilo {

    static final ZoneId BR_ZONE = ZoneId.of("America/Sao_Paulo");
    static final Color COR_PADRAO = new Color(26, 35, 126);
    static final String NA = "N/A";
    static final String SEPARADOR = ", ";

    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private ExportadorCalendarioPdfEstilo() {
    }

    static Color parseColor(String hex, Color defaultColor) {
        if (hex == null || hex.isBlank()) {
            return defaultColor;
        }
        try {
            return Color.decode(hex);
        } catch (NumberFormatException e) {
            return defaultColor;
        }
    }

    static Color clarear(Color color, float fator) {
        int r = (int) (color.getRed() + (255 - color.getRed()) * fator);
        int g = (int) (color.getGreen() + (255 - color.getGreen()) * fator);
        int b = (int) (color.getBlue() + (255 - color.getBlue()) * fator);
        return new Color(r, g, b);
    }

    static String truncar(String texto, int tamanhoMaximo) {
        if (texto == null) {
            return "";
        }
        return texto.length() > tamanhoMaximo ? texto.substring(0, tamanhoMaximo) + "…" : texto;
    }

    static String turnoLabel(EventoEntity e) {
        List<TipoHorarioEvento> periodos = e.getPeriodosList();
        if (periodos.size() > 1) {
            return periodos.stream().map(TipoHorarioEvento::getDescricao).collect(Collectors.joining(SEPARADOR));
        }
        return e.getTipoHorario() != null
                ? e.getTipoHorario().getDescricao()
                : TipoHorarioEvento.PERSONALIZADO.getDescricao();
    }

    static String localLabel(EventoEntity e, Map<UUID, String> localMap) {
        List<UUID> ids = e.getLocalIds();
        if (ids.isEmpty()) {
            return NA;
        }
        return ids.stream().map(id -> localMap.getOrDefault(id, NA)).collect(Collectors.joining(SEPARADOR));
    }

    static String formatInstant(Instant instant) {
        if (instant == null) {
            return "";
        }
        return ZonedDateTime.ofInstant(instant, BR_ZONE).format(TIME_FORMATTER);
    }

    static String formatInstantDateOnly(Instant instant) {
        if (instant == null) {
            return "";
        }
        return ZonedDateTime.ofInstant(instant, BR_ZONE).format(DATE_FORMATTER);
    }
}
