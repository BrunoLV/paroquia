package br.com.nsfatima.gestao.sacramento.domain.policy;

import br.com.nsfatima.gestao.sacramento.domain.model.PapelParticipante;
import br.com.nsfatima.gestao.sacramento.domain.model.TeorAssento;
import br.com.nsfatima.gestao.sacramento.domain.model.TipoSacramento;
import java.util.ArrayList;
import java.util.List;

/**
 * Requisitos do livro facultativo de Primeira Eucaristia (Cân. 535 §1, "outros livros"; Cânn. 913-914):
 * exatamente um comungante e ministro celebrante válido (Bispo, Presbítero ou Diácono). Não exige referência
 * ao batismo nem padrinhos: é registro pastoral, sem a fé pública reforçada dos livros obrigatórios.
 */
public final class PrimeiraEucaristiaRequisitosPolicy implements RequisitosAssentoPolicy {

    @Override
    public TipoSacramento tipo() {
        return TipoSacramento.PRIMEIRA_EUCARISTIA;
    }

    @Override
    public List<String> pendencias(TeorAssento teor) {
        List<String> pendencias = new ArrayList<>(RequisitosComuns.metadadosUniversais(teor));
        if (RequisitosComuns.contar(teor, PapelParticipante.COMUNGANTE) != 1) {
            pendencias.add("Deve haver exatamente um comungante");
        }
        RequisitosComuns.exigirMinistro(pendencias, teor, PapelParticipante.MINISTRO_CELEBRANTE,
                RequisitosComuns.MINISTROS_EUCARISTIA,
                "Ministro da Primeira Eucaristia é obrigatório",
                "Ministro da Primeira Eucaristia deve ser BISPO, PRESBITERO ou DIACONO (Cân. 910)");
        return pendencias;
    }
}
