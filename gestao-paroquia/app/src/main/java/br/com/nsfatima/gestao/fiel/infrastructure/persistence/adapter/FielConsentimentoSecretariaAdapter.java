package br.com.nsfatima.gestao.fiel.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.fiel.domain.policy.PoliticaSalvaguardaMenor;
import br.com.nsfatima.gestao.fiel.domain.port.FielConsentimentoSecretariaPort;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.entity.FielEntity;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.repository.FielJpaRepository;
import br.com.nsfatima.gestao.support.application.port.out.RegistroConsentimentoPort;
import br.com.nsfatima.gestao.support.application.port.out.RegistroConsentimentoPort.RegistroConsentimentoSecretariaComando;
import br.com.nsfatima.gestao.support.application.port.out.RegistroConsentimentoPort.TipoTitular;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Adaptador JPA para persistir responsável legal, zerar opt-ins sem aceite e gravar trilha append-only. */
@Component
public class FielConsentimentoSecretariaAdapter implements FielConsentimentoSecretariaPort {

    private static final String REGEX_NAO_DIGITO = "\\D";

    private final FielJpaRepository fielRepository;
    private final RegistroConsentimentoPort registroConsentimento;

    public FielConsentimentoSecretariaAdapter(
            FielJpaRepository fielRepository,
            RegistroConsentimentoPort registroConsentimento) {
        this.fielRepository = fielRepository;
        this.registroConsentimento = registroConsentimento;
    }

    @Override
    @Transactional
    public void aplicarERegistrar(ComandoConsentimentoSecretaria cmd) {
        FielEntity fiel = fielRepository.findById(cmd.fielId())
                .orElseThrow(() -> new EntityNotFoundException("Fiel não encontrado."));
        boolean menor = PoliticaSalvaguardaMenor.ehMenor(fiel.getDataNascimento());
        if (cmd.termoAceito()) {
            fiel.setResponsavelMenorNome(menor && cmd.responsavelMenorNome() != null
                    ? cmd.responsavelMenorNome().trim() : null);
            fiel.setResponsavelMenorCpf(menor && cmd.responsavelMenorCpf() != null
                    ? cmd.responsavelMenorCpf().replaceAll(REGEX_NAO_DIGITO, "") : null);
            fiel.setUsoImagemAutorizado(cmd.usoImagemAutorizado());
            fiel.setPermitirDivulgacaoAniversario(cmd.permitirDivulgacaoAniversario());
        } else {
            fiel.setUsoImagemAutorizado(false);
            fiel.setPermitirDivulgacaoAniversario(false);
        }
        fielRepository.save(fiel);
        registroConsentimento.registrarEventoSecretaria(new RegistroConsentimentoSecretariaComando(
                TipoTitular.FIEL,
                fiel.getId(),
                cmd.termoAceito(),
                fiel.isUsoImagemAutorizado(),
                fiel.isPermitirDivulgacaoAniversario(),
                fiel.getResponsavelMenorNome(),
                fiel.getResponsavelMenorCpf(),
                cmd.ipOrigem(),
                cmd.userAgent(),
                cmd.ator()));
    }
}
