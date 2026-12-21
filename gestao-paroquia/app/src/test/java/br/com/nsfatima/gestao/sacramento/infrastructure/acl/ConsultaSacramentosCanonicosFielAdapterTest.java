package br.com.nsfatima.gestao.sacramento.infrastructure.acl;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import br.com.nsfatima.gestao.fiel.domain.model.SacramentoDeclarado;
import br.com.nsfatima.gestao.sacramento.domain.model.AssentoSacramental;
import br.com.nsfatima.gestao.sacramento.domain.model.AssentoSacramentalId;
import br.com.nsfatima.gestao.sacramento.domain.model.PapelParticipante;
import br.com.nsfatima.gestao.sacramento.domain.model.Participante;
import br.com.nsfatima.gestao.sacramento.domain.model.StatusAssento;
import br.com.nsfatima.gestao.sacramento.domain.model.TeorAssento;
import br.com.nsfatima.gestao.sacramento.domain.model.TipoSacramento;
import br.com.nsfatima.gestao.sacramento.domain.model.Visibilidade;
import br.com.nsfatima.gestao.sacramento.domain.repository.AssentoSacramentalRepository;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("ConsultaSacramentosCanonicosFielAdapter: só assento selado do próprio recebedor conta")
class ConsultaSacramentosCanonicosFielAdapterTest {

    private final UUID fielId = UUID.randomUUID();
    private final AssentoSacramentalRepository repository = mock(AssentoSacramentalRepository.class);
    private final ConsultaSacramentosCanonicosFielAdapter adapter =
            new ConsultaSacramentosCanonicosFielAdapter(repository);

    private AssentoSacramental assento(
            TipoSacramento tipo, StatusAssento status, PapelParticipante papel, boolean pendente) {
        Participante p = new Participante(UUID.randomUUID(), papel, "Nome", null, null, true, null, null, null,
                fielId, null, pendente);
        TeorAssento teor = new TeorAssento(null, "Paróquia", LocalDateTime.now(), "Matriz", List.of(p), null, false);
        return new AssentoSacramental(new AssentoSacramentalId(UUID.randomUUID()), tipo, Visibilidade.COMUM,
                LocalDate.now(), "secretaria", Instant.now(), status, teor, null, null, null, null, null,
                null, null, null);
    }

    private void dado(AssentoSacramental... assentos) {
        when(repository.buscarPorVinculo(fielId, true)).thenReturn(List.of(assentos));
    }

    @Test
    void batismoEConfirmacaoSeladosConsideramBatizadoECrismado() {
        dado(assento(TipoSacramento.BATISMO, StatusAssento.SEALED, PapelParticipante.BATIZANDO, false),
                assento(TipoSacramento.CONFIRMACAO, StatusAssento.SEALED, PapelParticipante.CRISMANDO, false));
        assertThat(adapter.consultar(fielId)).satisfies(s -> {
            assertThat(s.batizado()).isTrue();
            assertThat(s.crismado()).isTrue();
        });
    }

    @Test
    void livroFacultativoDePrimeiraEucaristiaSeladoComprovaEucaristia() {
        dado(assento(TipoSacramento.PRIMEIRA_EUCARISTIA, StatusAssento.SEALED, PapelParticipante.COMUNGANTE, false));
        assertThat(adapter.consultar(fielId).primeiraEucaristia()).isTrue();
        assertThat(adapter.consultar(fielId).batizado()).isFalse();
        assertThat(adapter.comprovados(fielId)).containsExactly(SacramentoDeclarado.PRIMEIRA_EUCARISTIA);
    }

    @Test
    void rascunhoCanceladoEVinculoPendenteNaoContam() {
        dado(assento(TipoSacramento.BATISMO, StatusAssento.DRAFT, PapelParticipante.BATIZANDO, false),
                assento(TipoSacramento.CONFIRMACAO, StatusAssento.CANCELADO, PapelParticipante.CRISMANDO, false),
                assento(TipoSacramento.BATISMO, StatusAssento.SEALED, PapelParticipante.BATIZANDO, true));
        assertThat(adapter.consultar(fielId).batizado()).isFalse();
        assertThat(adapter.consultar(fielId).crismado()).isFalse();
    }

    @Test
    void padrinhoEmAssentoSeladoNaoRecebeuOSacramento() {
        dado(assento(TipoSacramento.BATISMO, StatusAssento.SEALED, PapelParticipante.PADRINHO, false),
                assento(TipoSacramento.CONFIRMACAO, StatusAssento.SEALED, PapelParticipante.MADRINHA, false));
        assertThat(adapter.consultar(fielId).batizado()).isFalse();
        assertThat(adapter.consultar(fielId).crismado()).isFalse();
    }
}
