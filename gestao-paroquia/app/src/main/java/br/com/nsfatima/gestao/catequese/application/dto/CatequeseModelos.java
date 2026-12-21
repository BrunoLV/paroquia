package br.com.nsfatima.gestao.catequese.application.dto;

import br.com.nsfatima.gestao.calendario.domain.port.AgendamentoEventoPastoralPort.StatusResultadoAgendamento;
import br.com.nsfatima.gestao.catequese.domain.model.AgendamentoCelebracaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.model.DiarioBordoCatequese.ConteudoTrabalhado;
import br.com.nsfatima.gestao.catequese.domain.model.ItinerarioCatequetico.EtapaItinerario;
import br.com.nsfatima.gestao.catequese.domain.model.ItinerarioCatequetico.MaterialDidaticoItinerario;
import br.com.nsfatima.gestao.catequese.domain.policy.AcompanhamentoFrequenciaPolicy.ResumoFrequencia;
import br.com.nsfatima.gestao.catequese.domain.type.CondicaoCatecumenal;
import br.com.nsfatima.gestao.catequese.domain.type.ModalidadeCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.ModeloItinerario;
import br.com.nsfatima.gestao.catequese.domain.type.QualificacaoCatequista;
import br.com.nsfatima.gestao.catequese.domain.type.StatusCelebracaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.StatusEncontroTurma;
import br.com.nsfatima.gestao.catequese.domain.type.StatusInscricaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.StatusPlanoCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.StatusPresencaEncontro;
import br.com.nsfatima.gestao.catequese.domain.type.StatusTurmaCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.TipoCelebracaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.TipoEventoTurma;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

/** Comandos e projeções imutáveis da camada de aplicação do módulo Catequese. */
public interface CatequeseModelos {

    record SalvarPlanoComando(
            int anoReferencia,
            UUID unidadeTerritorialId,
            String titulo,
            String diretrizDiocesana,
            String objetivosPastorais,
            String planoFormacaoCatequistas,
            String planoEncontrosFamilias,
            int idadeMinimaInfantil,
            int idadeMinimaCrisma,
            int idadeMinimaAdultos) {
    }

    public record PlanoView(
            UUID id,
            int anoReferencia,
            UUID unidadeTerritorialId,
            String unidadeTerritorialNome,
            String titulo,
            String diretrizDiocesana,
            String objetivosPastorais,
            String planoFormacaoCatequistas,
            String planoEncontrosFamilias,
            int idadeMinimaInfantil,
            int idadeMinimaCrisma,
            int idadeMinimaAdultos,
            StatusPlanoCatequese status,
            String homologadoPor,
            Instant homologadoEmUtc) {
    }

    public record SalvarItinerarioComando(
            String codigo,
            String nome,
            ModalidadeCatequese modalidade,
            ModeloItinerario modeloItinerario,
            String descricao,
            boolean ativo,
            List<EtapaItinerario> etapas,
            List<MaterialDidaticoItinerario> materiais) {
    }

    public record SalvarMinistroComando(
            UUID fielId,
            LocalDate dataInstituicao,
            String dioceseInstituicao,
            String referenciaDecreto,
            LocalDate termoProtecaoMenoresEm,
            LocalDate termoProtecaoMenoresValidoAte,
            boolean ativo) {
    }

    public record MinistroView(
            UUID id,
            UUID fielId,
            String fielNome,
            LocalDate dataInstituicao,
            String dioceseInstituicao,
            String referenciaDecreto,
            LocalDate termoProtecaoMenoresEm,
            LocalDate termoProtecaoMenoresValidoAte,
            boolean termoVigente,
            boolean ativo) {
    }

    public record SalvarTurmaComando(
            UUID planoCatequeseId,
            UUID itinerarioId,
            UUID etapaItinerarioId,
            UUID unidadeTerritorialId,
            UUID organizacaoId,
            UUID localId,
            String codigo,
            String nome,
            ModalidadeCatequese modalidade,
            ModeloItinerario modeloItinerario,
            String diaSemana,
            LocalTime horarioInicio,
            LocalTime horarioFim,
            LocalDate dataInicio,
            LocalDate dataFimPrevista,
            int capacidadeVagas,
            StatusTurmaCatequese status) {
    }

    public record AlocarCatequistaComando(
            UUID fielId,
            String papelNaTurma) {
    }

    public record CatequistaView(
            UUID id,
            UUID fielId,
            String fielNome,
            QualificacaoCatequista qualificacao,
            String papelNaTurma) {
    }

