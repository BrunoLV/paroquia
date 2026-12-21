package br.com.nsfatima.gestao.governanca.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.governanca.application.usecase.GerenciarConsentimentoPublicoUseCase;
import br.com.nsfatima.gestao.governanca.domain.model.TipoEventoConsentimento;
import br.com.nsfatima.gestao.governanca.domain.model.TipoTitularConsentimento;
import br.com.nsfatima.gestao.governanca.infrastructure.persistence.entity.HistoricoConsentimentoEntity;
import br.com.nsfatima.gestao.governanca.infrastructure.persistence.repository.HistoricoConsentimentoJpaRepository;
import br.com.nsfatima.gestao.support.application.port.out.RegistroConsentimentoPort;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.UUID;
import org.springframework.stereotype.Component;

/**
 * Adaptador JPA da porta {@link RegistroConsentimentoPort} para trilha imutável e anonimização LGPD.
 */
@Component
public class RegistroConsentimentoAdapter implements RegistroConsentimentoPort {

    private static final String CANAL_SECRETARIA = "SECRETARIA";
    private static final String METODO_PRESENCIAL = "PRESENCIAL";

    private final HistoricoConsentimentoJpaRepository historicoRepository;
    private final String termoHashAtual;

    public RegistroConsentimentoAdapter(HistoricoConsentimentoJpaRepository historicoRepository) {
        this.historicoRepository = historicoRepository;
        this.termoHashAtual = calcularHash(GerenciarConsentimentoPublicoUseCase.TEXTO_TERMO_PADRAO);
    }

    @Override
    public void anonimizarDadosPessoais(TipoTitular titular, UUID titularId) {
        historicoRepository.anonimizarDadosPessoais(titular.name(), titularId);
    }

    @Override
    public void registrarEventoSecretaria(RegistroConsentimentoSecretariaComando comando) {
        HistoricoConsentimentoEntity evento = new HistoricoConsentimentoEntity();
        evento.setId(UUID.randomUUID());
        evento.setTitularTipo(TipoTitularConsentimento.valueOf(comando.titular().name()));
        evento.setTitularId(comando.titularId());
        evento.setTipoEvento(comando.termoAceito()
                ? TipoEventoConsentimento.CONCESSAO
                : TipoEventoConsentimento.REVOGACAO);
        evento.setCanal(CANAL_SECRETARIA);
        evento.setMetodoAutenticacao(METODO_PRESENCIAL);
        evento.setTermoVersao(GerenciarConsentimentoPublicoUseCase.TERMO_VERSAO_PADRAO);
        evento.setTermoHash(termoHashAtual);
        evento.setTermoAceito(comando.termoAceito());
        evento.setUsoImagemAutorizado(comando.usoImagemAutorizado());
        evento.setPermitirDivulgacaoAniversario(comando.divulgacaoAniversarioAutorizada());
        evento.setResponsavelMenorNome(comando.responsavelMenorNome());
        evento.setResponsavelMenorCpf(comando.responsavelMenorCpf());
        evento.setIpOrigem(comando.ipOrigem());
        evento.setUserAgent(comando.userAgent());
        historicoRepository.save(evento);
    }

    private static String calcularHash(String texto) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(texto.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("Algoritmo SHA-256 indisponível.", ex);
        }
    }
}
