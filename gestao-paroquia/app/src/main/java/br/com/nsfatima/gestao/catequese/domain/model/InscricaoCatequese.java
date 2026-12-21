package br.com.nsfatima.gestao.catequese.domain.model;

import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.type.CondicaoCatecumenal;
import br.com.nsfatima.gestao.catequese.domain.type.ModalidadeCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.StatusInscricaoCatequese;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Inscrição de catequizando sempre vinculada a um {@code Fiel} existente.
 * Aplica salvaguarda LGPD Art. 14 § 1º (menor de 18 exige responsável e consentimento),
 * gratuidade sacramental (Cân. 848) e zero campo de foro interno/confissão (Cân. 983).
 */
public record InscricaoCatequese(
        UUID id,
        UUID turmaId,
        UUID catequizandoFielId,
        ModalidadeCatequese modalidade,
        UUID unidadeTerritorialId,
        LocalDate dataInscricao,
        DadosBatismoPrevio batismoPrevio,
        DadosResponsavelLegal responsavel,
        boolean consentimentoLgpdAceito,
        Instant consentimentoDataHoraUtc,
        String necessidadeAdaptacaoPedagogica,
        String observacaoAcompanhamento,
        DadosAdmissaoTardia admissaoTardia,
        StatusInscricaoCatequese status) {

    public InscricaoCatequese {
        if (id == null || catequizandoFielId == null || modalidade == null || unidadeTerritorialId == null) {
            throw new CatequeseDomainException("Dados obrigatórios da inscrição não informados.");
        }
        if (dataInscricao == null) {
            throw new CatequeseDomainException("Data de inscrição é obrigatória.");
        }
        if (batismoPrevio == null) {
            throw new CatequeseDomainException("Situação sacramental prévia é obrigatória.");
        }
        if (admissaoTardia == null) {
            admissaoTardia = DadosAdmissaoTardia.nenhuma();
        }
        if (status == null) {
            status = StatusInscricaoCatequese.INSCRITA;
        }
    }

    /** Valida a salvaguarda LGPD Art. 14 § 1º para menores de 18 anos. */
    public static void validarMenorIdade(boolean menorDe18, DadosResponsavelLegal responsavel, boolean consentimento) {
        if (!consentimento) {
            throw new CatequeseDomainException("O consentimento específico LGPD é obrigatório para a inscrição.");
        }
        if (menorDe18) {
            if (responsavel == null || responsavel.nome() == null || responsavel.nome().isBlank()) {
                throw new CatequeseDomainException(
                        "Para catequizando menor de 18 anos, o nome do responsável legal é obrigatório "
                                + "(LGPD Art. 14).");
            }
            if (!cpfValido(responsavel.cpf())) {
                throw new CatequeseDomainException(
                        "Para catequizando menor de 18 anos, o CPF do responsável legal deve ser válido.");
            }
        }
    }

    /** Registra decisão colegiada de discernimento sobre admissão tardia (acolher ou fila de espera). */
    public InscricaoCatequese decidirAdmissaoTardia(
            boolean acolher,
            String parecer,
            String decididoPor,
            Instant decididoEmUtc) {
        if (status != StatusInscricaoCatequese.EM_DISCERNIMENTO_ADMISSAO_TARDIA) {
            throw new CatequeseDomainException("Apenas inscrições em discernimento tardio podem receber esta decisão.");
        }
        if (parecer == null || parecer.isBlank()) {
            throw new CatequeseDomainException("O parecer de discernimento pastoral é obrigatório.");
        }
        StatusInscricaoCatequese novoStatus = acolher
                ? StatusInscricaoCatequese.EM_CAMINHADA
                : StatusInscricaoCatequese.FILA_ESPERA;
        UUID novaTurmaId = acolher ? turmaId : null;
        return new InscricaoCatequese(
                id, novaTurmaId, catequizandoFielId, modalidade, unidadeTerritorialId, dataInscricao,
                batismoPrevio, responsavel, consentimentoLgpdAceito, consentimentoDataHoraUtc,
                necessidadeAdaptacaoPedagogica, observacaoAcompanhamento,
                new DadosAdmissaoTardia(true, admissaoTardia.motivo(), parecer.trim(), decididoPor, decididoEmUtc),
                novoStatus);
    }

    /** Atualiza o status da inscrição. */
    public InscricaoCatequese comStatus(StatusInscricaoCatequese novoStatus) {
        return new InscricaoCatequese(
                id, turmaId, catequizandoFielId, modalidade, unidadeTerritorialId, dataInscricao,
                batismoPrevio, responsavel, consentimentoLgpdAceito, consentimentoDataHoraUtc,
                necessidadeAdaptacaoPedagogica, observacaoAcompanhamento, admissaoTardia, novoStatus);
    }

    /** Transfere a inscrição para outra turma mantendo o histórico. */
    public InscricaoCatequese transferirPara(UUID novaTurmaId) {
        return new InscricaoCatequese(
                id, novaTurmaId, catequizandoFielId, modalidade, unidadeTerritorialId, dataInscricao,
                batismoPrevio, responsavel, consentimentoLgpdAceito, consentimentoDataHoraUtc,
                necessidadeAdaptacaoPedagogica, observacaoAcompanhamento, admissaoTardia,
                StatusInscricaoCatequese.TRANSFERIDA_TURMA);
    }

    /** Anonimiza dados pessoais sensíveis após evento LGPD Art. 16. */
    public InscricaoCatequese anonimizarPorLgpd() {
        return new InscricaoCatequese(
                id,
                turmaId,
                catequizandoFielId,
                modalidade,
                unidadeTerritorialId,
                dataInscricao,
                batismoPrevio,
                new DadosResponsavelLegal(null, null, null, null),
                false,
                consentimentoDataHoraUtc,
                null,
                null,
                new DadosAdmissaoTardia(admissaoTardia.tardia(), null, null, null, admissaoTardia.decididoEmUtc()),
                StatusInscricaoCatequese.DESLIGADA);
    }

    private static boolean cpfValido(String cpfBruto) {
        if (cpfBruto == null) {
            return false;
        }
        String digitos = cpfBruto.replaceAll("\\D", "");
        if (digitos.length() != 11 || digitos.chars().distinct().count() == 1) {
            return false;
        }
        int soma1 = 0;
        for (int i = 0; i < 9; i++) {
            soma1 += (digitos.charAt(i) - '0') * (10 - i);
        }
        int dv1 = (soma1 * 10) % 11;
        dv1 = dv1 == 10 ? 0 : dv1;
        if (dv1 != (digitos.charAt(9) - '0')) {
            return false;
        }
        int soma2 = 0;
        for (int i = 0; i < 10; i++) {
            soma2 += (digitos.charAt(i) - '0') * (11 - i);
        }
        int dv2 = (soma2 * 10) % 11;
        dv2 = dv2 == 10 ? 0 : dv2;
        return dv2 == (digitos.charAt(10) - '0');
    }

    /** Situação sacramental prévia e condição catecumenal (Cân. 206). */
    public record DadosBatismoPrevio(
            boolean jaBatizado,
            boolean jaFezPrimeiraEucaristia,
            boolean jaCrismado,
            CondicaoCatecumenal condicaoCatecumenal,
            String paroquiaBatismo,
            String dioceseBatismo,
            String livroBatismo,
            String folhaBatismo,
            String termoBatismo) {
    }

    /** Identificação do responsável legal de menor (cifrada em repouso). */
    public record DadosResponsavelLegal(
            UUID fielId,
            String nome,
            String cpf,
            String parentesco) {
    }

    /** Registro do discernimento pastoral em admissões tardias. */
    public record DadosAdmissaoTardia(
            boolean tardia,
            String motivo,
            String parecerDiscernimento,
            String decididoPor,
            Instant decididoEmUtc) {

        public static DadosAdmissaoTardia nenhuma() {
            return new DadosAdmissaoTardia(false, null, null, null, null);
        }
    }
}
