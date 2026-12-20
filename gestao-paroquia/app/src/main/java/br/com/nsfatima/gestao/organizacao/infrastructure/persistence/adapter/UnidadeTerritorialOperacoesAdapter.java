package br.com.nsfatima.gestao.organizacao.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.organizacao.api.v1.dto.UnidadeTerritorialRequest;
import br.com.nsfatima.gestao.organizacao.application.service.UnidadeTerritorialService;
import br.com.nsfatima.gestao.organizacao.domain.model.UnidadeTerritorialComando;
import br.com.nsfatima.gestao.organizacao.domain.model.UnidadeTerritorialDados;
import br.com.nsfatima.gestao.organizacao.domain.repository.UnidadeTerritorialOperacoesPort;
import br.com.nsfatima.gestao.organizacao.infrastructure.persistence.entity.UnidadeTerritorialEntity;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Adaptador de infraestrutura que expõe operações de unidade territorial sem vazar entidades JPA à API. */
@Component
public class UnidadeTerritorialOperacoesAdapter implements UnidadeTerritorialOperacoesPort {

    private final UnidadeTerritorialService service;

    public UnidadeTerritorialOperacoesAdapter(UnidadeTerritorialService service) {
        this.service = service;
    }

    @Override
    public List<UnidadeTerritorialDados> listar() {
        return service.listar().stream().map(this::toDados).toList();
    }

    @Override
    public Optional<UnidadeTerritorialDados> obterPorId(UUID id) {
        return service.obterPorId(id).map(this::toDados);
    }

    @Override
    public UnidadeTerritorialDados criar(UnidadeTerritorialComando comando) {
        return toDados(service.criar(toRequest(comando)));
    }

    @Override
    public UnidadeTerritorialDados atualizar(UUID id, UnidadeTerritorialComando comando) {
        return toDados(service.atualizar(id, toRequest(comando)));
    }

    @Override
    public void excluir(UUID id) {
        service.excluir(id);
    }

    private UnidadeTerritorialRequest toRequest(UnidadeTerritorialComando c) {
        return new UnidadeTerritorialRequest(
                c.nome(),
                c.tipo(),
                c.contato(),
                c.ativo(),
                c.parentId(),
                c.padroeiro(),
                c.dataFestaPadroeira(),
                c.dataDedicacaoAltar(),
                c.possuiSacrario(),
                c.possuiPiaBatismal(),
                c.clerigoResponsavelId(),
                c.cnpj(),
                c.inscricaoMunicipal(),
                c.inscricaoImobiliariaIptu(),
                c.processoImunidadeIptu(),
                c.cartorioRgi(),
                c.matriculaImovel(),
                c.tipoAquisicao(),
                c.areaTerrenoM2(),
                c.areaConstruidaM2(),
                c.avcbNumero(),
                c.avcbValidade(),
                c.lotacaoMaximaBombeiros(),
                c.codigoConsumidorEnergia(),
                c.codigoConsumidorAgua(),
                c.telefone(),
                c.email(),
                c.enderecoCep(),
                c.enderecoLogradouro(),
                c.enderecoNumero(),
                c.enderecoComplemento(),
                c.enderecoBairro(),
                c.enderecoCidade(),
                c.enderecoUf());
    }

    private UnidadeTerritorialDados toDados(UnidadeTerritorialEntity e) {
        return new UnidadeTerritorialDados(
                e.getId(),
                e.getNome(),
                e.getTipo(),
                e.getContato(),
                e.isAtivo(),
                e.getParentId(),
                e.getPadroeiro(),
                e.getDataFestaPadroeira(),
                e.getDataDedicacaoAltar(),
                e.isPossuiSacrario(),
                e.isPossuiPiaBatismal(),
                e.getClerigoResponsavelId(),
                e.getCnpj(),
                e.getInscricaoMunicipal(),
                e.getInscricaoImobiliariaIptu(),
                e.getProcessoImunidadeIptu(),
                e.getCartorioRgi(),
                e.getMatriculaImovel(),
                e.getTipoAquisicao(),
                e.getAreaTerrenoM2(),
                e.getAreaConstruidaM2(),
                e.getAvcbNumero(),
                e.getAvcbValidade(),
                e.getLotacaoMaximaBombeiros(),
                e.getCodigoConsumidorEnergia(),
                e.getCodigoConsumidorAgua(),
                e.getTelefone(),
                e.getEmail(),
                e.getEnderecoCep(),
                e.getEnderecoLogradouro(),
                e.getEnderecoNumero(),
                e.getEnderecoComplemento(),
                e.getEnderecoBairro(),
                e.getEnderecoCidade(),
                e.getEnderecoUf());
    }
}
