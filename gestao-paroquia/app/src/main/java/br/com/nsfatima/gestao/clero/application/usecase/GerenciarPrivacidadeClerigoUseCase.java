package br.com.nsfatima.gestao.clero.application.usecase;

import br.com.nsfatima.gestao.clero.domain.port.ClerigoPrivacidadePort;
import br.com.nsfatima.gestao.clero.domain.port.ClerigoPrivacidadePort.AjusteClericalResumo;
import br.com.nsfatima.gestao.clero.domain.port.ClerigoPrivacidadePort.PreferenciasClerigoSnapshot;
import br.com.nsfatima.gestao.iam.domain.repository.ConsultaClerigoDoUsuarioPort;
import br.com.nsfatima.gestao.support.application.port.out.AuditoriaPort;
import br.com.nsfatima.gestao.support.application.port.out.ProvedorPortabilidadeTitularPort;
import br.com.nsfatima.gestao.support.application.port.out.RegistroConsentimentoPort;
import br.com.nsfatima.gestao.support.application.port.out.RegistroConsentimentoPort.RegistroConsentimentoSecretariaComando;
import br.com.nsfatima.gestao.support.application.port.out.RegistroConsentimentoPort.TipoTitular;
import jakarta.persistence.EntityNotFoundException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Orquestra dados adicionais de portabilidade (Art. 18, V) e preferências de privacidade (Art. 8º, § 5º)
 * de clérigos usando exclusivamente portas puras, sem depender de DTOs de API nem de persistência concreta.
 */
@Service
public class GerenciarPrivacidadeClerigoUseCase {

    private final ConsultaClerigoDoUsuarioPort consultaClerigoDoUsuario;
    private final ClerigoPrivacidadePort privacidadePort;
    private final RegistroConsentimentoPort registroConsentimento;
    private final AuditoriaPort auditoria;
    private final List<ProvedorPortabilidadeTitularPort> provedoresPortabilidade;

    public GerenciarPrivacidadeClerigoUseCase(
            Dependencias dependencias,
            List<ProvedorPortabilidadeTitularPort> provedoresPortabilidade) {
        this.consultaClerigoDoUsuario = dependencias.consultaClerigoDoUsuario();
        this.privacidadePort = dependencias.privacidadePort();
        this.registroConsentimento = dependencias.registroConsentimento();
        this.auditoria = dependencias.auditoria();
        this.provedoresPortabilidade = provedoresPortabilidade == null
                ? List.of()
                : List.copyOf(provedoresPortabilidade);
    }

    @Transactional(readOnly = true)
    public UUID resolverClerigoId(UUID usuarioId) {
        return consultaClerigoDoUsuario.buscarClerigoIdPorUsuarioId(usuarioId)
                .orElseThrow(() -> new EntityNotFoundException("Nenhum clérigo vinculado ao usuário autenticado."));
    }

    @Transactional(readOnly = true)
    public Map<String, Object> exportarExtrasPortabilidade(UUID clerigoId, String ator) {
        List<AjusteClericalResumo> ajustes = privacidadePort.listarAjustes(clerigoId);
        Map<String, Object> extras = new LinkedHashMap<>();
        if (!ajustes.isEmpty()) {
            extras.put("solicitacoesAjuste", ajustes);
        }
        for (ProvedorPortabilidadeTitularPort provedor : provedoresPortabilidade) {
            Object payload = provedor.exportarParaClerigo(clerigoId);
            if (payload != null) {
                extras.put(provedor.chave(), payload);
            }
        }
        auditoria.log(ator, "PORTABILIDADE_CLERIGO", "clerigo:" + clerigoId, "SUCESSO");
        return extras;
    }

    @Transactional(readOnly = true)
    public PreferenciasClerigoSnapshot obterPreferencias(UUID usuarioId) {
        UUID clerigoId = resolverClerigoId(usuarioId);
        return privacidadePort.buscarPreferencias(clerigoId)
                .orElseThrow(() -> new EntityNotFoundException("Clérigo não encontrado."));
    }

    @Transactional
    public void atualizarPreferencias(AtualizarPreferenciasComando comando) {
        UUID clerigoId = resolverClerigoId(comando.usuarioId());
        PreferenciasClerigoSnapshot atualizado = privacidadePort.atualizarPreferencias(
                clerigoId, comando.usoImagemAutorizado(), comando.permitirDivulgacaoAniversario());
        registroConsentimento.registrarEventoSecretaria(new RegistroConsentimentoSecretariaComando(
                TipoTitular.CLERIGO,
                clerigoId,
                atualizado.termoAceito(),
                atualizado.usoImagemAutorizado(),
                atualizado.permitirDivulgacaoAniversario(),
                null,
                null,
                comando.ipOrigem(),
                comando.userAgent(),
                comando.ator()));
        auditoria.log(comando.ator(), "PREFERENCIAS_CLERIGO", "clerigo:" + clerigoId, "SUCESSO");
    }

    /** Agrupador de portas puras para manter o construtor enxuto. */
    @Component
    public record Dependencias(
            ConsultaClerigoDoUsuarioPort consultaClerigoDoUsuario,
            ClerigoPrivacidadePort privacidadePort,
            RegistroConsentimentoPort registroConsentimento,
            AuditoriaPort auditoria) {
    }

    /** Comando imutável de atualização de preferências LGPD do clérigo. */
    public record AtualizarPreferenciasComando(
            UUID usuarioId,
            Boolean usoImagemAutorizado,
            Boolean permitirDivulgacaoAniversario,
            String ipOrigem,
            String userAgent,
            String ator) {
    }
}
