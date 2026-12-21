package br.com.nsfatima.gestao.support.application.port.out;

import br.com.nsfatima.gestao.support.application.port.out.RegistroConsentimentoPort.TipoTitular;
import java.util.UUID;

/**
 * Porta pura para acionamento de eliminação/anonimização imediata sob demanda pelo DPO (LGPD Art. 18, VI),
 * sem acoplar {@code governanca} aos contextos {@code fiel} ou {@code clero}.
 */
public interface AnonimizacaoTitularSobDemandaPort {

    /** Tipo de titular atendido por esta implementação. */
    TipoTitular tipoTitular();

    /** Executa anonimização irreversível imediata do titular; retorna {@code false} se já anonimizado/inexistente. */
    boolean anonimizar(UUID titularId, String ator);
}
