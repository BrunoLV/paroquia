package br.com.nsfatima.gestao.dizimo.domain.policy;

import br.com.nsfatima.gestao.dizimo.domain.model.DevolucaoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.model.Dizimista;
import br.com.nsfatima.gestao.dizimo.domain.type.SituacaoAssiduidade;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.TipoDevolucao;
import java.time.YearMonth;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Policy pura e stateless de cálculo de assiduidade mensal (CNBB Doc. 106).
 * Adota exclusivamente vocabulário pastoral não punitivo: jamais calcula juros, multas ou dívida.
 */
public final class PoliticaAssiduidadeDizimista {

    private static final int JANELA_MESES_CLASSIFICACAO = 6;
    private static final int JANELA_MESES_MAPA = 12;
    private static final double LIMIAR_ASSIDUO = 0.80;
    private static final double LIMIAR_IRREGULAR = 0.40;
    private static final int MESES_SEM_DEVOLUCAO_ATENCAO = 3;

    public ResultadoAssiduidade avaliar(
            Dizimista dizimista,
            List<DevolucaoDizimo> devolucoes,
            YearMonth competenciaReferencia) {
        Set<YearMonth> competenciasPagas = extrairCompetenciasMensaisConfirmadas(devolucoes);
        YearMonth mesAdesao = YearMonth.from(dizimista.getDataAdesao());
        boolean devolveuNaCompetencia = competenciasPagas.contains(competenciaReferencia);
        int consecutivos = contarConsecutivosSemDevolucao(competenciasPagas, mesAdesao, competenciaReferencia);
        SituacaoAssiduidade situacao = classificar(competenciasPagas, mesAdesao, competenciaReferencia, consecutivos);
        Map<String, Boolean> mapa12Meses = montarMapa12Meses(competenciasPagas, competenciaReferencia);
        return new ResultadoAssiduidade(devolveuNaCompetencia, consecutivos, situacao, mapa12Meses);
    }

    private Set<YearMonth> extrairCompetenciasMensaisConfirmadas(List<DevolucaoDizimo> devolucoes) {
        if (devolucoes == null || devolucoes.isEmpty()) {
            return Set.of();
        }
        return devolucoes.stream()
                .filter(d -> d.getStatus() == StatusDevolucao.CONFIRMADA
                        && d.getTipoDevolucao() == TipoDevolucao.MENSAL)
                .map(DevolucaoDizimo::getCompetencia)
                .collect(Collectors.toSet());
    }

    private int contarConsecutivosSemDevolucao(
            Set<YearMonth> pagas,
            YearMonth mesAdesao,
            YearMonth referencia) {
        int consecutivos = 0;
        for (int i = 0; i < JANELA_MESES_MAPA; i++) {
            YearMonth mes = referencia.minusMonths(i);
            if (mes.isBefore(mesAdesao) || pagas.contains(mes)) {
                break;
            }
            consecutivos++;
        }
        return consecutivos;
    }

    private SituacaoAssiduidade classificar(
            Set<YearMonth> pagas,
            YearMonth mesAdesao,
            YearMonth referencia,
            int consecutivos) {
        if (mesAdesao.equals(referencia) || mesAdesao.isAfter(referencia)) {
            return SituacaoAssiduidade.NOVO;
        }
        int elegiveis = 0;
        int cumpridos = 0;
        for (int i = 0; i < JANELA_MESES_CLASSIFICACAO; i++) {
            YearMonth mes = referencia.minusMonths(i);
            if (mes.isBefore(mesAdesao)) {
                continue;
            }
            elegiveis++;
            if (pagas.contains(mes)) {
                cumpridos++;
            }
        }
        if (elegiveis == 0) {
            return SituacaoAssiduidade.NOVO;
        }
        if (consecutivos >= MESES_SEM_DEVOLUCAO_ATENCAO) {
            return SituacaoAssiduidade.SEM_DEVOLUCAO_RECENTE;
        }
        double taxa = (double) cumpridos / elegiveis;
        if (taxa >= LIMIAR_ASSIDUO) {
            return SituacaoAssiduidade.ASSIDUO;
        }
        return taxa >= LIMIAR_IRREGULAR
                ? SituacaoAssiduidade.IRREGULAR
                : SituacaoAssiduidade.SEM_DEVOLUCAO_RECENTE;
    }

    private Map<String, Boolean> montarMapa12Meses(Set<YearMonth> pagas, YearMonth referencia) {
        Map<String, Boolean> mapa = new LinkedHashMap<>();
        for (int i = JANELA_MESES_MAPA - 1; i >= 0; i--) {
            YearMonth mes = referencia.minusMonths(i);
            mapa.put(mes.toString(), pagas.contains(mes));
        }
        return mapa;
    }

    public record ResultadoAssiduidade(
            boolean devolveuNaCompetencia,
            int mesesConsecutivosSemDevolucao,
            SituacaoAssiduidade situacao,
            Map<String, Boolean> historico12Meses
    ) {
    }
}
