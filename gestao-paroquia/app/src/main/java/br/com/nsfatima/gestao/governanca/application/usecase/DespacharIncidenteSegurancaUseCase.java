package br.com.nsfatima.gestao.governanca.application.usecase;

import br.com.nsfatima.gestao.governanca.domain.model.IncidenteSeguranca;
import br.com.nsfatima.gestao.governanca.domain.model.StatusIncidente;
import br.com.nsfatima.gestao.governanca.domain.port.IncidenteSegurancaRepository;
import br.com.nsfatima.gestao.governanca.domain.port.IncidenteSegurancaRepository.IncidentePersistido;
import jakarta.persistence.EntityNotFoundException;
import java.time.Instant;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Despacha atualizações de incidente incluindo avaliação de risco relevante e comunicação complementar
 * (Res. CD/ANPD nº 15/2024), em arquitetura hexagonal pura.
 */
@Service
public class DespacharIncidenteSegurancaUseCase {

    private final IncidenteSegurancaRepository repository;

    public DespacharIncidenteSegurancaUseCase(IncidenteSegurancaRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public IncidentePersistido despachar(UUID id, DespacharIncidenteComando cmd, Instant agora) {
        IncidentePersistido existente = repository.buscarPorId(id)
                .orElseThrow(() -> new EntityNotFoundException("Incidente de segurança não encontrado."));
        IncidenteSeguranca atualizado = existente.incidente().atualizar(
                cmd.status(),
                cmd.notificadoAnpd(),
                cmd.dataNotificacaoAnpd(),
                cmd.protocoloAnpd() != null ? cmd.protocoloAnpd().trim() : null,
                cmd.notificadoTitulares(),
                cmd.dataNotificacaoTitulares(),
                cmd.medidasMitigacao() != null ? cmd.medidasMitigacao().trim() : null,
                agora,
                cmd.comunicacaoComplementarEmUtc(),
                cmd.riscoRelevanteAvaliado());
        return repository.salvar(atualizado);
    }

    /** Comando puro de despacho de incidente (sem acoplamento à camada web). */
    public record DespacharIncidenteComando(
            StatusIncidente status,
            Boolean notificadoAnpd,
            Instant dataNotificacaoAnpd,
            String protocoloAnpd,
            Boolean notificadoTitulares,
            Instant dataNotificacaoTitulares,
            String medidasMitigacao,
            Instant comunicacaoComplementarEmUtc,
            Boolean riscoRelevanteAvaliado) {
    }
}
