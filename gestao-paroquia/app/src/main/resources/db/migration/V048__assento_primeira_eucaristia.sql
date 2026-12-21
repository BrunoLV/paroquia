-- V048: livro facultativo de Primeira Eucaristia (Cân. 535 §1, outros livros conforme Conferência Episcopal/Bispo diocesano).
-- Amplia o domínio do tipo de assento; a ausência do assento nunca bloqueia a catequese (há confirmação manual).

ALTER TABLE calendario.assentos_sacramentais ALTER COLUMN tipo TYPE character varying(30);

ALTER TABLE calendario.assentos_sacramentais DROP CONSTRAINT assentos_sacramentais_tipo_ck;
ALTER TABLE calendario.assentos_sacramentais ADD CONSTRAINT assentos_sacramentais_tipo_ck
    CHECK (tipo IN ('BATISMO', 'CONFIRMACAO', 'PRIMEIRA_EUCARISTIA', 'MATRIMONIO', 'ORDEM'));

COMMENT ON COLUMN calendario.assentos_sacramentais.tipo IS 'Sacramento do assento: BATISMO, CONFIRMACAO, PRIMEIRA_EUCARISTIA (livro facultativo), MATRIMONIO ou ORDEM.';
