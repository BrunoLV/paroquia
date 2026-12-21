package br.com.nsfatima.gestao.observabilidade.infrastructure.web;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Registra o interceptor de auditoria de leitura de PII nos caminhos REST da API v1. */
@Configuration
public class WebMvcAuditoriaConfig implements WebMvcConfigurer {

    private final AuditoriaLeituraPiiInterceptor interceptor;

    public WebMvcAuditoriaConfig(AuditoriaLeituraPiiInterceptor interceptor) {
        this.interceptor = interceptor;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(interceptor).addPathPatterns("/api/v1/**");
    }
}
