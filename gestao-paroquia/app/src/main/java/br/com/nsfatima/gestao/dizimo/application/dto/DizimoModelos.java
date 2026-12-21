package br.com.nsfatima.gestao.dizimo.application.dto;

import br.com.nsfatima.gestao.dizimo.domain.type.CriterioElegibilidadeSorteio;
import br.com.nsfatima.gestao.dizimo.domain.type.MeioDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.SituacaoAssiduidade;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDizimista;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusEntregaSorteio;
import br.com.nsfatima.gestao.dizimo.domain.type.TipoDevolucao;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/** Comandos e projeções puras da camada de aplicação do módulo Dízimo. */
public interface DizimoModelos {

    public record CadastrarDizimistaComando(
            UUID fielId,
            UUID unidadeTerritorialId,
            String nomeParaIntencao,
            LocalDate dataAniversarioMatrimonio,
            Integer diaPreferencial,
            BigDecimal valorCompromisso,
            MeioDevolucao meioPreferencial,
            LocalDate dataAdesao,
            boolean consentimentoAceito,
            boolean autorizarIntencaoAniversario,
            boolean autorizarParticipacaoSorteio
    ) {
    }

    public record AtualizarDizimistaComando(
            UUID unidadeTerritorialId,
            String nomeParaIntencao,
            LocalDate dataAniversarioMatrimonio,
            Integer diaPreferencial,
            BigDecimal valorCompromisso,
            MeioDevolucao meioPreferencial,
            boolean autorizarIntencaoAniversario,
            boolean autorizarParticipacaoSorteio
    ) {
    }

    public record RegistrarDevolucaoComando(
            UUID dizimistaId,
            YearMonth competencia,
            TipoDevolucao tipoDevolucao,
            BigDecimal valor,
            LocalDate dataDevolucao,
            MeioDevolucao meioPagamento,
            UUID unidadeTerritorialId,
            String observacaoInterna
    ) {
    }

    public record FiltroDevolucoes(
            YearMonth competencia,
            UUID unidadeTerritorialId,
            UUID dizimistaId,
            MeioDevolucao meioPagamento,
            StatusDevolucao status
    ) {
    }

    public record ExecutarSorteioComando(
            YearMonth competencia,
            UUID unidadeTerritorialId,
            String descricaoPresente,
            CriterioElegibilidadeSorteio criterioElegibilidade,
            int excluirGanhadoresMeses
    ) {
    }

    public record DizimistaResumoDTO(
            UUID id,
            UUID fielId,
            String codigoDizimista,
            String nomeExibicao,
            String nomeParaIntencao,
            UUID unidadeTerritorialId,
            String unidadeNome,
            LocalDate dataAniversarioMatrimonio,
            LocalDate dataNascimento,
            String emailContato,
            String celularContato,
            Integer diaPreferencial,
            BigDecimal valorCompromisso,
            MeioDevolucao meioPreferencial,
            StatusDizimista status,
            LocalDate dataAdesao,
            boolean autorizarIntencaoAniversario,
            boolean autorizarParticipacaoSorteio,
            boolean permitirDivulgacaoAniversarioFiel,
            String motivoStatus,
            boolean devolveuNaCompetencia,
            int mesesConsecutivosSemDevolucao,
            SituacaoAssiduidade situacaoAssiduidade,
            boolean incluiValoresFinanceiros
    ) {
    }

    public record DizimistaDetalheDTO(
            DizimistaResumoDTO dizimista,
            Map<String, Boolean> historico12Meses,
            List<DevolucaoDTO> devolucoes
    ) {
    }

    public record DevolucaoDTO(
            UUID id,
            UUID dizimistaId,
            String codigoDizimista,
            String nomeDizimista,
            String competencia,
            TipoDevolucao tipoDevolucao,
            BigDecimal valor,
            LocalDate dataDevolucao,
            MeioDevolucao meioPagamento,
            UUID unidadeTerritorialId,
            String unidadeNome,
            String numeroRecibo,
            StatusDevolucao status,
            String observacaoInterna,
            String motivoEstorno,
            Instant estornadoEmUtc,
            String estornadoPor,
            boolean podeEstornar
    ) {
    }

