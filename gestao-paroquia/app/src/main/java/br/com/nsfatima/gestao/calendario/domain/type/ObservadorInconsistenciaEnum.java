package br.com.nsfatima.gestao.calendario.domain.type;

/**
 * Contrato funcional de observação de inconsistências de valores legados em enums de domínio.
 *
 * <p>Permite que os tipos de domínio sinalizem valores persistidos desconhecidos sem depender
 * diretamente da infraestrutura de observabilidade (DIP / Arquitetura Hexagonal).
 */
@FunctionalInterface
public interface ObservadorInconsistenciaEnum {

    /**
     * Publica a detecção de um valor bruto persistido que não corresponde a nenhuma constante
     * conhecida do enum de domínio.
     *
     * @param aggregateType tipo do agregado afetado
     * @param aggregateId identificador do agregado afetado
     * @param field nome do campo afetado
     * @param rawValue valor bruto persistido
     */
    void publish(String aggregateType, String aggregateId, String field, String rawValue);
}
