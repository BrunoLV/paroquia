package br.com.nsfatima.gestao.iam.infrastructure.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Aplica limite de taxa por IP nos canais públicos LGPD (DSAR/DPO e portal de consentimento),
 * mitigando enumeração de protocolos, spam ao encarregado e força bruta contra OTP.
 */
public class FiltroRateLimitLgpdPublico extends OncePerRequestFilter {

    private static final String PREFIXO_DPO = "/api/v1/publico/dpo/";
    private static final String PREFIXO_CONSENTIMENTO = "/api/v1/publico/consentimento/";

    private final LimitadorTentativas limitadorDpo;
    private final LimitadorTentativas limitadorConsentimento;
    private final ResolvedorIpCliente resolvedorIp;

    public FiltroRateLimitLgpdPublico(
            LimitadorTentativas limitadorDpo,
            LimitadorTentativas limitadorConsentimento,
            ResolvedorIpCliente resolvedorIp) {
        this.limitadorDpo = limitadorDpo;
        this.limitadorConsentimento = limitadorConsentimento;
        this.resolvedorIp = resolvedorIp;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        String uri = request.getRequestURI();
        LimitadorTentativas limitador = selecionarLimitador(uri);
        if (limitador == null) {
            filterChain.doFilter(request, response);
            return;
        }
        String escopo = uri.startsWith(PREFIXO_DPO) ? "dpo" : "consent";
        String chave = LimitadorTentativas.chave(resolvedorIp.resolver(request), escopo);
        if (limitador.bloqueado(chave)) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setHeader("Retry-After", String.valueOf(limitador.janela().toSeconds()));
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.getWriter().write(
                    "{\"mensagem\":\"Muitas requisições em curto período. Tente novamente em alguns minutos.\"}");
            return;
        }
        limitador.registrarTentativa(chave);
        filterChain.doFilter(request, response);
    }

    private LimitadorTentativas selecionarLimitador(String uri) {
        if (uri == null) {
            return null;
        }
        if (uri.startsWith(PREFIXO_DPO)) {
            return limitadorDpo;
        }
        if (uri.startsWith(PREFIXO_CONSENTIMENTO)) {
            return limitadorConsentimento;
        }
        return null;
    }
}