    public record TurmaView(
            UUID id,
            UUID planoCatequeseId,
            UUID itinerarioId,
            String itinerarioNome,
            UUID etapaItinerarioId,
            boolean semItinerarioVinculado,
            UUID unidadeTerritorialId,
            String unidadeTerritorialNome,
            UUID organizacaoId,
            UUID localId,
            String codigo,
            String nome,
            ModalidadeCatequese modalidade,
            ModeloItinerario modeloItinerario,
            String diaSemana,
            LocalTime horarioInicio,
            LocalTime horarioFim,
            LocalDate dataInicio,
            LocalDate dataFimPrevista,
            int capacidadeVagas,
            long totalInscritosAtivos,
            StatusTurmaCatequese status,
            List<CatequistaView> catequistas) {
    }

    public record AgendarEncontroComando(
            TipoEventoTurma tipoEventoTurma,
            String titulo,
            String descricao,
            Instant dataHoraInicioUtc,
            Instant dataHoraFimUtc,
            UUID localId,
            List<UUID> ativoIds,
            UUID encontroConteudoId,
            int repeticoesSemanais) {
    }

    public record EncontroView(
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
            StatusEncontroTurma status,
            StatusResultadoAgendamento statusCalendario,
            String mensagemCalendario) {
    }

    public record PresencaItemInput(UUID inscricaoId, StatusPresencaEncontro statusPresenca) {
    }

    public record RegistrarDiarioComando(
            UUID encontroTurmaId,
            LocalDate dataAtividade,
            String tituloAtividade,
            String resumoAtividades,
            String materiaisUtilizados,
            String encaminhamentosProximoEncontro,
            String observacoesPastorais,
            List<ConteudoTrabalhado> conteudosTrabalhados,
            List<PresencaItemInput> presencas) {
    }

    public record PresencaView(UUID inscricaoId, String catequizandoNome, StatusPresencaEncontro statusPresenca) {
    }

    public record DiarioBordoView(
            UUID id,
            UUID turmaId,
            UUID encontroTurmaId,
            LocalDate dataAtividade,
            String tituloAtividade,
            String resumoAtividades,
            String materiaisUtilizados,
            String encaminhamentosProximoEncontro,
            String observacoesPastorais,
            List<ConteudoTrabalhado> conteudosTrabalhados,
            List<PresencaView> presencas) {
    }

    public record CriarInscricaoComando(
            UUID turmaId,
            UUID catequizandoFielId,
            ModalidadeCatequese modalidade,
            UUID unidadeTerritorialId,
            LocalDate dataInscricao,
            boolean jaBatizado,
            boolean jaFezPrimeiraEucaristia,
            boolean jaCrismado,
            CondicaoCatecumenal condicaoCatecumenal,
            String paroquiaBatismo,
            String dioceseBatismo,
            String livroBatismo,
            String folhaBatismo,
            String termoBatismo,
            UUID responsavelFielId,
            String responsavelNome,
            String responsavelCpf,
            String parentescoResponsavel,
            boolean consentimentoLgpdAceito,
            String necessidadeAdaptacaoPedagogica,
            String observacaoAcompanhamento,
            String motivoAdmissaoTardia) {
    }

    public record DecidirAdmissaoTardiaComando(boolean acolher, String parecerDiscernimento) {
    }

    public record InscricaoView(
            UUID id,
            UUID turmaId,
            String turmaNome,
            UUID catequizandoFielId,
            String catequizandoNome,
            ModalidadeCatequese modalidade,
            UUID unidadeTerritorialId,
            String unidadeTerritorialNome,
            LocalDate dataInscricao,
            boolean jaBatizado,
            boolean jaFezPrimeiraEucaristia,
            boolean jaCrismado,
            CondicaoCatecumenal condicaoCatecumenal,
            String paroquiaBatismo,
            String dioceseBatismo,
            String responsavelNome,
            String responsavelCpfMascarado,
            String parentescoResponsavel,
            boolean consentimentoLgpdAceito,
            String necessidadeAdaptacaoPedagogica,
            String observacaoAcompanhamento,
            boolean admissaoTardia,
            String motivoAdmissaoTardia,
            String parecerDiscernimento,
            String discernimentoDecididoPor,
            Instant discernimentoDecididoEmUtc,
            StatusInscricaoCatequese status,
            ResumoFrequencia frequencia,
            List<String> pendenciasSacramentais) {
    }

    public record ParticipanteCelebracaoInput(
            UUID inscricaoId,
            String padrinhoNome,
            boolean padrinhoConfirmado,
            boolean presenteNaCelebracao) {
    }

    public record AgendarCelebracaoComando(
            UUID turmaId,
            TipoCelebracaoCatequese tipoCelebracao,
            String titulo,
            Instant dataHoraInicioUtc,
            Instant dataHoraFimUtc,
            UUID unidadeTerritorialId,
            UUID localId,
            List<UUID> ativoIds,
            UUID ministroClerigoId,
            String observacoesLiturgicas,
            List<ParticipanteCelebracaoInput> participantes) {
    }

