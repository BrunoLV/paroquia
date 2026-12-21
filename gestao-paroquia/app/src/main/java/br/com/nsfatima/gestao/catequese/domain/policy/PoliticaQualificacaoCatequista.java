package br.com.nsfatima.gestao.catequese.domain.policy;

import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.type.ModalidadeCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.QualificacaoCatequista;
import java.time.LocalDate;

/**
 * Policy stateless que valida qualificação canônico-pastoral do catequista
 * (membro ativo da Pastoral da Catequese ou Ministro Catequista instituído — Antiquum Ministerium)
 * e exige Termo de Proteção de Menores vigente para turmas infantojuvenis.
 */
public final class PoliticaQualificacaoCatequista {

    public ResultadoQualificacao validar(EntradaQualificacao entrada) {
        if (!entrada.ministroCatequistaAtivo() && !entrada.membroPastoralCatequeseAtivo()) {
            throw new CatequeseDomainException(
                    "O catequista deve ser membro ativo da Pastoral da Catequese ou Ministro Catequista instituído.");
        }
        QualificacaoCatequista qualificacao = entrada.ministroCatequistaAtivo()
                ? QualificacaoCatequista.MINISTRO_CATEQUISTA
                : QualificacaoCatequista.MEMBRO_PASTORAL_CATEQUESE;

        boolean termoVigente = entrada.termoProtecaoMenoresVigenteEm(entrada.dataReferencia());
        if (entrada.modalidade().ehTurmaDeMenores() && !termoVigente) {
            throw new CatequeseDomainException(
                    "Bloqueio de segurança: turmas de crianças/adolescentes exigem Termo de Proteção de Menores "
                            + "vigente.");
        }
        String alerta = !termoVigente
                ? "Atenção: agente sem Termo de Proteção de Menores vigente registrado."
                : null;
        return new ResultadoQualificacao(qualificacao, alerta);
    }

    public record EntradaQualificacao(
            ModalidadeCatequese modalidade,
            boolean ministroCatequistaAtivo,
            boolean membroPastoralCatequeseAtivo,
            boolean termoMinistroVigente,
            boolean termoPastoralVigente,
            LocalDate dataReferencia) {

        boolean termoProtecaoMenoresVigenteEm(LocalDate data) {
            return termoMinistroVigente || termoPastoralVigente;
        }
    }

    public record ResultadoQualificacao(QualificacaoCatequista qualificacao, String alerta) {
    }
}
