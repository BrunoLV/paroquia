package br.com.nsfatima.gestao.sacramento.infrastructure.acl;

import br.com.nsfatima.gestao.fiel.domain.model.SacramentoDeclarado;
import br.com.nsfatima.gestao.fiel.domain.repository.ComprovacaoSacramentalFielPort;
import br.com.nsfatima.gestao.sacramento.domain.model.AssentoSacramental;
import br.com.nsfatima.gestao.sacramento.domain.model.PapelParticipante;
import br.com.nsfatima.gestao.sacramento.domain.model.StatusAssento;
import br.com.nsfatima.gestao.sacramento.domain.model.TipoSacramento;
import br.com.nsfatima.gestao.sacramento.domain.port.ConsultaSacramentosCanonicosFielPort;
import br.com.nsfatima.gestao.sacramento.domain.repository.AssentoSacramentalRepository;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Component;

/**
 * ACL somente-leitura: considera apenas assentos selados em que o fiel é o próprio recebedor
 * (BATIZANDO/CRISMANDO) com vínculo aprovado. Rascunhos, cancelados e vínculos pendentes não contam;
 * o livro reservado é lido porque a regra é sistêmica e nada é exposto ao ator.
 */
@Component
public class ConsultaSacramentosCanonicosFielAdapter
        implements ConsultaSacramentosCanonicosFielPort, ComprovacaoSacramentalFielPort {

    private final AssentoSacramentalRepository repository;

    public ConsultaSacramentosCanonicosFielAdapter(AssentoSacramentalRepository repository) {
        this.repository = repository;
    }

    @Override
    public SacramentosCanonicos consultar(UUID fielId) {
        List<AssentoSacramental> assentos = repository.buscarPorVinculo(fielId, true);
        return new SacramentosCanonicos(
                atesta(assentos, TipoSacramento.BATISMO, PapelParticipante.BATIZANDO, fielId),
                atesta(assentos, TipoSacramento.PRIMEIRA_EUCARISTIA, PapelParticipante.COMUNGANTE, fielId),
                atesta(assentos, TipoSacramento.CONFIRMACAO, PapelParticipante.CRISMANDO, fielId));
    }

    @Override
    public Set<SacramentoDeclarado> comprovados(UUID fielId) {
        SacramentosCanonicos c = consultar(fielId);
        Set<SacramentoDeclarado> comprovados = EnumSet.noneOf(SacramentoDeclarado.class);
        if (c.batizado()) {
            comprovados.add(SacramentoDeclarado.BATISMO);
        }
        if (c.primeiraEucaristia()) {
            comprovados.add(SacramentoDeclarado.PRIMEIRA_EUCARISTIA);
        }
        if (c.crismado()) {
            comprovados.add(SacramentoDeclarado.CONFIRMACAO);
        }
        return comprovados;
    }

    private static boolean atesta(
            List<AssentoSacramental> assentos, TipoSacramento tipo, PapelParticipante papel, UUID fielId) {
        return assentos.stream()
                .filter(a -> a.getTipo() == tipo && a.getStatus() == StatusAssento.SEALED)
                .flatMap(a -> a.getTeor().participantes().stream())
                .anyMatch(p -> p.papel() == papel && fielId.equals(p.fielId()) && !p.vinculoPendente());
    }
}