    public record ParticipanteCelebracaoView(
            UUID id,
            UUID inscricaoId,
            String catequizandoNome,
            String padrinhoNome,
            boolean padrinhoConfirmado,
            boolean presenteNaCelebracao,
            UUID assentoSacramentalId) {
    }

    public record CelebracaoView(
            UUID id,
            UUID turmaId,
            String turmaNome,
            TipoCelebracaoCatequese tipoCelebracao,
            String titulo,
            Instant dataHoraInicioUtc,
            Instant dataHoraFimUtc,
            UUID unidadeTerritorialId,
            String unidadeTerritorialNome,
            UUID localId,
            List<UUID> ativoIds,
            UUID ministroClerigoId,
            UUID eventoCalendarioId,
            String observacoesLiturgicas,
            StatusCelebracaoCatequese status,
            boolean permiteGerarRascunhoAssento,
            List<ParticipanteCelebracaoView> participantes) {
    }

    public record ResultadoGeracaoRascunhos(
            UUID agendamentoId,
            int rascunhosGerados,
            List<UUID> assentoIds) {
    }

    public record ResultadoAlocacaoCatequista(
            TurmaView turma,
            String alerta) {
    }

    public record MinhaCatequeseView(
            List<InscricaoView> inscricoes,
            List<EncontroView> proximosEncontros,
            List<CelebracaoView> celebracoes) {
    }

    public record CelebracaoResumo(AgendamentoCelebracaoCatequese celebracao, int totalParticipantes) {
    }

    public record ContextoAcessoResumo(
            String nivel,
            boolean podeGerenciarPlanos,
            boolean podeHomologarPlano,
            boolean podeGerenciarMinistros,
            boolean podeGerenciarItinerarios,
            boolean podeGerenciarTurmas,
            boolean podeGerenciarInscricoes,
            boolean podeDecidirAdmissaoTardia,
            boolean podeGerenciarCelebracoes,
            boolean podeGerarRascunhosSacramentos,
            boolean podeVerRelatorioGerencial,
            List<UUID> turmasDoCatequista) {
    }

    record ContagemRotulo(String chave, String rotulo, long total) {
    }

    record ResumoPorComunidade(
            UUID unidadeTerritorialId,
            String unidadeTerritorialNome,
            long totalTurmas,
            long turmasSemItinerario,
            long totalInscritosAtivos,
            long totalCelebracoes) {
    }

    record RelatorioSinteticoCatequese(
            int ano,
            UUID unidadeTerritorialId,
            long totalTurmas,
            long turmasEmAndamento,
            long turmasSemItinerario,
            long totalInscritosAtivos,
            long totalCatequistasAlocados,
            long totalCelebracoes,
            List<ContagemRotulo> inscritosPorModalidade,
            List<ContagemRotulo> turmasPorModelo,
            List<ResumoPorComunidade> porComunidade,
            List<ContagemRotulo> celebracoesPorTipo) {
    }

    record TurmaCoberturaItem(
            UUID turmaId,
            String codigo,
            String nome,
            String modalidade,
            String unidadeTerritorialNome,
            boolean semItinerarioVinculado,
            long inscritosAtivos,
            long capacidadeVagas,
            long encontrosAgendados,
            long registrosDiario,
            int conteudosTrabalhados) {
    }

    record AtencaoPastoralItem(
            UUID inscricaoId,
            String catequizandoNome,
            String turmaNome,
            String unidadeTerritorialNome,
            int totalEncontros,
            int faltasConsecutivasAtuais,
            BigDecimal percentualParticipacao,
            String motivoAtencao) {
    }

    record DiscernimentoPendenteItem(
            UUID inscricaoId,
            String catequizandoNome,
            String turmaNome,
            String unidadeTerritorialNome,
            String dataInscricao,
            String motivoAdmissaoTardia) {
    }

    record CelebracaoRascunhosItem(
            UUID celebracaoId,
            String titulo,
            String tipoCelebracao,
            String turmaNome,
            String dataCelebracao,
            int totalParticipantes,
            int rascunhosGerados) {
    }

    record RelatorioGerencialCatequese(
            int ano,
            UUID unidadeTerritorialId,
            long totalTurmasSemItinerario,
            long totalDiscernimentosPendentes,
            long totalAtencaoPastoral,
            long totalRascunhosPendentes,
            List<TurmaCoberturaItem> turmas,
            List<AtencaoPastoralItem> atencaoPastoral,
            List<DiscernimentoPendenteItem> discernimentosPendentes,
            List<CelebracaoRascunhosItem> celebracoesSacramentais) {
    }
}
