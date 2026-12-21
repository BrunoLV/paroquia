package br.com.nsfatima.gestao.fiel.infrastructure.persistence.adapter;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.nsfatima.gestao.fiel.domain.model.SacramentoDeclarado;
import br.com.nsfatima.gestao.fiel.domain.repository.ComprovacaoSacramentalFielPort;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.entity.PendenciaSacramentalFielEntity;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.repository.PendenciaSacramentalFielJpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("PendenciaSacramentalFielAdapter: marca de pendência e comprovação por assento")
class PendenciaSacramentalFielAdapterTest {

    private final UUID fielId = UUID.randomUUID();
    private final PendenciaSacramentalFielJpaRepository repository =
            mock(PendenciaSacramentalFielJpaRepository.class);
    private final ComprovacaoSacramentalFielPort comprovacao = mock(ComprovacaoSacramentalFielPort.class);
    private final PendenciaSacramentalFielAdapter adapter =
            new PendenciaSacramentalFielAdapter(repository, comprovacao);

    private PendenciaSacramentalFielEntity aberta(SacramentoDeclarado s) {
        PendenciaSacramentalFielEntity e = new PendenciaSacramentalFielEntity();
        e.setId(UUID.randomUUID());
        e.setFielId(fielId);
        e.setSacramento(s.name());
        e.setStatus("ABERTA");
        return e;
    }

    @Test
    void naoDuplicaPendenciaAberta() {
        when(repository.findByFielIdAndSacramentoAndStatus(fielId, "BATISMO", "ABERTA"))
                .thenReturn(Optional.of(aberta(SacramentoDeclarado.BATISMO)));
        adapter.registrarSeAusente(fielId, SacramentoDeclarado.BATISMO, UUID.randomUUID());
        verify(repository, never()).save(any());
    }

    @Test
    void registraQuandoAusente() {
        when(repository.findByFielIdAndSacramentoAndStatus(fielId, "CONFIRMACAO", "ABERTA"))
                .thenReturn(Optional.empty());
        adapter.registrarSeAusente(fielId, SacramentoDeclarado.CONFIRMACAO, UUID.randomUUID());
        verify(repository).save(any(PendenciaSacramentalFielEntity.class));
    }

    @Test
    void assentoSeladoDispensaApenasOSacramentoComprovado() {
        when(repository.findByStatus("ABERTA")).thenReturn(List.of(
                aberta(SacramentoDeclarado.BATISMO), aberta(SacramentoDeclarado.PRIMEIRA_EUCARISTIA)));
        when(comprovacao.comprovados(fielId)).thenReturn(Set.of(SacramentoDeclarado.BATISMO));
        assertThat(adapter.listarTodasAbertas().get(fielId))
                .containsExactly(SacramentoDeclarado.PRIMEIRA_EUCARISTIA);
    }

    @Test
    void livroFacultativoDeEucaristiaSeladoTambemDispensaAPendencia() {
        when(repository.findByStatus("ABERTA")).thenReturn(List.of(aberta(SacramentoDeclarado.PRIMEIRA_EUCARISTIA)));
        when(comprovacao.comprovados(fielId)).thenReturn(Set.of(SacramentoDeclarado.PRIMEIRA_EUCARISTIA));
        assertThat(adapter.listarTodasAbertas()).isEmpty();
    }

    @Test
    void confirmacaoManualResolveEInformaAusencia() {
        PendenciaSacramentalFielEntity e = aberta(SacramentoDeclarado.PRIMEIRA_EUCARISTIA);
        when(repository.findByFielIdAndSacramentoAndStatus(fielId, "PRIMEIRA_EUCARISTIA", "ABERTA"))
                .thenReturn(Optional.of(e)).thenReturn(Optional.empty());
        var euc = SacramentoDeclarado.PRIMEIRA_EUCARISTIA;
        assertThat(adapter.confirmarManualmente(fielId, euc, "secretaria")).isTrue();
        assertThat(e.getStatus()).isEqualTo("RESOLVIDA");
        assertThat(e.getResolvidaPor()).isEqualTo("secretaria");
        assertThat(adapter.confirmarManualmente(fielId, euc, "secretaria")).isFalse();
    }
}
