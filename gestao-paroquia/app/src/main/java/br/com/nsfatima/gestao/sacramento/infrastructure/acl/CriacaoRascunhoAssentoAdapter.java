package br.com.nsfatima.gestao.sacramento.infrastructure.acl;

import br.com.nsfatima.gestao.sacramento.api.v1.dto.AssentoResponse;
import br.com.nsfatima.gestao.sacramento.api.v1.dto.LavrarAssentoRequest;
import br.com.nsfatima.gestao.sacramento.api.v1.dto.ParticipanteRequest;
import br.com.nsfatima.gestao.sacramento.api.v1.dto.TeorAssentoRequest;
import br.com.nsfatima.gestao.sacramento.application.usecase.LavrarAssentoUseCase;
import br.com.nsfatima.gestao.sacramento.domain.model.PapelParticipante;
import br.com.nsfatima.gestao.sacramento.domain.model.TipoSacramento;
import br.com.nsfatima.gestao.sacramento.domain.model.Visibilidade;
import br.com.nsfatima.gestao.sacramento.domain.port.CriacaoRascunhoAssentoPort;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Adaptador ACL de {@link CriacaoRascunhoAssentoPort} delegando a {@link LavrarAssentoUseCase}. */
@Component
public class CriacaoRascunhoAssentoAdapter implements CriacaoRascunhoAssentoPort {

    private final LavrarAssentoUseCase lavrarAssentoUseCase;

    public CriacaoRascunhoAssentoAdapter(LavrarAssentoUseCase lavrarAssentoUseCase) {
        this.lavrarAssentoUseCase = lavrarAssentoUseCase;
    }

    @Override
    public UUID criarRascunho(CriarRascunhoAssentoComando comando) {
        TipoSacramento tipo = comando.tipo() == TipoAssentoCatequese.BATISMO
                ? TipoSacramento.BATISMO
                : TipoSacramento.CONFIRMACAO;
        PapelParticipante papelPrincipal = comando.tipo() == TipoAssentoCatequese.BATISMO
                ? PapelParticipante.BATIZANDO
                : PapelParticipante.CRISMANDO;

        List<ParticipanteRequest> participantes = new ArrayList<>();
        participantes.add(new ParticipanteRequest(
                null,
                papelPrincipal,
                comando.nomeRecebedor(),
                null,
                null,
                true,
                null,
                null,
                null,
                comando.fielId(),
                null));

        if (comando.nomePadrinho() != null && !comando.nomePadrinho().isBlank()) {
            participantes.add(new ParticipanteRequest(
                    null,
                    PapelParticipante.PADRINHO,
                    comando.nomePadrinho().trim(),
                    null,
                    null,
                    true,
                    true,
                    null,
                    null,
                    null,
                    null));
        }

        if (comando.ministroCelebranteClerigoId() != null) {
            participantes.add(new ParticipanteRequest(
                    null,
                    PapelParticipante.MINISTRO_CELEBRANTE,
                    null,
                    null,
                    null,
                    true,
                    true,
                    null,
                    null,
                    null,
                    comando.ministroCelebranteClerigoId()));
        }

        TeorAssentoRequest teor = new TeorAssentoRequest(
                null,
                null,
                null,
                null,
                comando.dataCelebracao(),
                comando.localCelebracao(),
                participantes,
                Map.of(),
                false);

        AssentoResponse assento = lavrarAssentoUseCase.execute(
                new LavrarAssentoRequest(tipo, Visibilidade.COMUM, teor));
        return assento.id();
    }
}
