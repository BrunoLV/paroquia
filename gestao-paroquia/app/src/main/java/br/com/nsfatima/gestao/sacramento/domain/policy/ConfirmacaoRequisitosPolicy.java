package br.com.nsfatima.gestao.sacramento.domain.policy;

import br.com.nsfatima.gestao.sacramento.domain.model.PapelParticipante;
import br.com.nsfatima.gestao.sacramento.domain.model.TeorAssento;
import br.com.nsfatima.gestao.sacramento.domain.model.TipoSacramento;

import java.util.ArrayList;
import java.util.List;

/**
 * Requisitos da Confirmação (Cânn. 882–884, 893, 895–896): crismando com nomes dos pais e
 * referência canônica ao assento de batismo, no máximo um padrinho elegível e ministro
 * válido (exclusivamente Bispo ou Presbítero — Diácono não administra a Confirmação).
 */
public final class ConfirmacaoRequisitosPolicy implements RequisitosAssentoPolicy {

    @Override
    public TipoSacramento tipo() {
        return TipoSacramento.CONFIRMACAO;
    }

    @Override
    public List<String> pendencias(TeorAssento teor) {
        List<String> pendencias = new ArrayList<>(RequisitosComuns.metadadosUniversais(teor));
        if (RequisitosComuns.contar(teor, PapelParticipante.CRISMANDO) != 1) {
            pendencias.add("Deve haver exatamente um crismando");
        }
        for (String chave : List.of("batismoParoquia", "batismoDiocese", "batismoLivro", "batismoFolha",
                "batismoTermo")) {
            RequisitosComuns.exigirDado(pendencias, teor, chave, "Referência ao assento de batismo incompleta: "
                    + chave);
        }
        RequisitosComuns.exigirMinimo(pendencias, teor, 1,
                "Nome dos pais do crismando é obrigatório (Cân. 895)",
                PapelParticipante.PAI, PapelParticipante.MAE);
        RequisitosComuns.exigirMinistro(pendencias, teor, PapelParticipante.MINISTRO_CELEBRANTE,
                RequisitosComuns.MINISTROS_CONFIRMACAO,
                "Ministro da crisma é obrigatório",
                "Ministro da Confirmação deve ser BISPO ou PRESBITERO (Cân. 882)");
        if (RequisitosComuns.contar(teor, PapelParticipante.PADRINHO, PapelParticipante.MADRINHA) > 1) {
            pendencias.add("Um único padrinho canônico (Cân. 893)");
        }
        RequisitosComuns.elegibilidadePadrinhos(pendencias, teor);
        return pendencias;
    }
}