    public record AssiduidadeResumoDTO(
            String competencia,
            int totalAtivos,
            int totalComDevolucao,
            int totalSemDevolucao,
            int totalAtencaoPastoral,
            double percentualCobertura,
            BigDecimal totalValorConfirmado,
            List<DizimistaResumoDTO> itens
    ) {
    }

    public record AniversarianteDTO(
            UUID dizimistaId,
            String nomeExibicao,
            int dia,
            int mes,
            String tipoAniversario,
            UUID unidadeTerritorialId,
            String unidadeNome
    ) {
    }

    public record PreviaSorteioDTO(
            String competencia,
            CriterioElegibilidadeSorteio criterioElegibilidade,
            int excluirGanhadoresMeses,
            int totalElegiveis,
            List<String> codigosElegiveis
    ) {
    }

    public record SorteioDTO(
            UUID id,
            String competencia,
            UUID unidadeTerritorialId,
            String unidadeNome,
            String descricaoPresente,
            CriterioElegibilidadeSorteio criterioElegibilidade,
            int excluirGanhadoresMeses,
            int totalElegiveis,
            UUID dizimistaGanhadorId,
            String nomeGanhadorExibicao,
            StatusEntregaSorteio statusEntrega,
            LocalDate dataEntrega,
            String entreguePor,
            String observacaoEntrega,
            Instant realizadoEmUtc,
            String realizadoPor
    ) {
    }

    public record TotalPorChaveDTO(String chave, long quantidade, BigDecimal valorTotal) {
    }

    public record EvolucaoMensalDTO(
            String competencia,
            long quantidadeDevolucoes,
            long contribuintesUnicos,
            BigDecimal valorConfirmado,
            BigDecimal valorEstornado
    ) {
    }

    public record RelatorioSinteticoDTO(
            int ano,
            UUID unidadeTerritorialId,
            String unidadeNome,
            BigDecimal totalArrecadado,
            BigDecimal totalEstornado,
            long totalDevolucoesConfirmadas,
            long contribuintesUnicosNoAno,
            BigDecimal ticketMedio,
            List<EvolucaoMensalDTO> evolucaoMensal,
            List<TotalPorChaveDTO> porTipoDevolucao,
            List<TotalPorChaveDTO> porMeioPagamento,
            List<TotalPorChaveDTO> porComunidade
    ) {
    }

    public record AssiduidadePorComunidadeDTO(
            UUID unidadeTerritorialId,
            String unidadeNome,
            int ativos,
            int comDevolucao,
            int semDevolucao,
            int atencaoPastoral,
            double percentualCobertura,
            BigDecimal valorRealizado,
            BigDecimal valorCompromissoEstimado
    ) {
    }

    public record RelatorioGerencialDTO(
            String competencia,
            UUID unidadeTerritorialId,
            String unidadeNome,
            int totalAtivos,
            int totalPausados,
            int totalEncerrados,
            int novasAdesoesNoMes,
            double taxaAssiduidadePercentual,
            BigDecimal totalRealizado,
            BigDecimal totalCompromissoEstimado,
            BigDecimal variacaoMesAnterior,
            BigDecimal variacaoAnoAnterior,
            BigDecimal ticketMedio,
            long qtdAssiduos,
            long qtdIrregulares,
            long qtdSemDevolucaoRecente,
            long qtdNovos,
            long totalAniversariantesNoMes,
            long totalSorteiosNoMes,
            long totalLembrancasEntregues,
            List<AssiduidadePorComunidadeDTO> porComunidade,
            List<TotalPorChaveDTO> porMeioPagamento,
            List<DizimistaResumoDTO> atencaoPastoral
    ) {
    }

    public record MeuDizimoDTO(
            boolean cadastrado,
            DizimistaResumoDTO dizimista,
            Map<String, Boolean> historico12Meses,
            List<DevolucaoDTO> devolucoes,
            RelatorioSinteticoDTO resumoComunitario
    ) {
    }
}
