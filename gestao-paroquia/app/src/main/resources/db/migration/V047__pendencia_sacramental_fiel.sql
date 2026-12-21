-- V047: Pendência de informação sacramental do fiel (declarada na inscrição de catequese, ainda não comprovada).
-- Batismo e Confirmação resolvem-se pelo assento selado (módulo sacramento); Primeira Eucaristia, que não gera assento,
-- é confirmada manualmente pela Secretaria/Pároco.

CREATE TABLE IF NOT EXISTS calendario.pendencias_sacramentais_fiel (
    id                    UUID PRIMARY KEY,
    fiel_id               UUID NOT NULL REFERENCES calendario.fieis (id) ON DELETE CASCADE,
    sacramento            VARCHAR(30) NOT NULL,
    inscricao_origem_id   UUID,
    status                VARCHAR(20) NOT NULL DEFAULT 'ABERTA',
    resolucao             VARCHAR(30),
    resolvida_por         VARCHAR(128),
    resolvida_em_utc      TIMESTAMPTZ,
    criado_em_utc         TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em_utc     TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    criado_por            VARCHAR(128) NOT NULL DEFAULT 'sistema',
    atualizado_por        VARCHAR(128) NOT NULL DEFAULT 'sistema'
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_pendencia_sacramental_aberta
    ON calendario.pendencias_sacramentais_fiel (fiel_id, sacramento) WHERE status = 'ABERTA';

COMMENT ON TABLE calendario.pendencias_sacramentais_fiel IS 'Sacramentos declarados em inscrição de catequese e ainda não comprovados no cadastro do fiel (pendência de informação).';
COMMENT ON COLUMN calendario.pendencias_sacramentais_fiel.id IS 'Identificador único da pendência.';
COMMENT ON COLUMN calendario.pendencias_sacramentais_fiel.fiel_id IS 'Fiel a quem a pendência se refere.';
COMMENT ON COLUMN calendario.pendencias_sacramentais_fiel.sacramento IS 'Sacramento declarado: BATISMO, PRIMEIRA_EUCARISTIA ou CONFIRMACAO.';
COMMENT ON COLUMN calendario.pendencias_sacramentais_fiel.inscricao_origem_id IS 'Inscrição de catequese em que o sacramento foi declarado.';
COMMENT ON COLUMN calendario.pendencias_sacramentais_fiel.status IS 'ABERTA ou RESOLVIDA.';
COMMENT ON COLUMN calendario.pendencias_sacramentais_fiel.resolucao IS 'Forma de resolução: CONFIRMACAO_MANUAL.';
COMMENT ON COLUMN calendario.pendencias_sacramentais_fiel.resolvida_por IS 'Ator que confirmou manualmente.';
COMMENT ON COLUMN calendario.pendencias_sacramentais_fiel.resolvida_em_utc IS 'Data/hora UTC da confirmação manual.';
COMMENT ON COLUMN calendario.pendencias_sacramentais_fiel.criado_em_utc IS 'Data/hora UTC de criação.';
COMMENT ON COLUMN calendario.pendencias_sacramentais_fiel.atualizado_em_utc IS 'Data/hora UTC de atualização.';
COMMENT ON COLUMN calendario.pendencias_sacramentais_fiel.criado_por IS 'Ator criador.';
COMMENT ON COLUMN calendario.pendencias_sacramentais_fiel.atualizado_por IS 'Ator atualizador.';
