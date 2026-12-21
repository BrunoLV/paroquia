package br.com.nsfatima.gestao.governanca.application.usecase;

import br.com.nsfatima.gestao.governanca.domain.model.RopaOperacao;
import br.com.nsfatima.gestao.governanca.domain.port.RopaOperacaoRepository;
import br.com.nsfatima.gestao.support.application.port.out.AuditoriaPort;
import jakarta.persistence.EntityNotFoundException;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Caso de uso do Registro das Operações de Tratamento (ROPA — Art. 37 LGPD). */
@Service
public class GerenciarRopaUseCase {

    private final RopaOperacaoRepository repository;
    private final AuditoriaPort auditoria;

    public GerenciarRopaUseCase(RopaOperacaoRepository repository, AuditoriaPort auditoria) {
        this.repository = repository;
        this.auditoria = auditoria;
    }

    @Transactional(readOnly = true)
    public List<RopaOperacao> listar() {
        return repository.listarTodas();
    }

    @Transactional
    public RopaOperacao criar(SalvarRopaComando cmd, String ator) {
        RopaOperacao salvo = repository.salvar(cmd.paraDominio(UUID.randomUUID()));
        auditoria.log(ator, "CRIAR_ROPA", "ropa:" + salvo.id(), "SUCESSO");
        return salvo;
    }

    @Transactional
    public RopaOperacao atualizar(UUID id, SalvarRopaComando cmd, String ator) {
        repository.buscarPorId(id)
                .orElseThrow(() -> new EntityNotFoundException("Operação ROPA não encontrada."));
        RopaOperacao salvo = repository.salvar(cmd.paraDominio(id));
        auditoria.log(ator, "ATUALIZAR_ROPA", "ropa:" + salvo.id(), "SUCESSO");
        return salvo;
    }

    /** Comando imutável para criação ou atualização de operação ROPA. */
    public record SalvarRopaComando(
            String codigo,
            String processo,
            String finalidade,
            String baseLegal,
            String categoriaDados,
            String categoriaTitulares,
            String compartilhamento,
            String prazoGuarda,
            String medidasSeguranca,
            boolean ativo) {

        RopaOperacao paraDominio(UUID id) {
            return new RopaOperacao(id, codigo, processo, finalidade, baseLegal, categoriaDados,
                    categoriaTitulares, compartilhamento, prazoGuarda, medidasSeguranca, ativo);
        }
    }
}
