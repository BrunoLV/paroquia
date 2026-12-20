package br.com.nsfatima.gestao.sacramento.domain.policy;

import br.com.nsfatima.gestao.sacramento.domain.model.PapelParticipante;
import br.com.nsfatima.gestao.sacramento.domain.model.TeorAssento;
import br.com.nsfatima.gestao.sacramento.domain.model.TipoSacramento;

import java.util.ArrayList;
import java.util.List;

/**
 * Requisitos do Batismo (Cânn. 861 §2, 873–874, 877–878 e Legislação Complementar da CNBB):
 * batizando com local de nascimento, ministro ordinário ou extraordinário (em emergência ou
 * impedimento), filiação conforme {@code estadoFiliacao} (MATRIMONIAL, NAO_CASADOS ou ADOTIVA)
 * e no máximo um padrinho e uma madrinha elegíveis. A certidão civil é opcional (Cân. 877 §1).
 */
public final class BatismoRequisitosPolicy implements RequisitosAssentoPolicy {

    @Override
    public TipoSacramento tipo() {
        return TipoSacramento.BATISMO;
    }

    @Override
    public List<String> pendencias(TeorAssento teor) {
        List<String> pendencias = new ArrayList<>(RequisitosComuns.metadadosUniversais(teor));
        if (RequisitosComuns.contar(teor, PapelParticipante.BATIZANDO) != 1) {
            pendencias.add("Deve haver exatamente um batizando");
        }
        teor.participantes().stream()
                .filter(p -> p.papel() == PapelParticipante.BATIZANDO)
                .filter(p -> p.localNascimento() == null || p.localNascimento().isBlank())
                .forEach(p -> pendencias.add("Local de nascimento do batizando é obrigatório"));
        RequisitosComuns.exigirMinistro(pendencias, teor, PapelParticipante.MINISTRO_CELEBRANTE,
                RequisitosComuns.MINISTROS_BATISMO,
                "Ministro celebrante é obrigatório",
                "Condição canônica do ministro do Batismo deve ser BISPO, PRESBITERO, DIACONO ou"
                        + " MINISTRO_EXTRAORDINARIO (Cân. 861 §2)");
        filiacao(pendencias, teor);
        if (RequisitosComuns.contar(teor, PapelParticipante.PADRINHO) > 1
                || RequisitosComuns.contar(teor, PapelParticipante.MADRINHA) > 1) {
            pendencias.add("No máximo um padrinho e uma madrinha (Cân. 873)");
        }
        RequisitosComuns.elegibilidadePadrinhos(pendencias, teor);
        return pendencias;
    }

    private static void filiacao(List<String> pendencias, TeorAssento teor) {
        String estado = teor.dadosEspecificos().getOrDefault("estadoFiliacao", "");
        switch (estado) {
            case "MATRIMONIAL" -> validarFiliacaoMatrimonial(pendencias, teor);
            case "NAO_CASADOS" -> validarFiliacaoNaoCasados(pendencias, teor);
            case "ADOTIVA" -> RequisitosComuns.exigirMinimo(pendencias, teor, 1,
                    "Filiação adotiva exige o nome dos adotantes", PapelParticipante.ADOTANTE);
            default -> pendencias.add("Estado de filiação deve ser MATRIMONIAL, NAO_CASADOS ou ADOTIVA");
        }
    }

    private static void validarFiliacaoMatrimonial(List<String> pendencias, TeorAssento teor) {
        String justificativa = teor.dadosEspecificos().getOrDefault("filiacaoJustificativa", "");
        if (!justificativa.isBlank()) {
            RequisitosComuns.exigirMinimo(pendencias, teor, 1,
                    "Filiação matrimonial exige ao menos pai ou mãe",
                    PapelParticipante.PAI, PapelParticipante.MAE);
            return;
        }
        if (RequisitosComuns.contar(teor, PapelParticipante.PAI) < 1
                || RequisitosComuns.contar(teor, PapelParticipante.MAE) < 1) {
            pendencias.add("Filiação matrimonial exige nome do pai e da mãe,"
                    + " salvo justificativa informada (Cân. 877 §1)");
        }
    }

    private static void validarFiliacaoNaoCasados(List<String> pendencias, TeorAssento teor) {
        RequisitosComuns.exigirMinimo(pendencias, teor, 1,
                "Filiação de pais não casados exige o nome da mãe (Cân. 877 §2)", PapelParticipante.MAE);
        teor.participantes().stream()
                .filter(p -> p.papel() == PapelParticipante.PAI)
                .filter(p -> p.documento() == null || p.documento().isBlank())
                .forEach(p -> pendencias.add(
                        "Nome do pai só mediante documento autêntico ou declaração perante o pároco "
                                + "(Cân. 877 §2)"));
    }
}
