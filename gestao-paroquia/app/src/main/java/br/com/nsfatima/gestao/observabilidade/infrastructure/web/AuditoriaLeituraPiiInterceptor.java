package br.com.nsfatima.gestao.observabilidade.infrastructure.web;

import br.com.nsfatima.gestao.support.application.port.out.AuditoriaPort;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.List;
import java.util.Map;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * Registra auditoria de leitura (LGPD Art. 37 e boas práticas de rastreabilidade) em endpoints HTTP GET
 * que expõem dados pessoais ou sensíveis, sem gravar qualquer PII nos logs.
 */
@Component
public class AuditoriaLeituraPiiInterceptor implements HandlerInterceptor {

    private static final List<String> PREFIXOS_MONITORADOS = List.of(
            "/api/v1/fieis",
            "/api/v1/clerigos",
            "/api/v1/governanca/dpo/solicitacoes",
            "/api/v1/consentimentos/",
            "/api/v1/dizimo/dizimistas",
            "/api/v1/catequese",
            "/api/v1/meu-perfil/portabilidade",
            "/api/v1/clerigos/meu-perfil/portabilidade");

    private final AuditoriaPort auditoria;

    public AuditoriaLeituraPiiInterceptor(AuditoriaPort auditoria) {
        this.auditoria = auditoria;
    }

    @Override
    public void afterCompletion(
            HttpServletRequest request,
            HttpServletResponse response,
            Object handler,
            Exception ex) {
        if (!"GET".equalsIgnoreCase(request.getMethod()) || response.getStatus() >= 400) {
            return;
        }
        String uri = request.getRequestURI();
        if (uri == null || !deveAuditar(uri)) {
            return;
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String ator = auth != null && auth.getName() != null ? auth.getName() : "anonimo";
        auditoria.log(ator, "LEITURA_PII", normalizarAlvo(uri), "SUCESSO",
                Map.of("status", response.getStatus()));
    }

    private boolean deveAuditar(String uri) {
        if (uri.equals("/api/v1/clerigos/institucional")) {
            return false;
        }
        for (String prefixo : PREFIXOS_MONITORADOS) {
            if (uri.startsWith(prefixo)) {
                return true;
            }
        }
        return false;
    }

    private String normalizarAlvo(String uri) {
        return uri.replaceAll(
                "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}",
                "{id}");
    }
}
