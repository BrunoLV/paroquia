package br.com.nsfatima.gestao.iam.infrastructure.config;

import br.com.nsfatima.gestao.iam.infrastructure.security.FiltroRateLimitLgpdPublico;
import br.com.nsfatima.gestao.iam.infrastructure.security.LimitadorTentativas;
import br.com.nsfatima.gestao.iam.infrastructure.security.ResolvedorIpCliente;
import com.github.benmanes.caffeine.cache.Ticker;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;

import java.time.Duration;

/**
 * Registra os limitadores de tentativas do IAM, um por superfície pública sensível: o login
 * (contado apenas em falhas de credencial) e o pedido de redefinição de senha (contado a cada
 * pedido, já que a resposta é sempre genérica). Limites e janelas são configuráveis porque o
 * equilíbrio entre proteção e usabilidade (ex.: secretaria compartilhando um IP) varia por paróquia.
 */
@Configuration
public class LimitadoresTentativasConfig {

    @Bean
    LimitadorTentativas limitadorLogin(
            @Value("${app.security.rate-limit.login.max-attempts:5}") int maxTentativas,
            @Value("${app.security.rate-limit.login.window-minutes:15}") long janelaMinutos) {
        return new LimitadorTentativas(maxTentativas, Duration.ofMinutes(janelaMinutos), Ticker.systemTicker());
    }

    @Bean
    LimitadorTentativas limitadorResetSenha(
            @Value("${app.security.rate-limit.reset-senha.max-attempts:3}") int maxTentativas,
            @Value("${app.security.rate-limit.reset-senha.window-minutes:15}") long janelaMinutos) {
        return new LimitadorTentativas(maxTentativas, Duration.ofMinutes(janelaMinutos), Ticker.systemTicker());
    }

    @Bean
    LimitadorTentativas limitadorDpo(
            @Value("${app.security.rate-limit.dpo.max-attempts:10}") int maxTentativas,
            @Value("${app.security.rate-limit.dpo.window-minutes:15}") long janelaMinutos) {
        return new LimitadorTentativas(maxTentativas, Duration.ofMinutes(janelaMinutos), Ticker.systemTicker());
    }

    @Bean
    LimitadorTentativas limitadorConsentimento(
            @Value("${app.security.rate-limit.consentimento.max-attempts:15}") int maxTentativas,
            @Value("${app.security.rate-limit.consentimento.window-minutes:15}") long janelaMinutos) {
        return new LimitadorTentativas(maxTentativas, Duration.ofMinutes(janelaMinutos), Ticker.systemTicker());
    }

    @Bean
    FilterRegistrationBean<FiltroRateLimitLgpdPublico> filtroRateLimitLgpdRegistration(
            @Qualifier("limitadorDpo") LimitadorTentativas limitadorDpo,
            @Qualifier("limitadorConsentimento") LimitadorTentativas limitadorConsentimento,
            ResolvedorIpCliente resolvedorIp) {
        FilterRegistrationBean<FiltroRateLimitLgpdPublico> registration = new FilterRegistrationBean<>();
        registration.setFilter(new FiltroRateLimitLgpdPublico(limitadorDpo, limitadorConsentimento, resolvedorIp));
        registration.addUrlPatterns("/api/v1/publico/dpo/*", "/api/v1/publico/consentimento/*");
        registration.setOrder(Ordered.HIGHEST_PRECEDENCE + 20);
        return registration;
    }
}
