package br.com.nsfatima.gestao.calendario.application.service;

import br.com.nsfatima.gestao.calendario.domain.model.CorLiturgica;
import br.com.nsfatima.gestao.calendario.domain.model.SaidaLiturgica;
import br.com.nsfatima.gestao.calendario.domain.model.MarcoLiturgico;
import br.com.nsfatima.gestao.calendario.domain.policy.CalendarioLiturgicoCnbbPolicy;
import br.com.nsfatima.gestao.calendario.infrastructure.persistence.entity.SolenidadeLiturgicaEntity;
import br.com.nsfatima.gestao.support.domain.time.RelogioNegocio;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZonedDateTime;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class MotorLiturgico {

    private final RelogioNegocio relogio;

    public MotorLiturgico(RelogioNegocio relogio) {
        this.relogio = relogio;
    }

    /**
     * Calcula a data da Páscoa usando o Algoritmo de Meeus/Jones/Butcher.
     */
    public LocalDate calcularPascoa(int year) {
        int a = year % 19;
        int b = year / 100;
        int c = year % 100;
        int d = b / 4;
        int e = b % 4;
        int f = (b + 8) / 25;
        int g = (b - f + 1) / 3;
        int h = (19 * a + b - d - g + 15) % 30;
        int i = c / 4;
        int k = c % 4;
        int l = (32 + 2 * e + 2 * i - h - k) % 7;
        int m = (a + 11 * h + 22 * l) / 451;
        int month = (h + l - 7 * m + 114) / 31;
        int day = ((h + l - 7 * m + 114) % 31) + 1;
        return LocalDate.of(year, month, day);
    }

    public LocalDate calcularQuartaDeCinzas(int year) {
        // Início da Quaresma: 40 dias de jejum antes da Páscoa, não contando os 6 domingos
        // do período (40 + 6 = 46 dias corridos antes do Domingo de Páscoa).
        return calcularPascoa(year).minusDays(46);
    }

    public LocalDate calcularQuartaSanta(int year) {
        // Quarta-feira da Semana Santa, imediatamente anterior ao Tríduo Pascal.
        return calcularPascoa(year).minusDays(4);
    }

    public LocalDate calcularQuintaSanta(int year) {
        // Quinta-feira Santa: início do Tríduo Pascal (Missa da Ceia do Senhor).
        return calcularPascoa(year).minusDays(3);
    }

    public LocalDate calcularSextaSanta(int year) {
        // Sexta-feira da Paixão do Senhor: dois dias antes do Domingo de Páscoa.
        return CalendarioLiturgicoCnbbPolicy.calcularSextaSanta(calcularPascoa(year));
    }

    public LocalDate calcularVesperaPascoa(int year) {
        // Sábado Santo / Vigília Pascal, véspera do Domingo de Páscoa.
        return calcularPascoa(year).minusDays(1);
    }

    public LocalDate calcularAscensao(int year) {
        // Regra tradicional: 40 dias após a Páscoa (contando a própria Páscoa como dia 1),
        // por isso o offset é 39+3=42 dias corridos a partir do Domingo de Páscoa.
        return calcularPascoa(year).plusDays(42);
    }

    public LocalDate calcularPentecostes(int year) {
        // 50 dias após a Páscoa (Páscoa = dia 1), equivalente a +49 dias corridos.
        return calcularPascoa(year).plusDays(49);
    }

    public LocalDate calcularSantissimaTrindade(int year) {
        // Domingo seguinte a Pentecostes (+7 dias sobre o offset de Pentecostes = +56).
        return calcularPascoa(year).plusDays(56);
    }

    public LocalDate calcularCorpusChristi(int year) {
        // Quinta-feira após a Santíssima Trindade (+60 dias da Páscoa), mantida como
        // dia de preceito na data original no Brasil (CNBB, Cân. 1246 §2).
        return calcularPascoa(year).plusDays(60);
    }

    public LocalDate calcularSagradoCoracao(int year) {
        // Sexta-feira após o 2º domingo depois de Pentecostes (Trindade +12 dias = +68).
        return calcularPascoa(year).plusDays(68);
    }

    /**
     * Calcula o 1º Domingo do Advento do ano civil anterior (início do anoLiturgico).
     */
    public ZonedDateTime calcularAdventoInicio(int liturgicalYear) {
        return calcularDataDomingoAdvento(liturgicalYear - 1).atStartOfDay(relogio.fuso());
    }

    /**
     * Encontra o domingo mais próximo a 30 de novembro do ano especificado.
     */
    private LocalDate calcularDataDomingoAdvento(int year) {
        LocalDate baseDate = LocalDate.of(year, 11, 30);
        DayOfWeek dayOfWeek = baseDate.getDayOfWeek();

        if (dayOfWeek == DayOfWeek.SUNDAY) {
            return baseDate;
        } else if (dayOfWeek.getValue() <= 3) {
            return baseDate.minusDays(dayOfWeek.getValue());
        } else {
            return baseDate.plusDays(7 - dayOfWeek.getValue());
        }
    }

    public LocalDate calcularCristoRei(int year) {
        // Último domingo do Ano Litúrgico: o domingo imediatamente anterior ao 1º Domingo
        // do Advento (que abre o próximo ano litúrgico).
        LocalDate adventoCurrent = calcularDataDomingoAdvento(year);
        return adventoCurrent.minusDays(7);
    }

    public LocalDate calcularEpifania(int year) {
        // No Brasil (CNBB), a Epifania é celebrada no domingo entre 2 e 8 de janeiro.
        return CalendarioLiturgicoCnbbPolicy.calcularEpifaniaBrasil(year);
    }

    public LocalDate calcularBatismoDoSenhor(int year) {
        // Domingo seguinte à Epifania (ou segunda-feira quando a Epifania cai em 7 ou 8/jan).
        return CalendarioLiturgicoCnbbPolicy.calcularBatismoDoSenhorBrasil(year);
    }

    public int resolveAnoLiturgico(Instant eventDate) {
        if (eventDate == null) {
            return relogio.hoje().getYear();
        }
        ZonedDateTime zdt = eventDate.atZone(relogio.fuso());
        int anoCivil = zdt.getYear();

        // O Ano Litúrgico começa no 1º Domingo do Advento do ano civil anterior, então uma
        // data no fim do ano civil corrente (a partir do Advento) já pertence ao ano
        // litúrgico seguinte — daí calcular o início do advento do "próximo" ano litúrgico
        // (anoCivil + 1) e comparar contra ele.
        ZonedDateTime inicioAdventoProximoAnoLiturgico = calcularAdventoInicio(anoCivil + 1);

        if (zdt.isAfter(inicioAdventoProximoAnoLiturgico) || zdt.isEqual(inicioAdventoProximoAnoLiturgico)) {
            return anoCivil + 1;
        }
        return anoCivil;
    }

    /**
     * Resolve o ciclo trienal dominical (A, B ou C) com base na regra universal do ano nominal.
     * anoNominal % 3 == 1 -> A
     * anoNominal % 3 == 2 -> B
     * anoNominal % 3 == 0 -> C
     */
    public String resolveCicloLetra(int liturgicalYear) {
        int rem = Math.abs(liturgicalYear) % 3;
        return switch (rem) {
            case 1 -> "A";
            case 2 -> "B";
            case 0 -> "C";
            default -> "C";
        };
    }

    /**
     * Calcula o ano litúrgico de forma dinâmica a partir das entidades SolenidadeLiturgicaEntity
     * cadastradas e gerenciadas na base de dados.
     */
    public SaidaLiturgica calcularAnoLiturgico(int anoNominal, List<SolenidadeLiturgicaEntity> solenidadesDoBanco) {
        if (solenidadesDoBanco == null || solenidadesDoBanco.isEmpty()) {
            return calcularAnoLiturgico(anoNominal);
        }

        LocalDate dataInicio = calcularDataDomingoAdvento(anoNominal - 1);
        LocalDate dataFim = calcularDataDomingoAdvento(anoNominal).minusDays(1);
        String cicloLetra = resolveCicloLetra(anoNominal);

        Map<String, MarcoLiturgico> marcos = new LinkedHashMap<>();

        LocalDate pascoa = calcularPascoa(anoNominal);
        LocalDate adventoAtual = calcularDataDomingoAdvento(anoNominal);

        for (SolenidadeLiturgicaEntity s : solenidadesDoBanco) {
            if (!s.isAtivo()) {
                continue;
            }

            LocalDate dataMarco = CalendarioLiturgicoCnbbPolicy.resolverDataSolenidade(
                    anoNominal,
                    pascoa,
                    adventoAtual,
                    s.getTipoSolenidade(),
                    s.getMesFixo(),
                    s.getDiaFixo(),
                    s.getOffsetDiasPascoa(),
                    s.getRegraTransferencia());
            if (dataMarco == null) {
                continue;
            }

            CorLiturgica cor;
            try {
                cor = CorLiturgica.valueOf(s.getCorLiturgica().toUpperCase());
            } catch (Exception e) {
                cor = CorLiturgica.BRANCO;
            }

            marcos.put(s.getChave(), new MarcoLiturgico(
                    s.getChave(), s.getNome(), dataMarco, cor, s.getFatorDemanda()));
        }

        return new SaidaLiturgica(anoNominal, dataInicio, dataFim, cicloLetra, Collections.unmodifiableMap(marcos));
    }

    /**
     * Calcula o ano litúrgico completo (SaidaLiturgica) de forma estática como fallback.
     */
    public SaidaLiturgica calcularAnoLiturgico(int anoNominal) {
        LocalDate dataInicio = calcularDataDomingoAdvento(anoNominal - 1);
        LocalDate dataFim = calcularDataDomingoAdvento(anoNominal).minusDays(1);
        String cicloLetra = resolveCicloLetra(anoNominal);

        Map<String, MarcoLiturgico> marcos = new LinkedHashMap<>();

        // Marcos móveis
        marcos.put("QUARTA_CINZAS", new MarcoLiturgico(
                "QUARTA_CINZAS", "Quarta-feira de Cinzas",
                calcularQuartaDeCinzas(anoNominal),
                CorLiturgica.ROXO, 2.50));
        marcos.put("QUARTA_SANTA", new MarcoLiturgico(
                "QUARTA_SANTA", "Quarta-feira Santa",
                calcularQuartaSanta(anoNominal),
                CorLiturgica.ROXO, 2.00));
        marcos.put("QUINTA_SANTA", new MarcoLiturgico(
                "QUINTA_SANTA", "Quinta-feira Santa",
                calcularQuintaSanta(anoNominal),
                CorLiturgica.BRANCO, 3.00));
        marcos.put("SEXTA_SANTA", new MarcoLiturgico(
                "SEXTA_SANTA", "Sexta-feira da Paixão do Senhor",
                calcularSextaSanta(anoNominal),
                CorLiturgica.VERMELHO, 3.00));
        marcos.put("SABADO_SANTO", new MarcoLiturgico(
                "SABADO_SANTO", "Sábado Santo",
                calcularVesperaPascoa(anoNominal),
                CorLiturgica.BRANCO, 3.00));
        marcos.put("PASCOA", new MarcoLiturgico(
                "PASCOA", "Domingo de Páscoa",
                calcularPascoa(anoNominal),
                CorLiturgica.BRANCO, 3.00));
        marcos.put("ASCENSAO", new MarcoLiturgico(
                "ASCENSAO", "Ascensão do Senhor",
                calcularAscensao(anoNominal),
                CorLiturgica.BRANCO, 2.50));
        marcos.put("PENTECOSTES", new MarcoLiturgico(
                "PENTECOSTES", "Domingo de Pentecostes",
                calcularPentecostes(anoNominal),
                CorLiturgica.VERMELHO, 3.00));
        marcos.put("SANTISSIMA_TRINDADE", new MarcoLiturgico(
                "SANTISSIMA_TRINDADE", "Santíssima Trindade",
                calcularSantissimaTrindade(anoNominal),
                CorLiturgica.BRANCO, 2.50));
        marcos.put("CORPUS_CHRISTI", new MarcoLiturgico(
                "CORPUS_CHRISTI", "Corpus Christi",
                calcularCorpusChristi(anoNominal),
                CorLiturgica.BRANCO, 3.00));
        marcos.put("SAGRADO_CORACAO", new MarcoLiturgico(
                "SAGRADO_CORACAO", "Sagrado Coração de Jesus",
                calcularSagradoCoracao(anoNominal),
                CorLiturgica.BRANCO, 2.50));
        marcos.put("CRISTO_REI", new MarcoLiturgico(
                "CRISTO_REI", "Nosso Senhor Jesus Cristo, Rei do Universo",
                calcularCristoRei(anoNominal),
                CorLiturgica.BRANCO, 2.50));
        marcos.put("EPIFANIA", new MarcoLiturgico(
                "EPIFANIA", "Epifania do Senhor",
                calcularEpifania(anoNominal),
                CorLiturgica.BRANCO, 2.50));
        marcos.put("BATISMO_DO_SENHOR", new MarcoLiturgico(
                "BATISMO_DO_SENHOR", "Batismo do Senhor",
                calcularBatismoDoSenhor(anoNominal),
                CorLiturgica.BRANCO, 2.50));

        // Solenidades fixas (Santoral)
        marcos.put("MAE_DE_DEUS", new MarcoLiturgico(
                "MAE_DE_DEUS", "Santa Maria, Mãe de Deus",
                LocalDate.of(anoNominal, 1, 1),
                CorLiturgica.BRANCO, 3.00));
        marcos.put("SAO_JOSE", new MarcoLiturgico(
                "SAO_JOSE", "São José, Esposo da Virgem Maria",
                LocalDate.of(anoNominal, 3, 19),
                CorLiturgica.BRANCO, 3.00));
        marcos.put("ANUNCIACAO_SENHOR", new MarcoLiturgico(
                "ANUNCIACAO_SENHOR", "Anunciação do Senhor",
                LocalDate.of(anoNominal, 3, 25),
                CorLiturgica.BRANCO, 3.00));
        marcos.put("NATIVIDADE_JOAO_BATISTA", new MarcoLiturgico(
                "NATIVIDADE_JOAO_BATISTA", "Natividade de São João Batista",
                LocalDate.of(anoNominal, 6, 24),
                CorLiturgica.BRANCO, 3.00));
        marcos.put("SAO_PEDRO_SAO_PAULO", new MarcoLiturgico(
                "SAO_PEDRO_SAO_PAULO", "São Pedro e São Paulo, Apóstolos",
                CalendarioLiturgicoCnbbPolicy.transferirParaDomingoSeguinteCnbb(LocalDate.of(anoNominal, 6, 29)),
                CorLiturgica.VERMELHO, 3.00));
        marcos.put("ASSUNCAO_NOSSA_SENHORA", new MarcoLiturgico(
                "ASSUNCAO_NOSSA_SENHORA", "Assunção de Nossa Senhora",
                CalendarioLiturgicoCnbbPolicy.transferirParaDomingoSeguinteCnbb(LocalDate.of(anoNominal, 8, 15)),
                CorLiturgica.BRANCO, 3.00));
        marcos.put("NOSSA_SENHORA_APARECIDA", new MarcoLiturgico(
                "NOSSA_SENHORA_APARECIDA", "Nossa Senhora da Conceição Aparecida",
                LocalDate.of(anoNominal, 10, 12),
                CorLiturgica.BRANCO, 3.00));
        marcos.put("TODOS_OS_SANTOS", new MarcoLiturgico(
                "TODOS_OS_SANTOS", "Todos os Santos",
                CalendarioLiturgicoCnbbPolicy.transferirParaDomingoSeguinteCnbb(LocalDate.of(anoNominal, 11, 1)),
                CorLiturgica.BRANCO, 3.00));
        marcos.put("IMACULADA_CONCEICAO", new MarcoLiturgico(
                "IMACULADA_CONCEICAO", "Imaculada Conceição de Nossa Senhora",
                LocalDate.of(anoNominal, 12, 8),
                CorLiturgica.BRANCO, 3.00));
        marcos.put("NATAL_SENHOR", new MarcoLiturgico(
                "NATAL_SENHOR", "Natal do Senhor",
                LocalDate.of(anoNominal, 12, 25),
                CorLiturgica.BRANCO, 3.00));

        return new SaidaLiturgica(anoNominal, dataInicio, dataFim, cicloLetra, Collections.unmodifiableMap(marcos));
    }
}
