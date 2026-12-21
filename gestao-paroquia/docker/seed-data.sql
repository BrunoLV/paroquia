-- NS Fatima Calendar MVP - Seed Data
-- Este script deve ser executado APÓS as migrações do Flyway.

-- Limpa todas as tabelas do esquema calendario para garantir execução limpa e sem conflitos em re-execuções
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (
        SELECT tablename
        FROM pg_tables
        WHERE schemaname = 'calendario'
          AND tablename NOT IN (
              'flyway_schema_history',
              'anos_liturgicos',
              'tb_ciclo_liturgico',
              'tb_solenidade_liturgica',
              'ropa_operacoes',
              'ripd_avaliacoes'
          )
    ) LOOP
        EXECUTE 'TRUNCATE TABLE calendario.' || quote_ident(r.tablename) || ' RESTART IDENTITY CASCADE;';
    END LOOP;
END $$;

-- ============================================================================
-- 1. SEED DATA
-- ============================================================================

-- Pastorais e Movimentos Oficiais
INSERT INTO calendario.pastorais_movimentos_oficiais (id, nome, tipo, version)
VALUES
    -- Ação Sociotransformadora
    ('50000000-0000-0000-0000-000000000001', 'Pastoral da Criança', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000002', 'Pastoral da Pessoa Idosa', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000003', 'Pastoral Carcerária', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000004', 'Pastoral da Saúde', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000005', 'Pastoral da Sobriedade', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000006', 'Pastoral Afro-Brasileira', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000007', 'Pastoral do Migrante', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000008', 'Pastoral dos Brasileiros no Exterior', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000009', 'Pastoral da Aids', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000010', 'Pastoral da Mulher Marginalizada', 'PASTORAL', 0),
    -- Ação Evangelizadora (Setores Específicos)
    ('50000000-0000-0000-0000-000000000011', 'Pastoral Familiar', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000012', 'Pastoral da Juventude (PJ)', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000013', 'Pastoral da Educação', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000014', 'Pastoral da Comunicação (PASCOM)', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000015', 'Pastoral da Cultura', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000016', 'Pastoral Universitária', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000017', 'Pastoral do Menor', 'PASTORAL', 0),
    -- Ação Litúrgica e Espiritual
    ('50000000-0000-0000-0000-000000000018', 'Pastoral Litúrgica', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000019', 'Pastoral da Música', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000020', 'Pastoral do Batismo', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000021', 'Pastoral da Catequese (Iniciação à Vida Cristã)', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000022', 'Pastoral da Acolhida', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000023', 'Pastoral dos Coroinhas e Cerimoniários', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000024', 'Pastoral dos Noivos', 'PASTORAL', 0),
    -- Serviços de Apoio e Espiritualidade
    ('50000000-0000-0000-0000-000000000025', 'Pastoral do Dízimo', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000026', 'Pastoral Vocacional', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000027', 'Pastoral da Esperança', 'PASTORAL', 0),
    ('50000000-0000-0000-0000-000000000028', 'Pastoral Social', 'PASTORAL', 0),
    -- Movimentos (Espiritualidade e Devoção)
    ('50000000-0000-0000-0000-000000000101', 'Renovação Carismática Católica (RCC)', 'MOVIMENTO', 0),
    ('50000000-0000-0000-0000-000000000102', 'Apostolado da Oração', 'MOVIMENTO', 0),
    ('50000000-0000-0000-0000-000000000103', 'Movimento de Schoenstatt', 'MOVIMENTO', 0),
    ('50000000-0000-0000-0000-000000000104', 'Legião de Maria', 'MOVIMENTO', 0),
    -- Família e Casais
    ('50000000-0000-0000-0000-000000000105', 'Encontro de Casais com Cristo (ECC)', 'MOVIMENTO', 0),
    ('50000000-0000-0000-0000-000000000106', 'Movimento Familiar Cristão (MFC)', 'MOVIMENTO', 0),
    -- Formação e Evangelização
    ('50000000-0000-0000-0000-000000000107', 'Movimento de Cursilhos de Cristandade (MCC)', 'MOVIMENTO', 0),
    ('50000000-0000-0000-0000-000000000108', 'Movimento dos Focolares (Obra de Maria)', 'MOVIMENTO', 0),
    -- Oração e Engajamento de Homens e Mulheres
    ('50000000-0000-0000-0000-000000000109', 'Terço dos Homens', 'MOVIMENTO', 0),
    ('50000000-0000-0000-0000-000000000110', 'Oficinas de Oração e Vida', 'MOVIMENTO', 0)
ON CONFLICT (id) DO NOTHING;


-- ============================================================================
-- 1. ESTRUTURA CANÔNICA, CLERO & UNIDADES TERRITORIAIS
-- ============================================================================

-- Circunscrições Eclesiásticas (Dioceses / Cúrias)
INSERT INTO calendario.dioceses (
    id, nome, bispo_diocesano, cnpj_mitra, cidade, uf, contato, ativo, version,
    criado_em_utc, atualizado_em_utc, criado_por, atualizado_por
) VALUES (
    '1d000000-0000-0000-0000-000000000001',
    'Diocese de Campo Limpo',
    'Dom Valdir José de Castro, SSP',
    '61.378.766/0001-45',
    'São Paulo',
    'SP',
    'curia@diocesedecampolimpo.org.br',
    TRUE,
    0,
    CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'
) ON CONFLICT (id) DO UPDATE SET
    nome = EXCLUDED.nome,
    bispo_diocesano = EXCLUDED.bispo_diocesano,
    cnpj_mitra = EXCLUDED.cnpj_mitra,
    cidade = EXCLUDED.cidade,
    uf = EXCLUDED.uf,
    contato = EXCLUDED.contato,
    ativo = EXCLUDED.ativo;

-- Clérigos (Ministros Ordenados / Membros do Clero)
INSERT INTO calendario.clerigos (
    id, nome_civil, nome_eclesiastico, data_nascimento, pais_origem, cpf, rg, documento_estrangeiro,
    email, celular, telefone_fixo, whatsapp, endereco, grau_ordem, diocese_incardinacao,
    data_ordenacao_diaconal, data_ordenacao_presbiteral, data_ordenacao_episcopal,
    ativo, criado_em_utc, atualizado_em_utc, criado_por, atualizado_por, version
) VALUES
    ('1c000000-0000-0000-0000-000000000001', 'Pedro da Silva', 'Pe. Pedro da Silva', '1980-01-01', 'BRA', '00000000001', '111111111', NULL, 'padre.pedro@example.com', '11999990001', NULL, TRUE, 'Rua da Matriz, 10, Centro, São Paulo - SP', 'PADRE_DIOCESANO', 'Diocese de Campo Limpo', '2009-12-08', '2010-12-08', NULL, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 0),
    ('1c000000-0000-0000-0000-000000000006', 'João Batista', 'Pe. João Batista', '1985-06-24', 'BRA', '00000000006', '666666666', NULL, 'padre.joao@example.com', '11999990007', NULL, TRUE, 'Rua da Matriz, 10, Centro, São Paulo - SP', 'PADRE_DIOCESANO', 'Diocese de Campo Limpo', '2014-12-08', '2015-12-08', NULL, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 0),
    ('1c000000-0000-0000-0000-000000000007', 'Francisco de Assis Costa', 'Diác. Francisco de Assis', '1976-10-04', 'BRA', '00000000026', '262626262', NULL, 'diacono.francisco@example.com', '11999990026', '1133332211', TRUE, 'Av. São José, 180, São José Allamano, São Paulo - SP', 'DIACONO_PERMANENTE', 'Diocese de Campo Limpo', '2018-05-13', NULL, NULL, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 0),
    ('1c000000-0000-0000-0000-000000000008', 'Antônio Bento de Souza', 'Pe. Emérito Antônio Bento', '1945-02-15', 'BRA', '00000000027', '272727272', NULL, 'padre.antonio.emerito@example.com', '11999990027', NULL, FALSE, 'Rua da Paz, 50, Centro, São Paulo - SP', 'PADRE_DIOCESANO', 'Diocese de Campo Limpo', '1970-12-08', '1971-12-08', NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 0)
ON CONFLICT (id) DO UPDATE SET
    grau_ordem = EXCLUDED.grau_ordem,
    ativo = EXCLUDED.ativo;

-- Governo Eclesiástico Paroquial
INSERT INTO calendario.governo_eclesiastico (
    id, diocese_id, paroco_id, data_posse_paroco, decreto_erecao_paroquia,
    data_instalacao_paroquia, livro_tombo_numero, version,
    criado_em_utc, atualizado_em_utc, criado_por, atualizado_por
) VALUES (
    '2d000000-0000-0000-0000-000000000001',
    '1d000000-0000-0000-0000-000000000001',
    '1c000000-0000-0000-0000-000000000001',
    '2018-02-10',
    'Decreto Episcopal nº 12/1985',
    '1985-05-13',
    'Livro 01, fls. 12-14',
    0,
    CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'
) ON CONFLICT (id) DO UPDATE SET
    diocese_id = EXCLUDED.diocese_id,
    paroco_id = EXCLUDED.paroco_id,
    data_posse_paroco = EXCLUDED.data_posse_paroco,
    decreto_erecao_paroquia = EXCLUDED.decreto_erecao_paroquia,
    data_instalacao_paroquia = EXCLUDED.data_instalacao_paroquia,
    livro_tombo_numero = EXCLUDED.livro_tombo_numero;

-- Hierarquia territorial (UnidadeTerritorial): Matriz -> Comunidades.
INSERT INTO calendario.unidade_territorial (
    id, nome, tipo, contato, ativo, parent_id,
    padroeiro, data_festa_padroeira, data_dedicacao_altar, possui_sacrario, possui_pia_batismal, clerigo_responsavel_id,
    cnpj, inscricao_municipal, inscricao_imobiliaria_iptu, processo_imunidade_iptu,
    cartorio_rgi, matricula_imovel, tipo_aquisicao, area_terreno_m2, area_construida_m2,
    avcb_numero, avcb_validade, lotacao_maxima_bombeiros, codigo_consumidor_energia, codigo_consumidor_agua,
    telefone, email, endereco_cep, endereco_logradouro, endereco_numero, endereco_complemento, endereco_bairro, endereco_cidade, endereco_uf,
    version, criado_em_utc, atualizado_em_utc, criado_por, atualizado_por
) VALUES
    (
        '00000000-0000-0000-0000-000000000100', 'Igreja Matriz Nossa Senhora de Fátima', 'MATRIZ', 'matriz@nsfatima.com', TRUE, NULL,
        'Nossa Senhora de Fátima', '05-13', '1986-10-12', TRUE, TRUE, '1c000000-0000-0000-0000-000000000001',
        '61.378.766/0002-26', '1.234.567-8', '098.765.4321-0', 'Proc. 2015-0.123.456-7 (Deferido Art. 150 CF)',
        '11º Oficial de Registro de Imóveis da Comarca da Capital', 'Matrícula nº 45.892', 'DOACAO', 1500.00, 1100.00,
        'AVCB-2024-SP-789012', '2027-12-31', 650, '003456789-01 (Enel)', '09876543/21 (Sabesp)',
        '11988887777', 'matriz@nsfatima.org.br', '08000-000', 'Praça da Matriz', '100', NULL, 'Centro', 'São Paulo', 'SP',
        0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'
    ),
    (
        '00000000-0000-0000-0000-000000000200', 'Comunidade São José Allamano', 'COMUNIDADE', 'saojose@nsfatima.com', TRUE, '00000000-0000-0000-0000-000000000100',
        'São José Allamano', '02-16', NULL, TRUE, FALSE, '1c000000-0000-0000-0000-000000000006',
        '61.378.766/0002-26', '1.234.567-8', '098.765.4322-9', 'Proc. Mun. 2017-0.987.654-1 (Deferido)',
        '11º Oficial de Registro de Imóveis da Comarca da Capital', 'Matrícula nº 62.104', 'COMPRA_E_VENDA', 800.00, 450.00,
        'AVCB-2023-SP-345678', '2026-11-30', 250, '003456789-02', '09876543/22',
        '11988887702', 'saojose@nsfatima.org.br', '08000-003', 'Av. São José', '180', NULL, 'São José Allamano', 'São Paulo', 'SP',
        0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'
    ),
    (
        '00000000-0000-0000-0000-000000000300', 'Comunidade Santo Agostinho', 'COMUNIDADE', 'santoagostinho@nsfatima.com', TRUE, '00000000-0000-0000-0000-000000000100',
        'Santo Agostinho', '08-28', NULL, TRUE, FALSE, '1c000000-0000-0000-0000-000000000007',
        '61.378.766/0002-26', '1.234.567-8', '098.765.4323-7', 'Proc. Mun. 2019-0.555.444-3 (Deferido)',
        '11º Oficial de Registro de Imóveis da Comarca da Capital', 'Matrícula nº 78.331', 'DOACAO', 600.00, 380.00,
        'AVCB-2022-SP-112233', '2025-05-15', 180, '003456789-03', '09876543/23',
        '11988887703', 'santoagostinho@nsfatima.org.br', '08000-002', 'Rua Santo Agostinho', '80', NULL, 'Santo Agostinho', 'São Paulo', 'SP',
        0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'
    ),
    (
        '00000000-0000-0000-0000-0000000000dd', 'Comunidade Santana', 'COMUNIDADE', 'santana@nsfatima.com', TRUE, '00000000-0000-0000-0000-000000000100',
        'Santana', '07-26', NULL, TRUE, FALSE, '1c000000-0000-0000-0000-000000000001',
        NULL, NULL, NULL, NULL,
        NULL, NULL, NULL, NULL, NULL,
        NULL, NULL, NULL, NULL, NULL,
        '11988887704', 'santana@nsfatima.org.br', '08000-004', 'Rua Santana', '20', NULL, 'Santana', 'São Paulo', 'SP',
        0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'
    )
ON CONFLICT (id) DO UPDATE SET
    nome = EXCLUDED.nome,
    tipo = EXCLUDED.tipo,
    contato = EXCLUDED.contato,
    ativo = EXCLUDED.ativo,
    parent_id = EXCLUDED.parent_id,
    padroeiro = EXCLUDED.padroeiro,
    data_festa_padroeira = EXCLUDED.data_festa_padroeira,
    data_dedicacao_altar = EXCLUDED.data_dedicacao_altar,
    possui_sacrario = EXCLUDED.possui_sacrario,
    possui_pia_batismal = EXCLUDED.possui_pia_batismal,
    clerigo_responsavel_id = EXCLUDED.clerigo_responsavel_id,
    cnpj = EXCLUDED.cnpj,
    inscricao_municipal = EXCLUDED.inscricao_municipal,
    inscricao_imobiliaria_iptu = EXCLUDED.inscricao_imobiliaria_iptu,
    processo_imunidade_iptu = EXCLUDED.processo_imunidade_iptu,
    cartorio_rgi = EXCLUDED.cartorio_rgi,
    matricula_imovel = EXCLUDED.matricula_imovel,
    tipo_aquisicao = EXCLUDED.tipo_aquisicao,
    area_terreno_m2 = EXCLUDED.area_terreno_m2,
    area_construida_m2 = EXCLUDED.area_construida_m2,
    avcb_numero = EXCLUDED.avcb_numero,
    avcb_validade = EXCLUDED.avcb_validade,
    lotacao_maxima_bombeiros = EXCLUDED.lotacao_maxima_bombeiros,
    codigo_consumidor_energia = EXCLUDED.codigo_consumidor_energia,
    codigo_consumidor_agua = EXCLUDED.codigo_consumidor_agua,
    telefone = EXCLUDED.telefone,
    email = EXCLUDED.email,
    endereco_cep = EXCLUDED.endereco_cep,
    endereco_logradouro = EXCLUDED.endereco_logradouro,
    endereco_numero = EXCLUDED.endereco_numero,
    endereco_complemento = EXCLUDED.endereco_complemento,
    endereco_bairro = EXCLUDED.endereco_bairro,
    endereco_cidade = EXCLUDED.endereco_cidade,
    endereco_uf = EXCLUDED.endereco_uf;

-- Grupos Paroquiais (Conselhos/Pastorais/Movimentos). Conselhos têm organização-mãe diretamente na
-- UnidadeTerritorial (Matriz/Comunidade). Pastorais têm organização-mãe um Conselho. Os antigos 4 tipos de
-- conselho (CONSELHO_PASTORAL/CONSELHO_ECONOMICO/CPP/CPC) colapsaram em um único tipo CONSELHO.
INSERT INTO calendario.organizacao (id, nome, tipo, contato, ativo, parent_id, pastoral_oficial_id, version)
VALUES
    -- Conselhos Paroquiais (organização-mãe: Igreja Matriz)
    ('00000000-0000-0000-0000-0000000000cc', 'Conselho Pastoral Paroquial', 'CONSELHO', 'cpp@nsfatima.com', TRUE, '00000000-0000-0000-0000-000000000100', NULL, 0),
    ('00000000-0000-0000-0000-000000000099', 'Conselho Econômico Paroquial', 'CONSELHO', 'economico@nsfatima.com', TRUE, '00000000-0000-0000-0000-000000000100', NULL, 0),
    -- Conselhos Comunitários (organização-mãe: cada Comunidade)
    ('00000000-0000-0000-0000-0000000002c0', 'Conselho Pastoral Comunitário - São José Allamano', 'CONSELHO', 'cpc.saojose@nsfatima.com', TRUE, '00000000-0000-0000-0000-000000000200', NULL, 0),
    ('00000000-0000-0000-0000-0000000002e0', 'Conselho Econômico Comunitário - São José Allamano', 'CONSELHO', 'cec.saojose@nsfatima.com', TRUE, '00000000-0000-0000-0000-000000000200', NULL, 0),
    ('00000000-0000-0000-0000-0000000003c0', 'Conselho Pastoral Comunitário - Santo Agostinho', 'CONSELHO', 'cpc.santoagostinho@nsfatima.com', TRUE, '00000000-0000-0000-0000-000000000300', NULL, 0),
    ('00000000-0000-0000-0000-0000000003e0', 'Conselho Econômico Comunitário - Santo Agostinho', 'CONSELHO', 'cec.santoagostinho@nsfatima.com', TRUE, '00000000-0000-0000-0000-000000000300', NULL, 0),
    -- Pastorais Paroquiais (organização-mãe: CPP)
    ('00000000-0000-0000-0000-0000000000aa', 'Pastoral da Comunicação', 'PASTORAL', 'pascom@nsfatima.com', TRUE, '00000000-0000-0000-0000-0000000000cc', '50000000-0000-0000-0000-000000000014', 0),
    ('00000000-0000-0000-0000-0000000000bb', 'Pastoral da Juventude', 'PASTORAL', 'juventude@nsfatima.com', TRUE, '00000000-0000-0000-0000-0000000000cc', '50000000-0000-0000-0000-000000000012', 0),
    ('00000000-0000-0000-0000-0000000000ee', 'Pastoral da Catequese', 'PASTORAL', 'catequese@nsfatima.com', TRUE, '00000000-0000-0000-0000-0000000000cc', '50000000-0000-0000-0000-000000000021', 0),
    ('00000000-0000-0000-0000-0000000000ff', 'Pastoral do Batismo', 'PASTORAL', 'batismo@nsfatima.com', TRUE, '00000000-0000-0000-0000-0000000000cc', '50000000-0000-0000-0000-000000000020', 0),
    -- Pastorais Comunitárias (filhas dos CPCs)
    ('00000000-0000-0000-0000-0000000002a1', 'Pastoral da Acolhida - São José Allamano', 'PASTORAL', 'acolhida.saojose@nsfatima.com', TRUE, '00000000-0000-0000-0000-0000000002c0', '50000000-0000-0000-0000-000000000022', 0),
    ('00000000-0000-0000-0000-0000000002d1', 'Pastoral do Dízimo - São José Allamano', 'PASTORAL', 'dizimo.saojose@nsfatima.com', TRUE, '00000000-0000-0000-0000-0000000002c0', '50000000-0000-0000-0000-000000000025', 0),
    ('00000000-0000-0000-0000-0000000003a1', 'Pastoral da Liturgia - Santo Agostinho', 'PASTORAL', 'liturgia.santoagostinho@nsfatima.com', TRUE, '00000000-0000-0000-0000-0000000003c0', '50000000-0000-0000-0000-000000000018', 0),
    ('00000000-0000-0000-0000-0000000003b1', 'Pastoral Social - Santo Agostinho', 'PASTORAL', 'social.santoagostinho@nsfatima.com', TRUE, '00000000-0000-0000-0000-0000000003c0', '50000000-0000-0000-0000-000000000028', 0)
ON CONFLICT (id) DO NOTHING;

-- Classificação eclesial das organizações semeadas (subtipo de conselho e múnus das pastorais).
UPDATE calendario.organizacao SET subtipo_conselho = CASE
        WHEN nome ILIKE '%econ%' THEN 'CAEP'
        WHEN nome ILIKE '%comunit%' THEN 'CPC'
        ELSE 'CPP' END
WHERE tipo = 'CONSELHO';
UPDATE calendario.organizacao SET setor_pastoral = CASE
        WHEN nome ILIKE '%Liturgia%' OR nome ILIKE '%Batismo%' OR nome ILIKE '%Acolhida%' THEN 'SANTIFICACAO_LITURGIA'
        WHEN nome ILIKE '%Dízimo%' OR nome ILIKE '%Social%' THEN 'SOCIAL_CARIDADE'
        ELSE 'FORMACAO_ENSINAR' END
WHERE tipo = 'PASTORAL';
-- Dados de exemplo: movimentos do catálogo com estatuto reconhecido (necessário para instanciar movimentos).
UPDATE calendario.pastorais_movimentos_oficiais
SET ambito = 'DIOCESANO', estatuto_autoridade = 'Bispo diocesano (dado de exemplo)',
    estatuto_data = DATE '2000-01-01', estatuto_referencia = 'Seed de desenvolvimento'
WHERE tipo = 'MOVIMENTO' AND estatuto_autoridade IS NULL;

-- Locations (Locais) — sempre vinculadas a uma UnidadeTerritorial (Matriz/Comunidade)
INSERT INTO calendario.locais (
    id, nome, tipo, capacidade, capacidade_maxima, cep, logradouro, numero, complemento, bairro, cidade, uf, descricao, ativo, organizacao_id, version
) VALUES
    ('00000000-0000-0000-0000-000000000001', 'Igreja Principal', 'IGREJA', 500, 500, '08000-000', 'Praça da Matriz', '100', NULL, 'Centro', 'São Paulo', 'SP', 'Nave principal climatizada com sistema de som e transmissão.', TRUE, '00000000-0000-0000-0000-000000000100', 0),
    ('00000000-0000-0000-0000-000000000002', 'Salão Paroquial', 'SALAO', 300, 300, '08000-000', 'Rua da Matriz', '120', NULL, 'Centro', 'São Paulo', 'SP', 'Salão de festas paroquiais com palco e mesas.', TRUE, '00000000-0000-0000-0000-000000000100', 0),
    ('00000000-0000-0000-0000-000000000003', 'Sala de Catequese 1', 'SALA', 30, 30, '08000-000', 'Rua da Matriz', '120', 'Sala 1', 'Centro', 'São Paulo', 'SP', 'Sala com lousa, carteiras e projetor fixo.', TRUE, '00000000-0000-0000-0000-000000000100', 0),
    ('00000000-0000-0000-0000-000000000004', 'Cozinha Paroquial', 'SALA', 15, 15, '08000-000', 'Rua da Matriz', '120', 'Anexo Salão', 'Centro', 'São Paulo', 'SP', 'Cozinha industrial equipada para quermesses e eventos.', TRUE, '00000000-0000-0000-0000-000000000100', 0),
    ('00000000-0000-0000-0000-000000000005', 'Salão Comunidade São José Allamano', 'SALAO', 150, 150, '08000-003', 'Av. São José', '50', NULL, 'São José Allamano', 'São Paulo', 'SP', 'Espaço comunitário com ventiladores e som portátil.', TRUE, '00000000-0000-0000-0000-000000000200', 0),
    ('00000000-0000-0000-0000-000000000006', 'Salão Comunidade Santo Agostinho', 'SALAO', 150, 150, '08000-002', 'Rua Santo Agostinho', '25', NULL, 'Santo Agostinho', 'São Paulo', 'SP', 'Salão para encontros e celebrações da comunidade.', TRUE, '00000000-0000-0000-0000-000000000300', 0),
    ('00000000-0000-0000-0000-000000000007', 'Capela Menino Jesus (Desativada)', 'CAPELA', 40, 40, '08000-004', 'Rua dos Anjos', '77', NULL, 'Vila Curuçá', 'São Paulo', 'SP', 'Capela histórica temporariamente desativada para restauro.', FALSE, '00000000-0000-0000-0000-000000000100', 0)
ON CONFLICT (id) DO UPDATE SET
    nome = EXCLUDED.nome,
    tipo = EXCLUDED.tipo,
    capacidade = EXCLUDED.capacidade,
    capacidade_maxima = EXCLUDED.capacidade_maxima,
    cep = EXCLUDED.cep,
    logradouro = EXCLUDED.logradouro,
    numero = EXCLUDED.numero,
    complemento = EXCLUDED.complemento,
    bairro = EXCLUDED.bairro,
    cidade = EXCLUDED.cidade,
    uf = EXCLUDED.uf,
    descricao = EXCLUDED.descricao,
    ativo = EXCLUDED.ativo;

-- Users (Usuarios)

-- Encargos Clericais (Posições institucionais do Clero)
INSERT INTO calendario.encargos_clericais (
    id, clerigo_id, unidade_territorial_id, funcao, atual, criado_em_utc, encerrado_em_utc
) VALUES
    ('2c000000-0000-0000-0000-000000000001', '1c000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000100', 'PAROCO', TRUE, CURRENT_TIMESTAMP, NULL),
    ('2c000000-0000-0000-0000-000000000006', '1c000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000100', 'VIGARIO_PAROQUIAL', TRUE, CURRENT_TIMESTAMP, NULL),
    ('2c000000-0000-0000-0000-000000000007', '1c000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000200', 'DIACONO_AUXILIAR', TRUE, CURRENT_TIMESTAMP, NULL),
    ('2c000000-0000-0000-0000-000000000008', '1c000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000100', 'PAROCO', FALSE, '2005-01-01T00:00:00Z', '2020-12-31T23:59:59Z')
ON CONFLICT (id) DO NOTHING;

-- Fieis (pessoas físicas correspondentes aos Usuarios leigos e membros de comunidades)
INSERT INTO calendario.fieis (
    id, nome, cpf, cpf_hash, data_nascimento, email, telefone,
    endereco_logradouro, endereco_numero, endereco_bairro, endereco_cidade, endereco_estado, endereco_cep,
    rg, sexo, profissao, celular_whatsapp, preferencia_canal_comunicacao, estado_civil,
    vocacao, ativo, criado_em_utc, atualizado_em_utc, criado_por, atualizado_por,
    habilidades_voluntariado, termo_consentimento_aceito, uso_imagem_autorizado, permitir_divulgacao_aniversario
)
VALUES
    ('1f000000-0000-0000-0000-000000000000', 'Administrador do Sistema', '00000000000', '0000000000000000000000000000000000000000000000000000000000000000', '1980-01-01', 'admin@example.com', '11999990000', 'Rua da Matriz', '1', 'Centro', 'São Paulo', 'SP', '08000-000', '000000000', 'NAO_INFORMADO', 'Administrador', '11999990000', 'EMAIL', 'SOLTEIRO', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Administração de Sistemas', TRUE, TRUE, FALSE),
    ('1f000000-0000-0000-0000-000000000002', 'Maria Oliveira', '00000000002', '83764048c38ff46c8bea9b07d9ff2d8f8ee759334e3c4040da075c6de4964ade', '1980-01-01', 'maria.catequese@example.com', '11999990002', 'Rua das Flores', '100', 'Vila Curuçá', 'São Paulo', 'SP', '08000-001', '222222222', 'FEMININO', 'Professora', '11999990002', 'WHATSAPP', 'CASADO_IGREJA', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Catequese, Canto', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000003', 'João Santos', '00000000003', '5fe5f4974dabb8ad6e16a663a5da789608363f7ef8d036e90a08a82e76725a7e', '1980-01-01', 'joao.liturgia@example.com', '11999990003', 'Rua Santo Agostinho', '25', 'Santo Agostinho', 'São Paulo', 'SP', '08000-002', '333333333', 'MASCULINO', 'Engenheiro', '11999990003', 'WHATSAPP', 'SOLTEIRO', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Som e Mídia, Liturgia', TRUE, FALSE, TRUE),
    ('1f000000-0000-0000-0000-000000000004', 'Pedro Junior', '00000000004', '8edd917ae34b0c41d9c5d1219601a98c5c24a6949334f89b8075cbcae32d6d14', '1980-01-01', 'pedro.liturgia@example.com', '11999990004', 'Av. São José', '50', 'São José Allamano', 'São Paulo', 'SP', '08000-003', '444444444', 'MASCULINO', 'Estudante', '11999990004', 'WHATSAPP', 'SOLTEIRO', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Juventude, Violão', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000005', 'Maria do Conselho', '00000000005', '575bb6dd332492ed89809e98c1eb300343e97898c12b09414560471242bed35a', '1980-01-01', 'maria.conselho@example.com', '11999990005', 'Rua Central', '12', 'Centro', 'São Paulo', 'SP', '08000-000', '555555555', 'FEMININO', 'Administradora', '11999990005', 'WHATSAPP', 'CASADO_IGREJA', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Gestão Pastoral', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000007', 'José do Conselho', '00000000007', '6b315f73399206b7b957093bc830705cf059be0d2c0bfdcf1afe52b704c1e7a9', '1980-01-01', 'jose.conselho@example.com', '11999990008', 'Rua Central', '12', 'Centro', 'São Paulo', 'SP', '08000-000', '777777777', 'MASCULINO', 'Contador', '11999990008', 'WHATSAPP', 'CASADO_IGREJA', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Conselho Pastoral', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000008', 'Ana do Conselho', '00000000008', '46026a0184154dba96ac2cf6ef69aa6a57dcc07d768d8354b3ddd16008d355ea', '1980-01-01', 'ana.conselho@example.com', '11999990009', 'Rua Nova', '45', 'Vila Curuçá', 'São Paulo', 'SP', '08000-001', '888888888', 'FEMININO', 'Advogada', '11999990009', 'WHATSAPP', 'CASADO_IGREJA', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Apoio Jurídico', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000009', 'Lúcia de Oliveira', '00000000009', 'cb10f8c68fbb2772eb8c11b4e4f0ee27937db6f3347d9696f709df9e94a5c487', '1980-01-01', 'lucia.catequese@example.com', '11999990010', 'Rua das Flores', '100', 'Vila Curuçá', 'São Paulo', 'SP', '08000-001', '999999999', 'FEMININO', 'Pedagoga', '11999990010', 'WHATSAPP', 'SOLTEIRO', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Catequese Infantil', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000010', 'Carlos de Oliveira', '00000000010', 'bc40a6e499021d2b5a4b0b60e932d6b53053384218f81acdcb11fd83939be605', '1980-01-01', 'carlos.catequese@example.com', '11999990011', 'Rua das Flores', '100', 'Vila Curuçá', 'São Paulo', 'SP', '08000-001', '101010101', 'MASCULINO', 'Arquiteto', '11999990011', 'WHATSAPP', 'SOLTEIRO', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Apoio Eventos', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000011', 'Lucas dos Santos', '00000000011', 'ec95ca9a68d5e645068bff18a444f5035a9c474a6b44d186a20ed7e05a29689f', '1980-01-01', 'lucas.juventude@example.com', '11999990012', 'Av. São José', '55', 'São José Allamano', 'São Paulo', 'SP', '08000-003', '111011101', 'MASCULINO', 'Designer', '11999990012', 'WHATSAPP', 'SOLTEIRO', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Redes Sociais, Mídia', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000012', 'Pedro Finanças', '00000000012', 'a7bbab4eab5ae60a310a77448f83ecae88ce92dfd60157871d94db9a07fe185f', '1980-01-01', 'pedro.financas@example.com', '11999990091', 'Rua Principal', '200', 'Centro', 'São Paulo', 'SP', '08000-000', '121212121', 'MASCULINO', 'Economista', '11999990091', 'WHATSAPP', 'CASADO_IGREJA', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Finanças Paroquiais', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000013', 'Ana Administração', '00000000013', '82af09a26b663ccb5c486e3f39ae6c96edef701c29417c3003451839ce2a889b', '1980-01-01', 'ana.administracao@example.com', '11999990092', 'Rua Principal', '200', 'Centro', 'São Paulo', 'SP', '08000-000', '131313131', 'FEMININO', 'Administradora', '11999990092', 'WHATSAPP', 'CASADO_IGREJA', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Administração', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000014', 'Lúcia Fernandes (Conselheira CPC Santo Agostinho)', '00000000014', 'a2b86a5f7a87f04cc769393e90bbeef42e403ba38d565f2ada4cfd886096bb4b', '1980-01-01', 'lucia.conselhocpc@example.com', '11999990013', 'Rua Santo Agostinho', '80', 'Santo Agostinho', 'São Paulo', 'SP', '08000-002', '141414141', 'FEMININO', 'Assistente Social', '11999990013', 'WHATSAPP', 'SOLTEIRO', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Coordenação Comunitária', TRUE, TRUE, TRUE),

    -- Fiéis adicionais para cobertura de TODAS as Comunidades e Pastorais:
    ('1f000000-0000-0000-0000-000000000015', 'Gabriel Coordenador São José', '00000000015', 'f15hash000000000000000000000000000000000000000000000000000000001', '1985-03-15', 'gabriel.saojose@example.com', '11988880015', 'Rua das Palmeiras', '30', 'São José Allamano', 'São Paulo', 'SP', '08000-003', '151515151', 'MASCULINO', 'Comerciante', '11988880015', 'WHATSAPP', 'CASADO_IGREJA', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Coordenação Pastoral', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000016', 'Rafael Secretário São José', '00000000016', 'f16hash000000000000000000000000000000000000000000000000000000002', '1988-07-20', 'rafael.saojose@example.com', '11988880016', 'Rua das Palmeiras', '35', 'São José Allamano', 'São Paulo', 'SP', '08000-003', '161616161', 'MASCULINO', 'Professor', '11988880016', 'WHATSAPP', 'SOLTEIRO', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Apoio Comunitário', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000017', 'Marcos Tesoureiro São José', '00000000017', 'f17hash000000000000000000000000000000000000000000000000000000003', '1979-11-05', 'marcos.tesoureiro@example.com', '11988880017', 'Av. São José', '102', 'São José Allamano', 'São Paulo', 'SP', '08000-003', '171717171', 'MASCULINO', 'Bancário', '11988880017', 'WHATSAPP', 'CASADO_IGREJA', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Finanças e Caixa', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000018', 'Mateus Tesoureiro Santo Agostinho', '00000000018', 'f18hash000000000000000000000000000000000000000000000000000000004', '1982-04-12', 'mateus.santoagostinho@example.com', '11988880018', 'Rua Santo Agostinho', '150', 'Santo Agostinho', 'São Paulo', 'SP', '08000-002', '181818181', 'MASCULINO', 'Administrador', '11988880018', 'WHATSAPP', 'CASADO_IGREJA', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Gestão Financeira', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000019', 'Tiago Pascom', '00000000019', 'f19hash000000000000000000000000000000000000000000000000000000005', '1992-09-08', 'tiago.pascom@example.com', '11988880019', 'Rua Central', '88', 'Centro', 'São Paulo', 'SP', '08000-000', '191919191', 'MASCULINO', 'Jornalista', '11988880019', 'WHATSAPP', 'SOLTEIRO', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Fotografia, Transmissões', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000020', 'Isabel Batismo', '00000000020', 'f20hash000000000000000000000000000000000000000000000000000000006', '1975-01-25', 'isabel.batismo@example.com', '11988880020', 'Rua das Rosas', '14', 'Vila Curuçá', 'São Paulo', 'SP', '08000-001', '202020202', 'FEMININO', 'Enfermeira', '11988880020', 'WHATSAPP', 'CASADO_IGREJA', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Preparação do Batismo', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000021', 'Marta Acolhida São José', '00000000021', 'f21hash000000000000000000000000000000000000000000000000000000007', '1984-06-18', 'marta.acolhida@example.com', '11988880021', 'Rua das Palmeiras', '90', 'São José Allamano', 'São Paulo', 'SP', '08000-003', '212121212', 'FEMININO', 'Recepcionista', '11988880021', 'WHATSAPP', 'CASADO_IGREJA', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Acolhida nas Missas', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000022', 'Paulo Dízimo São José', '00000000022', 'f22hash000000000000000000000000000000000000000000000000000000008', '1978-12-02', 'paulo.dizimo@example.com', '11988880022', 'Av. São José', '210', 'São José Allamano', 'São Paulo', 'SP', '08000-003', '222222223', 'MASCULINO', 'Vendedor', '11988880022', 'WHATSAPP', 'CASADO_IGREJA', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Conscientização do Dízimo', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000023', 'Teresa Social Santo Agostinho', '00000000023', 'f23hash000000000000000000000000000000000000000000000000000000009', '1981-08-30', 'teresa.social@example.com', '11988880023', 'Rua Santo Agostinho', '215', 'Santo Agostinho', 'São Paulo', 'SP', '08000-002', '232323234', 'FEMININO', 'Assistente Social', '11988880023', 'WHATSAPP', 'SOLTEIRO', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Cestas Básicas e Vicentinos', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000024', 'Lucas Fiel São José', '00000000024', 'f24hash000000000000000000000000000000000000000000000000000000010', '1995-10-10', 'lucas.saojose@example.com', '11988880024', 'Av. São José', '300', 'São José Allamano', 'São Paulo', 'SP', '08000-003', '242424245', 'MASCULINO', 'Técnico em TI', '11988880024', 'WHATSAPP', 'SOLTEIRO', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Vicentinos, Acolhida', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000025', 'Clara Fiel Santo Agostinho', '00000000025', 'f25hash000000000000000000000000000000000000000000000000000000011', '1993-05-14', 'clara.santoagostinho@example.com', '11988880025', 'Rua Santo Agostinho', '310', 'Santo Agostinho', 'São Paulo', 'SP', '08000-002', '252525256', 'FEMININO', 'Bióloga', '11988880025', 'WHATSAPP', 'SOLTEIRO', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Decoração e Liturgia', TRUE, TRUE, TRUE),
    ('1f000000-0000-0000-0000-000000000026', 'Joaquim Falecido da Silva', '00000000028', 'f26hash000000000000000000000000000000000000000000000000000000012', '1935-08-10', 'joaquim.falecido@example.com', '11988880028', 'Rua da Paz', '12', 'Centro', 'São Paulo', 'SP', '08000-000', '282828282', 'MASCULINO', 'Aposentado', '11988880028', 'EMAIL', 'VIUVO', 'LEIGO', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Oração', TRUE, FALSE, FALSE),
    ('1f000000-0000-0000-0000-000000000027', 'Francisca Secretária', '00000000027', 'f27hash000000000000000000000000000000000000000000000000000000013', '1986-04-15', 'secretaria@nsfatima.com', '11988880027', 'Praça da Matriz', '10', 'Centro', 'São Paulo', 'SP', '08000-000', '272727272', 'FEMININO', 'Secretária Paroquial', '11988880027', 'WHATSAPP', 'SOLTEIRO', 'LEIGO', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 'Atendimento Paroquial, Documentação', TRUE, TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;

-- Tabela de Dependentes / Filhos do Fiel
INSERT INTO calendario.fiel_dependentes (id, fiel_id, nome, data_nascimento, parentesco, batizado, primeira_comunhao, crismado, criado_em_utc)
VALUES
    ('95000000-0000-0000-0000-000000000001', '1f000000-0000-0000-0000-000000000002', 'Lucas Oliveira', '2015-05-12', 'FILHO', TRUE, TRUE, FALSE, CURRENT_TIMESTAMP),
    ('95000000-0000-0000-0000-000000000002', '1f000000-0000-0000-0000-000000000002', 'Sofia Oliveira', '2018-09-20', 'FILHO', TRUE, FALSE, FALSE, CURRENT_TIMESTAMP),
    ('95000000-0000-0000-0000-000000000003', '1f000000-0000-0000-0000-000000000007', 'Gabriel do Conselho', '2012-01-30', 'FILHO', TRUE, TRUE, TRUE, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

INSERT INTO calendario.usuarios (id, username, password_hash, enabled, roles, igreja_id, version, fiel_id, clerigo_id)
VALUES 
    ('10000000-0000-0000-0000-000000000000', 'admin', '{noop}senha123', TRUE, 'ADMIN', '00000000-0000-0000-0000-000000000100', 0, '1f000000-0000-0000-0000-000000000000', NULL),
    ('10000000-0000-0000-0000-000000000001', 'padre.pedro', '{noop}senha123', TRUE, 'PAROCO', '00000000-0000-0000-0000-000000000100', 0, NULL, '1c000000-0000-0000-0000-000000000001'),
    ('10000000-0000-0000-0000-000000000002', 'maria.catequese', '{noop}senha123', TRUE, 'COORDENADOR', '00000000-0000-0000-0000-000000000100', 0, '1f000000-0000-0000-0000-000000000002', NULL),
    ('10000000-0000-0000-0000-000000000003', 'joao.liturgia', '{noop}senha123', TRUE, 'VOLUNTARIO', '00000000-0000-0000-0000-000000000300', 0, '1f000000-0000-0000-0000-000000000003', NULL),
    ('10000000-0000-0000-0000-000000000004', 'pedro.liturgia', '{noop}senha123', TRUE, 'COORDENADOR', '00000000-0000-0000-0000-000000000100', 0, '1f000000-0000-0000-0000-000000000004', NULL),
    ('10000000-0000-0000-0000-000000000005', 'maria.conselho', '{noop}senha123', TRUE, 'SECRETARIO_CONSELHO', '00000000-0000-0000-0000-000000000100', 0, '1f000000-0000-0000-0000-000000000005', NULL),
    ('10000000-0000-0000-0000-000000000007', 'padre.joao', '{noop}senha123', TRUE, 'VIGARIO', '00000000-0000-0000-0000-000000000100', 0, NULL, '1c000000-0000-0000-0000-000000000006'),
    ('10000000-0000-0000-0000-000000000008', 'jose.conselho', '{noop}senha123', TRUE, 'MEMBRO_CONSELHO_PASTORAL', '00000000-0000-0000-0000-000000000100', 0, '1f000000-0000-0000-0000-000000000007', NULL),
    ('10000000-0000-0000-0000-000000000009', 'ana.conselho', '{noop}senha123', TRUE, 'MEMBRO_CONSELHO_PASTORAL', '00000000-0000-0000-0000-000000000100', 0, '1f000000-0000-0000-0000-000000000008', NULL),
    ('10000000-0000-0000-0000-000000000010', 'lucia.catequese', '{noop}senha123', TRUE, 'COORDENADOR', '00000000-0000-0000-0000-000000000100', 0, '1f000000-0000-0000-0000-000000000009', NULL),
    ('10000000-0000-0000-0000-000000000011', 'carlos.catequese', '{noop}senha123', TRUE, 'VOLUNTARIO', '00000000-0000-0000-0000-000000000100', 0, '1f000000-0000-0000-0000-000000000010', NULL),
    ('10000000-0000-0000-0000-000000000012', 'lucas.juventude', '{noop}senha123', TRUE, 'COORDENADOR', '00000000-0000-0000-0000-000000000100', 0, '1f000000-0000-0000-0000-000000000011', NULL),
    ('10000000-0000-0000-0000-000000000091', 'pedro.financas', '{noop}senha123', TRUE, 'MEMBRO_CONSELHO_ECONOMICO', '00000000-0000-0000-0000-000000000100', 0, '1f000000-0000-0000-0000-000000000012', NULL),
    ('10000000-0000-0000-0000-000000000092', 'ana.administracao', '{noop}senha123', TRUE, 'MEMBRO_CONSELHO_ECONOMICO', '00000000-0000-0000-0000-000000000100', 0, '1f000000-0000-0000-0000-000000000013', NULL),
    ('10000000-0000-0000-0000-000000000013', 'lucia.conselhocpc', '{noop}senha123', TRUE, 'MEMBRO_CONSELHO_PASTORAL', '00000000-0000-0000-0000-000000000300', 0, '1f000000-0000-0000-0000-000000000014', NULL),
    ('10000000-0000-0000-0000-000000000026', 'diacono.francisco', '{noop}senha123', TRUE, 'DIACONO_PAROQUIAL', '00000000-0000-0000-0000-000000000200', 0, NULL, '1c000000-0000-0000-0000-000000000007'),
    ('10000000-0000-0000-0000-000000000027', 'secretaria.paroquial', '{noop}senha123', TRUE, 'SECRETARIA_PAROQUIAL', '00000000-0000-0000-0000-000000000100', 0, '1f000000-0000-0000-0000-000000000027', NULL),
    ('10000000-0000-0000-0000-000000000093', 'gabriel.conselhocpc', '{noop}senha123', TRUE, 'SECRETARIO_CONSELHO', '00000000-0000-0000-0000-000000000200', 0, '1f000000-0000-0000-0000-000000000015', NULL),
    ('10000000-0000-0000-0000-000000000094', 'marta.acolhida', '{noop}senha123', TRUE, 'COORDENADOR', '00000000-0000-0000-0000-000000000200', 0, '1f000000-0000-0000-0000-000000000021', NULL),
    ('10000000-0000-0000-0000-000000000095', 'isabel.batismo', '{noop}senha123', TRUE, 'COORDENADOR', '00000000-0000-0000-0000-000000000100', 0, '1f000000-0000-0000-0000-000000000020', NULL),
    ('10000000-0000-0000-0000-000000000096', 'tiago.pascom', '{noop}senha123', TRUE, 'COORDENADOR', '00000000-0000-0000-0000-000000000100', 0, '1f000000-0000-0000-0000-000000000019', NULL)
ON CONFLICT (username) DO UPDATE SET
    password_hash = EXCLUDED.password_hash,
    enabled = EXCLUDED.enabled,
    roles = EXCLUDED.roles,
    igreja_id = EXCLUDED.igreja_id,
    fiel_id = EXCLUDED.fiel_id,
    clerigo_id = EXCLUDED.clerigo_id;

-- Vínculos Fiel-Organizacao (membro_grupo): chaveados por fiel_id, garantindo membros e coordenadores em TODAS as pastorais e conselhos.
INSERT INTO calendario.membro_grupo (id, fiel_id, organizacao_id, tipo_organizacao, papel, igreja_vinculo_id, ativo, criado_em_utc, atualizado_em_utc)
VALUES
    -- CPP e CAE (Matriz)
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-0000000000cc', 'CONSELHO', 'secretario-conselho', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-0000000000cc', 'CONSELHO', 'coordenador', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-0000000000cc', 'CONSELHO', 'secretario-grupo', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000012', '00000000-0000-0000-0000-000000000099', 'CONSELHO', 'secretario-conselho', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000013', '00000000-0000-0000-0000-000000000099', 'CONSELHO', 'coordenador', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

    -- CPC e CEC São José Allamano
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000015', '00000000-0000-0000-0000-0000000002c0', 'CONSELHO', 'secretario-conselho', '00000000-0000-0000-0000-000000000200', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000016', '00000000-0000-0000-0000-0000000002c0', 'CONSELHO', 'coordenador', '00000000-0000-0000-0000-000000000200', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000017', '00000000-0000-0000-0000-0000000002e0', 'CONSELHO', 'coordenador', '00000000-0000-0000-0000-000000000200', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

    -- CPC e CEC Santo Agostinho
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000014', '00000000-0000-0000-0000-0000000003c0', 'CONSELHO', 'secretario-conselho', '00000000-0000-0000-0000-000000000300', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000018', '00000000-0000-0000-0000-0000000003e0', 'CONSELHO', 'coordenador', '00000000-0000-0000-0000-000000000300', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000025', '00000000-0000-0000-0000-0000000003c0', 'CONSELHO', 'coordenador', '00000000-0000-0000-0000-000000000300', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

    -- Pastorais Paroquiais (PASCOM, Juventude, Catequese, Batismo)
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000019', '00000000-0000-0000-0000-0000000000aa', 'PASTORAL', 'coordenador', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-0000000000aa', 'PASTORAL', 'voluntario', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-0000000000bb', 'PASTORAL', 'coordenador', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-0000000000bb', 'PASTORAL', 'voluntario', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-0000000000ee', 'PASTORAL', 'coordenador', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-0000000000ee', 'PASTORAL', 'secretario-grupo', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-0000000000ee', 'PASTORAL', 'voluntario', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000020', '00000000-0000-0000-0000-0000000000ff', 'PASTORAL', 'coordenador', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-0000000000ff', 'PASTORAL', 'voluntario', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

    -- Pastorais Comunitárias (São José Allamano & Santo Agostinho)
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000021', '00000000-0000-0000-0000-0000000002a1', 'PASTORAL', 'coordenador', '00000000-0000-0000-0000-000000000200', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000024', '00000000-0000-0000-0000-0000000002a1', 'PASTORAL', 'voluntario', '00000000-0000-0000-0000-000000000200', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000022', '00000000-0000-0000-0000-0000000002d1', 'PASTORAL', 'coordenador', '00000000-0000-0000-0000-000000000200', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000015', '00000000-0000-0000-0000-0000000002d1', 'PASTORAL', 'voluntario', '00000000-0000-0000-0000-000000000200', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-0000000003a1', 'PASTORAL', 'coordenador', '00000000-0000-0000-0000-000000000300', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000025', '00000000-0000-0000-0000-0000000003a1', 'PASTORAL', 'voluntario', '00000000-0000-0000-0000-000000000300', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000023', '00000000-0000-0000-0000-0000000003b1', 'PASTORAL', 'coordenador', '00000000-0000-0000-0000-000000000300', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000014', '00000000-0000-0000-0000-0000000003b1', 'PASTORAL', 'voluntario', '00000000-0000-0000-0000-000000000300', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

    -- Escopo direto na Comunidade (organizacao_id = Santo Agostinho)
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000014', '00000000-0000-0000-0000-000000000300', 'CONSELHO', 'membro-conselho-pastoral', '00000000-0000-0000-0000-000000000300', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)

ON CONFLICT DO NOTHING;

-- Years (Anos Paroquiais)
INSERT INTO calendario.anos_paroquiais (ano, status, data_fechamento_utc)
VALUES 
    (2025, 'CONCLUIDO', '2025-01-01T00:00:00Z'),
    (2026, 'EM_PLANEJAMENTO', NULL),
    (2027, 'EM_PLANEJAMENTO', NULL)
ON CONFLICT (ano) DO UPDATE SET status = EXCLUDED.status, data_fechamento_utc = EXCLUDED.data_fechamento_utc;

-- Projects (Projetos)
INSERT INTO calendario.projetos_eventos (id, nome, descricao, status, organizacao_responsavel_id, inicio_utc, fim_utc, version)
VALUES 
    ('30000000-0000-0000-0000-000000000001', 'Catequese 2026', 'Ano letivo da catequese infantil', 'EM_ANDAMENTO', '00000000-0000-0000-0000-0000000000ee', '2026-02-01T00:00:00Z', '2026-12-15T23:59:59Z', 0),
    ('30000000-0000-0000-0000-000000000002', 'Festividades de Maio', 'Mês de Nossa Senhora', 'EM_ANDAMENTO', '00000000-0000-0000-0000-0000000000dd', '2026-05-01T00:00:00Z', '2026-05-31T23:59:59Z', 0),
    ('30000000-0000-0000-0000-000000000003', 'Reforma da Matriz', 'Reforma e pintura da Igreja Principal', 'EM_ANDAMENTO', '00000000-0000-0000-0000-0000000000dd', '2026-01-01T00:00:00Z', '2026-06-20T23:59:59Z', 0),
    ('30000000-0000-0000-0000-000000000004', 'Acampamento Juvenil 2026', 'Retiro de férias da juventude', 'ABERTO', '00000000-0000-0000-0000-0000000000bb', '2026-10-10T00:00:00Z', '2026-10-12T23:59:59Z', 0),
    ('30000000-0000-0000-0000-000000000005', 'Campanha da Fraternidade 2025', 'Projeto pastoral concluído', 'CONCLUIDO', '00000000-0000-0000-0000-0000000000cc', '2025-02-15T00:00:00Z', '2025-04-20T23:59:59Z', 0),
    ('30000000-0000-0000-0000-000000000006', 'Show de Prêmios Beneficente (Cancelado)', 'Evento cancelado por deliberação do conselho', 'CANCELADO', '00000000-0000-0000-0000-000000000099', '2026-03-01T00:00:00Z', '2026-03-02T23:59:59Z', 0);

-- Events (Eventos)
INSERT INTO calendario.eventos (id, titulo, descricao, organizacao_responsavel_id, local_id, categoria, status, inicio_utc, fim_utc, projeto_id, version, tipo_horario, formato)
VALUES 
    ('40000000-0000-0000-0000-000000000001', 'Missa de Abertura da Catequese', 'Missa com pais e alunos', '00000000-0000-0000-0000-0000000000ee', '00000000-0000-0000-0000-000000000001', 'LITURGICO', 'CONFIRMADO', '2026-09-07T18:00:00Z', '2026-09-07T19:30:00Z', '30000000-0000-0000-0000-000000000001', 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000003', 'Encontro de Formação - Catequistas', 'Formação litúrgica', '00000000-0000-0000-0000-0000000000ee', '00000000-0000-0000-0000-000000000002', 'FORMATIVO', 'CONFIRMADO', '2026-06-10T19:30:00Z', '2026-06-10T21:00:00Z', '30000000-0000-0000-0000-000000000001', 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000004', 'Missa de Corpus Christi', 'Celebração solene e procissão', '00000000-0000-0000-0000-0000000000dd', '00000000-0000-0000-0000-000000000001', 'LITURGICO', 'CONFIRMADO', '2026-06-04T08:00:00Z', '2026-06-04T10:00:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000005', 'Inauguração da Pintura', 'Evento de entrega das obras', '00000000-0000-0000-0000-0000000000dd', '00000000-0000-0000-0000-000000000001', 'SOCIAL', 'CONFIRMADO', '2026-06-18T19:00:00Z', '2026-06-18T21:00:00Z', '30000000-0000-0000-0000-000000000003', 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000006', 'Missa da Padroeira', 'Missa festiva de Nossa Senhora de Fátima', '00000000-0000-0000-0000-0000000000dd', '00000000-0000-0000-0000-000000000001', 'LITURGICO', 'CONFIRMADO', '2026-06-13T18:00:00Z', '2026-06-13T19:30:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000007', 'Encontro de Casais', 'Formação com famílias', '00000000-0000-0000-0000-0000000000ff', '00000000-0000-0000-0000-000000000002', 'FORMATIVO', 'CONFIRMADO', '2026-06-14T08:00:00Z', '2026-06-14T12:00:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000008', 'Reunião Ordinária do CPP', 'Planejamento pastoral', '00000000-0000-0000-0000-0000000000cc', '00000000-0000-0000-0000-000000000002', 'ADMINISTRATIVO', 'CONFIRMADO', '2026-06-10T20:00:00Z', '2026-06-10T21:30:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000009', 'Live de Pentecostes', 'Transmissão ao vivo direto do estúdio paroquial', '00000000-0000-0000-0000-0000000000aa', '00000000-0000-0000-0000-000000000001', 'SOCIAL', 'CONFIRMADO', '2026-06-05T19:00:00Z', '2026-06-05T20:30:00Z', NULL, 0, 'PERSONALIZADO', 'ONLINE'),
    ('40000000-0000-0000-0000-000000000010', 'Grupo de Jovens Sentinelas', 'Momento de partilha e oração', '00000000-0000-0000-0000-0000000000bb', '00000000-0000-0000-0000-000000000003', 'FORMATIVO', 'CONFIRMADO', '2026-06-06T17:00:00Z', '2026-06-06T18:30:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000011', 'Missa dos Catequistas', 'Celebração com benção dos catequistas', '00000000-0000-0000-0000-0000000000ee', '00000000-0000-0000-0000-000000000001', 'LITURGICO', 'CONFIRMADO', '2026-06-07T10:00:00Z', '2026-06-07T11:30:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000012', 'Missa Dominical de Julho', 'Missa com a comunidade paroquial', '00000000-0000-0000-0000-0000000000dd', '00000000-0000-0000-0000-000000000001', 'LITURGICO', 'CONFIRMADO', '2026-07-26T18:00:00Z', '2026-07-26T19:30:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000013', 'Reunião de Planejamento Pastoral', 'Avaliando o semestre', '00000000-0000-0000-0000-0000000000cc', '00000000-0000-0000-0000-000000000002', 'ADMINISTRATIVO', 'CONFIRMADO', '2026-07-28T19:30:00Z', '2026-07-28T21:00:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000014', 'Missa de São Pedro e São Paulo', 'Celebração solene', '00000000-0000-0000-0000-0000000000dd', '00000000-0000-0000-0000-000000000001', 'LITURGICO', 'CONFIRMADO', '2026-07-30T19:00:00Z', '2026-07-30T20:30:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000015', 'Encontro de Jovens de Férias', 'Momento de oração e lazer', '00000000-0000-0000-0000-0000000000bb', '00000000-0000-0000-0000-000000000003', 'SOCIAL', 'CONFIRMADO', '2026-07-31T17:00:00Z', '2026-07-31T19:00:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000016', 'Missa da Família - Agosto', 'Abertura da semana da família', '00000000-0000-0000-0000-0000000000dd', '00000000-0000-0000-0000-000000000001', 'LITURGICO', 'CONFIRMADO', '2026-08-02T10:00:00Z', '2026-08-02T11:30:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    -- Eventos em locais comunitários (fora da Matriz) — usados para testar alocação/empréstimo de ativos patrimoniais
    ('40000000-0000-0000-0000-000000000201', 'Festa Junina Comunitária - São José', 'Arraiá da comunidade com quermesse', '00000000-0000-0000-0000-0000000002c0', '00000000-0000-0000-0000-000000000005', 'SOCIAL', 'CONFIRMADO', '2026-07-10T18:00:00Z', '2026-07-15T22:00:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000202', 'Reunião do Conselho - Santo Agostinho', 'Planejamento pastoral comunitário', '00000000-0000-0000-0000-0000000003c0', '00000000-0000-0000-0000-000000000006', 'ADMINISTRATIVO', 'CONFIRMADO', '2026-08-12T19:30:00Z', '2026-08-12T21:00:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000203', 'Retiro Paroquial de Agosto', 'Retiro espiritual aberto a todas as comunidades', '00000000-0000-0000-0000-0000000000dd', '00000000-0000-0000-0000-000000000001', 'FORMATIVO', 'CONFIRMADO', '2026-08-20T08:00:00Z', '2026-08-20T18:00:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000204', 'Encontro Comunitário de Agosto - São José', 'Encontro mensal da comunidade', '00000000-0000-0000-0000-0000000002c0', '00000000-0000-0000-0000-000000000005', 'SOCIAL', 'CONFIRMADO', '2026-08-25T18:00:00Z', '2026-08-26T22:00:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    -- Eventos com novos cenários de teste: Falha de Execução e Conflito Deliberativo
    ('40000000-0000-0000-0000-000000000301', 'Encontro Diocesano de Lideranças', 'Tentativa de reserva automática falhou por colisão impeditiva.', '00000000-0000-0000-0000-0000000000cc', '00000000-0000-0000-0000-000000000002', 'FORMATIVO', 'FALHA_EXECUCAO', '2026-10-18T08:00:00Z', '2026-10-18T17:00:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000302', 'Vigília Jovem com Show Musical', 'Vigília paroquial com momentos de louvor e adoração.', '00000000-0000-0000-0000-0000000000bb', '00000000-0000-0000-0000-000000000002', 'SOCIAL', 'CONFIRMADO', '2026-10-12T19:00:00Z', '2026-10-12T22:30:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000303', 'Missa Solene da Padroeira do Brasil', 'Celebração com procissão e coroação.', '00000000-0000-0000-0000-0000000000dd', '00000000-0000-0000-0000-000000000002', 'LITURGICO', 'CONFIRMADO', '2026-10-12T18:00:00Z', '2026-10-12T21:00:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    -- Novos Cenários: Dia Inteiro e Períodos (Madrugada, Manhã, Tarde, Noite)
    ('40000000-0000-0000-0000-000000000401', 'Festa da Padroeira - Dia Festivo Paroquial', 'Celebração de Dia Inteiro com quermesse e programação contínua.', '00000000-0000-0000-0000-0000000000dd', '00000000-0000-0000-0000-000000000002', 'LITURGICO', 'CONFIRMADO', '2026-10-15T03:00:00Z', '2026-10-16T02:59:59Z', NULL, 0, 'DIA_INTEIRO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000402', 'Vigília Eucarística da Madrugada', 'Adoração ao Santíssimo na madrugada.', '00000000-0000-0000-0000-0000000000dd', '00000000-0000-0000-0000-000000000001', 'LITURGICO', 'CONFIRMADO', '2026-10-16T03:00:00Z', '2026-10-16T08:59:59Z', NULL, 0, 'MADRUGADA', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000403', 'Círculo Bíblico Matutino', 'Estudo bíblico na Sala de Reunião 2 durante o período matutino.', '00000000-0000-0000-0000-0000000000cc', '00000000-0000-0000-0000-000000000003', 'PASTORAL', 'CONFIRMADO', '2026-10-17T09:00:00Z', '2026-10-17T14:59:59Z', NULL, 0, 'MANHA', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000404', 'Encontro Pastoral da Criança', 'Atividades pastorais na Sala de Reunião 2 à tarde sem choque com o turno matutino.', '00000000-0000-0000-0000-0000000000ff', '00000000-0000-0000-0000-000000000003', 'PASTORAL', 'CONFIRMADO', '2026-10-17T15:00:00Z', '2026-10-17T20:59:59Z', NULL, 0, 'TARDE', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000405', 'Terço dos Homens e Partilha Noturna', 'Oração e partilha no período noturno.', '00000000-0000-0000-0000-0000000000dd', '00000000-0000-0000-0000-000000000001', 'PASTORAL', 'CONFIRMADO', '2026-10-17T21:00:00Z', '2026-10-18T02:59:59Z', NULL, 0, 'NOITE', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000406', 'Almoço Beneficente dos Jovens', 'Almoço que colide com o evento de Dia Inteiro no Salão Paroquial.', '00000000-0000-0000-0000-0000000000bb', '00000000-0000-0000-0000-000000000002', 'SOCIAL', 'CONFIRMADO', '2026-10-15T15:00:00Z', '2026-10-15T18:00:00Z', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    -- Eventos de Teste com Novos Formatos (Online e Híbrido)
    ('40000000-0000-0000-0000-000000000701', 'Webinar Teológico Paroquial', 'Seminário 100% online por videoconferência com palestrante transmitindo da sala com notebook.', '00000000-0000-0000-0000-0000000000cc', '00000000-0000-0000-0000-000000000003', 'FORMATIVO', 'CONFIRMADO', '2026-11-25T19:30:00Z', '2026-11-25T21:30:00Z', NULL, 0, 'PERSONALIZADO', 'ONLINE'),
    ('40000000-0000-0000-0000-000000000702', 'Assembleia Paroquial Híbrida 2026', 'Assembleia com participantes presenciais no Salão Paroquial e transmissão simultânea online.', '00000000-0000-0000-0000-0000000000cc', '00000000-0000-0000-0000-000000000002', 'ADMINISTRATIVO', 'CONFIRMADO', '2026-11-28T09:00:00Z', '2026-11-28T12:00:00Z', NULL, 0, 'PERSONALIZADO', 'HIBRIDO');

-- Atualiza evento com conflito deliberativo pendente
UPDATE calendario.eventos 
SET conflict_state = 'PENDENTE',
    conflict_reason = 'Conflito detectado no Salão Paroquial e Projetor com a Missa Solene da Padroeira do Brasil'
WHERE id = '40000000-0000-0000-0000-000000000302';

UPDATE calendario.eventos 
SET conflict_state = 'PENDENTE',
    conflict_reason = 'Conflito detectado no Salão Paroquial com o evento de Dia Inteiro Festa da Padroeira'
WHERE id = '40000000-0000-0000-0000-000000000406';

-- Event with Extra Status
INSERT INTO calendario.eventos (id, titulo, descricao, organizacao_responsavel_id, local_id, categoria, status, inicio_utc, fim_utc, adicionado_extra_justificativa, version, tipo_horario, formato)
VALUES 
    ('40000000-0000-0000-0000-000000000002', 'Reunião Extraordinária Pascom', 'Urgência na cobertura do evento x', '00000000-0000-0000-0000-0000000000aa', '00000000-0000-0000-0000-000000000003', 'ADMINISTRATIVO', 'ADICIONADO_EXTRA', '2026-09-10T20:00:00Z', '2026-09-10T21:00:00Z', 'Necessidade de planejar live de última hora', 0, 'PERSONALIZADO', 'PRESENCIAL');

-- Recurring Events instances (Insert base event instance first with NULL recorrencia_id to satisfy FK)
INSERT INTO calendario.eventos (id, titulo, descricao, organizacao_responsavel_id, local_id, categoria, status, inicio_utc, fim_utc, projeto_id, recorrencia_id, version, tipo_horario, formato)
VALUES 
    ('40000000-0000-0000-0000-000000000101', 'Catequese Infantil - Turma A', 'Encontro semanal', '00000000-0000-0000-0000-0000000000ee', '00000000-0000-0000-0000-000000000003', 'FORMATIVO', 'CONFIRMADO', '2026-09-12T09:00:00Z', '2026-09-12T10:30:00Z', '30000000-0000-0000-0000-000000000001', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000501', 'Formação Teológica de Sábado - Manhã', 'Formação matutina em série semanal', '00000000-0000-0000-0000-0000000000dd', '00000000-0000-0000-0000-000000000003', 'FORMATIVO', 'CONFIRMADO', '2026-10-10T09:00:00Z', '2026-10-10T14:59:59Z', NULL, NULL, 0, 'MANHA', 'PRESENCIAL');

-- Recurring Event stub (now can reference '40000000-0000-0000-0000-000000000101' as evento_base_id)
INSERT INTO calendario.eventos_recorrencia (id, evento_base_id, frequencia, intervalo, regra_json, data_fim_utc, version)
VALUES 
    ('50000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000101', 'SEMANAL', 1, '{"frequencia": "SEMANAL", "intervalo": 1, "diasDaSemana": ["SATURDAY"], "dataLimite": "2026-11-28"}', '2026-11-28T23:59:59Z', 0),
    ('50000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000501', 'SEMANAL', 1, '{"frequencia": "SEMANAL", "intervalo": 1, "diasDaSemana": ["SATURDAY"], "dataLimite": "2026-11-28"}', '2026-11-28T23:59:59Z', 0);

-- Update base event instance to link to its recurrence
UPDATE calendario.eventos 
SET recorrencia_id = '50000000-0000-0000-0000-000000000001'
WHERE id = '40000000-0000-0000-0000-000000000101';

UPDATE calendario.eventos 
SET recorrencia_id = '50000000-0000-0000-0000-000000000002'
WHERE id = '40000000-0000-0000-0000-000000000501';

-- Chave idempotente já processada para exercitar a proteção contra duplicidade de comandos.
INSERT INTO calendario.evento_idempotency (idempotency_key, request_hash, evento_id, response_status)
VALUES (
    'seed-criacao-evento-catequese-2026',
    'f5b93fd637b3b2e9b8fdc4f5d48f445f1d55e7cbe69bbfdcb2afe9f1390c42a7',
    '40000000-0000-0000-0000-000000000101',
    201
)
ON CONFLICT (idempotency_key) DO NOTHING;

-- Insert remaining recurring instances referencing recorrencia_id
INSERT INTO calendario.eventos (id, titulo, descricao, organizacao_responsavel_id, local_id, categoria, status, inicio_utc, fim_utc, projeto_id, recorrencia_id, version, tipo_horario, formato)
VALUES 
    ('40000000-0000-0000-0000-000000000102', 'Catequese Infantil - Turma A', 'Encontro semanal', '00000000-0000-0000-0000-0000000000ee', '00000000-0000-0000-0000-000000000003', 'FORMATIVO', 'CONFIRMADO', '2026-09-19T09:00:00Z', '2026-09-19T10:30:00Z', '30000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000502', 'Formação Teológica de Sábado - Manhã', 'Formação matutina em série semanal', '00000000-0000-0000-0000-0000000000dd', '00000000-0000-0000-0000-000000000003', 'FORMATIVO', 'CONFIRMADO', '2026-10-17T09:00:00Z', '2026-10-17T14:59:59Z', NULL, '50000000-0000-0000-0000-000000000002', 0, 'MANHA', 'PRESENCIAL'),
    -- Eventos com Múltiplas Localidades Simultâneas (Cenários ricos de teste)
    ('40000000-0000-0000-0000-000000000601', 'Retiro Paroquial de Jovens e Lideranças', 'Retiro intensivo utilizando Salão Paroquial, Sala de Catequese e Igreja Matriz.', '00000000-0000-0000-0000-0000000000bb', '00000000-0000-0000-0000-000000000002', 'FORMATIVO', 'CONFIRMADO', '2026-11-14T08:00:00Z', '2026-11-15T18:00:00Z', '30000000-0000-0000-0000-000000000004', NULL, 0, 'PERSONALIZADO', 'PRESENCIAL'),
    ('40000000-0000-0000-0000-000000000602', 'Assembleia Pastoral e Almoço Comunitário', 'Assembleia deliberativa e confraternização utilizando Salão Paroquial e Cozinha.', '00000000-0000-0000-0000-0000000000cc', '00000000-0000-0000-0000-000000000002', 'ADMINISTRATIVO', 'CONFIRMADO', '2026-11-21T09:00:00Z', '2026-11-21T15:00:00Z', NULL, NULL, 0, 'PERSONALIZADO', 'PRESENCIAL');

-- Vínculo de Localidades aos Eventos (calendario.eventos_locais)
-- 1. População base de compatibilidade de todos os eventos
INSERT INTO calendario.eventos_locais (evento_id, local_id, criado_em_utc, atualizado_em_utc, criado_por, atualizado_por)
SELECT id, local_id, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'
FROM calendario.eventos
WHERE local_id IS NOT NULL
ON CONFLICT (evento_id, local_id) DO NOTHING;

-- 2. Localidades adicionais simultâneas para eventos com múltiplos locais
INSERT INTO calendario.eventos_locais (evento_id, local_id, criado_em_utc, atualizado_em_utc, criado_por, atualizado_por)
VALUES
    -- Retiro Paroquial: Salão Paroquial (já herdado acima), Igreja Matriz e Sala de Catequese 1
    ('40000000-0000-0000-0000-000000000601', '00000000-0000-0000-0000-000000000001', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'),
    ('40000000-0000-0000-0000-000000000601', '00000000-0000-0000-0000-000000000003', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'),
    -- Assembleia Pastoral: Salão Paroquial (já herdado) e Cozinha Paroquial
    ('40000000-0000-0000-0000-000000000602', '00000000-0000-0000-0000-000000000004', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed')
ON CONFLICT (evento_id, local_id) DO NOTHING;

-- Approvals
INSERT INTO calendario.aprovacoes (
    id, evento_id, tipo_solicitacao, aprovador_papel, status, criado_em_utc, 
    decidido_em_utc, solicitante_id, aprovador_id, decision_observacao, 
    action_payload_json, mensagem_erro_execucao, aprovacao_pai_id, conflitos_json,
    data_ocorrencia_utc, justificativa, version
) VALUES 
    (
        '60000000-0000-0000-0000-000000000001', NULL, 'CRIACAO_EVENTO', 'PAROCO', 'PENDENTE', '2026-05-25T12:00:00Z', 
        NULL, 'maria.catequese', NULL, NULL, 
        '{"idempotencyKey": "idemp-0000-000000000001", "titulo": "Retiro Geral de Catequistas 2026", "inicio": "2026-09-15T08:00:00Z", "fim": "2026-09-15T18:00:00Z", "localId": "00000000-0000-0000-0000-000000000002", "descricao": "Encontro anual de planejamento e espiritualidade.", "organizacaoResponsavelId": "00000000-0000-0000-0000-0000000000ee", "categoria": "FORMATIVO", "status": "CONFIRMADO"}', NULL,
        NULL, NULL, NULL, NULL, 0
    ),
    (
        '60000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000001', 'EDICAO_EVENTO', 'PAROCO', 'PENDENTE', '2026-05-25T13:00:00Z', 
        NULL, 'joao.liturgia', NULL, NULL, 
        '{"titulo": "Missa de Abertura da Catequese (Novo Horário)", "inicio": "2026-09-07T17:00:00Z", "fim": "2026-09-07T18:30:00Z", "localId": "00000000-0000-0000-0000-000000000001", "organizacaoResponsavelId": "00000000-0000-0000-0000-0000000000ee", "categoria": "LITURGICO"}', NULL,
        NULL, NULL, NULL, NULL, 0
    ),
    (
        '60000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000101', 'CANCELAMENTO', 'PAROCO', 'PENDENTE', '2026-05-25T14:00:00Z', 
        NULL, 'maria.catequese', NULL, NULL, 
        '{"motivo": "Falta de energia no Salão Paroquial"}', NULL,
        NULL, NULL, NULL, NULL, 0
    ),
    (
        '60000000-0000-0000-0000-000000000004', '40000000-0000-0000-0000-000000000001', 'CRIACAO_EVENTO', 'PAROCO', 'APROVADA', '2026-01-15T08:00:00Z', 
        '2026-01-16T09:00:00Z', 'padre.pedro', '10000000-0000-0000-0000-000000000001', 'Missa importante, autorizada.', 
        '{"idempotencyKey": "idemp-0000-000000000004", "titulo": "Missa de Abertura da Catequese", "inicio": "2026-09-07T18:00:00Z", "fim": "2026-09-07T19:30:00Z", "localId": "00000000-0000-0000-0000-000000000001", "organizacaoResponsavelId": "00000000-0000-0000-0000-0000000000ee", "categoria": "LITURGICO", "status": "CONFIRMADO"}', NULL,
        NULL, NULL, NULL, 'Abertura oficial do ano catequético paroquial.', 0
    ),
    (
        '60000000-0000-0000-0000-000000000005', NULL, 'EDICAO_EVENTO', 'PAROCO', 'REPROVADA', '2026-02-09T10:00:00Z', 
        '2026-02-10T11:00:00Z', 'joao.liturgia', '10000000-0000-0000-0000-000000000001', 'Horário conflita com casamento agendado.', 
        '{"titulo": "Missa de Abertura (Horário Conflitante)", "inicio": "2026-09-07T19:00:00Z", "fim": "2026-09-07T20:30:00Z", "localId": "00000000-0000-0000-0000-000000000001", "organizacaoResponsavelId": "00000000-0000-0000-0000-0000000000ee", "categoria": "LITURGICO"}', NULL,
        NULL, NULL, NULL, NULL, 0
    ),
    (
        '60000000-0000-0000-0000-000000000006', NULL, 'CRIACAO_EVENTO', 'PAROCO', 'FALHA_EXECUCAO', '2026-02-07T10:00:00Z', 
        '2026-02-07T10:05:00Z', 'joao.liturgia', '10000000-0000-0000-0000-000000000001', 'Tentativa de aprovação automática falhou.', 
        '{"idempotencyKey": "idemp-0000-000000000006", "titulo": "Missa Festiva Pascom", "inicio": "2026-09-07T18:00:00Z", "fim": "2026-09-07T19:30:00Z", "localId": "00000000-0000-0000-0000-000000000001", "organizacaoResponsavelId": "00000000-0000-0000-0000-0000000000ee", "categoria": "LITURGICO", "status": "CONFIRMADO"}', 'Conflito de horário detectado no local Igreja Principal.',
        NULL, NULL, NULL, NULL, 0
    ),
    -- Novos Cenários:
    -- 1. Conflito Deliberativo Analítico (Local e Ativo Patrimonial)
    (
        '60000000-0000-0000-0000-000000000010', '40000000-0000-0000-0000-000000000302', 'CRIACAO_EVENTO', 'PAROCO', 'PENDENTE', '2026-09-10T11:00:00Z', 
        NULL, 'pedro.liturgia', NULL, NULL, 
        '{"titulo": "Vigília Jovem com Show Musical", "inicio": "2026-10-12T19:00:00Z", "fim": "2026-10-12T22:30:00Z", "localId": "00000000-0000-0000-0000-000000000002", "ativoIds": ["80000000-0000-0000-0000-000000000001"]}', 
        NULL, NULL, 
        '[{"tipo": "LOCAL", "itemNome": "Salão Paroquial", "eventoConflitanteTitulo": "Missa Solene da Padroeira do Brasil", "solicitanteNome": "Padre Pedro", "inicioOcupadoUtc": "2026-10-12T18:00:00Z", "fimOcupadoUtc": "2026-10-12T21:00:00Z", "detalhe": "Sobreposição de 2 horas no Salão Paroquial"}, {"tipo": "ATIVO", "itemNome": "Projetor Epson PowerLite", "eventoConflitanteTitulo": "Missa Solene da Padroeira do Brasil", "solicitanteNome": "Padre Pedro", "inicioOcupadoUtc": "2026-10-12T18:00:00Z", "fimOcupadoUtc": "2026-10-12T21:00:00Z", "detalhe": "Ativo patrimonial já reservado para transmissão da celebração"}]', 
        '2026-10-12T19:00:00Z', 
        'Solicitação de uso do Salão Paroquial e Projetor para a Vigília Anual da Juventude.', 0
    ),
    -- Cenário Multi-Local: Solicitação com múltiplos locais (Salão Paroquial + Sala de Catequese 1 + Igreja Matriz)
    (
        '60000000-0000-0000-0000-000000000008', '40000000-0000-0000-0000-000000000601', 'EDICAO_EVENTO', 'PAROCO', 'PENDENTE', '2026-09-11T14:00:00Z', 
        NULL, 'maria.catequese', NULL, NULL, 
        '{"titulo": "Retiro Paroquial de Jovens e Lideranças (Ajuste de Locais)", "inicio": "2026-11-14T08:00:00Z", "fim": "2026-11-15T18:00:00Z", "localId": "00000000-0000-0000-0000-000000000002", "localIds": ["00000000-0000-0000-0000-000000000002", "00000000-0000-0000-0000-000000000003", "00000000-0000-0000-0000-000000000001"], "organizacaoResponsavelId": "00000000-0000-0000-0000-0000000000bb", "categoria": "FORMATIVO"}', NULL,
        NULL, NULL, NULL, 'Solicitação para inclusão formal de múltiplos espaços paroquiais simultâneos.', 0
    ),
    -- 2. Recorrência Mestre-Detalhe (Série Formativa de 4 semanas)
    (
        '60000000-0000-0000-0000-000000000020', NULL, 'CRIACAO_EVENTO', 'PAROCO', 'PENDENTE', '2026-09-01T10:00:00Z', 
        NULL, 'maria.catequese', NULL, NULL, 
        '{"titulo": "Ciclo Bíblico Paroquial 2026", "categoria": "FORMATIVO", "localId": "00000000-0000-0000-0000-000000000003", "organizacaoResponsavelId": "00000000-0000-0000-0000-0000000000ee"}', 
        NULL, NULL, NULL, NULL, 
        'Ciclo Bíblico Paroquial: formação contínua de 4 semanas aprovada em planejamento pastoral.', 0
    ),
    (
        '60000000-0000-0000-0000-000000000021', NULL, 'CRIACAO_EVENTO', 'PAROCO', 'APROVADA', '2026-09-01T10:00:00Z', 
        '2026-09-02T14:00:00Z', 'maria.catequese', '10000000-0000-0000-0000-000000000001', 'Ocorrência pontual autorizada.', 
        '{"titulo": "Ciclo Bíblico - Semana 1", "inicio": "2026-10-06T19:30:00Z", "fim": "2026-10-06T21:00:00Z", "localId": "00000000-0000-0000-0000-000000000003", "organizacaoResponsavelId": "00000000-0000-0000-0000-0000000000ee", "categoria": "FORMATIVO", "status": "CONFIRMADO"}', 
        NULL, '60000000-0000-0000-0000-000000000020', NULL, '2026-10-06T19:30:00Z', 
        'Ciclo Bíblico Paroquial - Encontro 1', 0
    ),
    (
        '60000000-0000-0000-0000-000000000022', NULL, 'CRIACAO_EVENTO', 'PAROCO', 'PENDENTE', '2026-09-01T10:00:00Z', 
        NULL, 'maria.catequese', NULL, NULL, 
        '{"titulo": "Ciclo Bíblico - Semana 2", "inicio": "2026-10-13T19:30:00Z", "fim": "2026-10-13T21:00:00Z", "localId": "00000000-0000-0000-0000-000000000003", "organizacaoResponsavelId": "00000000-0000-0000-0000-0000000000ee", "categoria": "FORMATIVO", "status": "CONFIRMADO"}', 
        NULL, '60000000-0000-0000-0000-000000000020', 
        '[{"tipo": "LOCAL", "itemNome": "Sala de Catequese 01", "eventoConflitanteTitulo": "Encontro de Pais da Juventude", "solicitanteNome": "Pedro Junior", "inicioOcupadoUtc": "2026-10-13T19:00:00Z", "fimOcupadoUtc": "2026-10-13T21:00:00Z", "detalhe": "Sala reservada pela Pastoral da Juventude no mesmo horário"}]', 
        '2026-10-13T19:30:00Z', 
        'Ciclo Bíblico Paroquial - Encontro 2', 0
    ),
    (
        '60000000-0000-0000-0000-000000000023', NULL, 'CRIACAO_EVENTO', 'PAROCO', 'PENDENTE', '2026-09-01T10:00:00Z', 
        NULL, 'maria.catequese', NULL, NULL, 
        '{"titulo": "Ciclo Bíblico - Semana 3", "inicio": "2026-10-20T19:30:00Z", "fim": "2026-10-20T21:00:00Z", "localId": "00000000-0000-0000-0000-000000000003", "organizacaoResponsavelId": "00000000-0000-0000-0000-0000000000ee", "categoria": "FORMATIVO", "status": "CONFIRMADO"}', 
        NULL, '60000000-0000-0000-0000-000000000020', NULL, '2026-10-20T19:30:00Z', 
        'Ciclo Bíblico Paroquial - Encontro 3', 0
    ),
    (
        '60000000-0000-0000-0000-000000000024', NULL, 'CRIACAO_EVENTO', 'PAROCO', 'REPROVADA', '2026-09-01T10:00:00Z', 
        '2026-09-03T16:00:00Z', 'maria.catequese', '10000000-0000-0000-0000-000000000005', 'Data coincide com a Assembleia Geral do Povo de Deus.', 
        '{"titulo": "Ciclo Bíblico - Semana 4", "inicio": "2026-10-27T19:30:00Z", "fim": "2026-10-27T21:00:00Z", "localId": "00000000-0000-0000-0000-000000000003", "organizacaoResponsavelId": "00000000-0000-0000-0000-0000000000ee", "categoria": "FORMATIVO", "status": "CONFIRMADO"}', 
        NULL, '60000000-0000-0000-0000-000000000020', NULL, '2026-10-27T19:30:00Z', 
        'Ciclo Bíblico Paroquial - Encontro 4', 0
    ),
    -- 3. Ações do Secretário com Justificativa Mandatória e Deliberação do Conselho
    (
        '60000000-0000-0000-0000-000000000030', NULL, 'CRIACAO_EVENTO', 'PAROCO', 'PENDENTE', '2026-09-12T14:00:00Z', 
        NULL, 'secretaria.paroquial', NULL, NULL, 
        '{"titulo": "Casamento Comunitário - Ensaio Geral", "inicio": "2026-11-05T19:00:00Z", "fim": "2026-11-05T20:30:00Z", "localId": "00000000-0000-0000-0000-000000000001", "organizacaoResponsavelId": "00000000-0000-0000-0000-0000000000dd", "categoria": "LITURGICO"}', 
        NULL, NULL, NULL, '2026-11-05T19:00:00Z', 
        'Atendimento presencial no balcão da secretaria: agendamento solicitado pelos noivos para celebração comunitária externa.', 0
    ),
    (
        '60000000-0000-0000-0000-000000000031', '40000000-0000-0000-0000-000000000005', 'CANCELAMENTO', 'PAROCO', 'APROVADA', '2026-09-14T09:00:00Z', 
        '2026-09-14T11:00:00Z', 'secretaria.paroquial', '10000000-0000-0000-0000-000000000005', 'Cancelamento homologado em alçada global pela Mesa Diretora do CPP.', 
        '{"motivo": "Cancelamento emergencial a pedido do pregador visitante por motivos de saúde."}', 
        NULL, NULL, NULL, '2026-06-18T19:00:00Z', 
        'Cancelamento emergencial solicitado presencialmente na secretaria com atestado médico anexado.', 0
    ),
    -- 4. Cenários de Formatos: Evento Online puro e Evento Online com Ativo em deliberação
    (
        '60000000-0000-0000-0000-000000000040', NULL, 'CRIACAO_EVENTO', 'PAROCO', 'PENDENTE', '2026-09-15T08:30:00Z', 
        NULL, 'maria.catequese', NULL, NULL, 
        '{"titulo": "Formação Bíblica Remota (100% Online)", "inicio": "2026-11-20T20:00:00Z", "fim": "2026-11-20T21:30:00Z", "formato": "ONLINE", "organizacaoResponsavelId": "00000000-0000-0000-0000-0000000000ee", "categoria": "FORMATIVO"}', 
        NULL, NULL, NULL, '2026-11-20T20:00:00Z', 
        'Formação 100% remota via videoconferência para catequistas que residem em áreas rurais.', 0
    ),
    (
        '60000000-0000-0000-0000-000000000041', NULL, 'CRIACAO_EVENTO', 'PAROCO', 'PENDENTE', '2026-09-15T09:00:00Z', 
        NULL, 'joao.liturgia', NULL, NULL, 
        '{"titulo": "Terço Paroquial Transmitido", "inicio": "2026-11-21T18:00:00Z", "fim": "2026-11-21T19:00:00Z", "formato": "ONLINE", "ativoIds": ["80000000-0000-0000-0000-000000000001"], "organizacaoResponsavelId": "00000000-0000-0000-0000-0000000000ee", "categoria": "LITURGICO"}', 
        NULL, NULL, NULL, '2026-11-21T18:00:00Z', 
        'Transmissão online pelas redes sociais da paróquia com utilização do Notebook paroquial.', 0
    );

-- Observations
INSERT INTO calendario.observacoes_evento (id, evento_id, usuario_id, tipo, conteudo, criado_em_utc, version)
VALUES 
    ('96000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', 'NOTA', 'Lembrar de avisar os coroinhas sobre a missa.', '2026-02-01T14:00:00Z', 1)
ON CONFLICT (id) DO NOTHING;

-- Revisão auditável da nota, preservando o conteúdo anterior para histórico colaborativo.
INSERT INTO calendario.observacoes_nota_revisoes (
    id, observacao_id, conteudo_anterior, conteudo_novo, revisado_por_usuario_id, revisado_em_utc, version
) VALUES (
    '97000000-0000-0000-0000-000000000001',
    '96000000-0000-0000-0000-000000000001',
    'Lembrar de avisar os coroinhas sobre a missa.',
    'Lembrar de avisar os coroinhas e os leitores sobre a missa.',
    '10000000-0000-0000-0000-000000000002',
    '2026-02-02T14:00:00Z',
    0
)
ON CONFLICT (id) DO NOTHING;

-- Project Approvals (Solicitações de Aprovação de Projetos)
INSERT INTO calendario.projeto_solicitacoes_aprovacao (
    id, projeto_id, tipo_solicitacao, status, solicitante_id, 
    solicitante_papel, solicitante_tipo_organizacao, action_payload_json, 
    cancelar_eventos_vinculados, criado_em_utc, decidido_em_utc, aprovador_id, 
    decision_observacao, version
) VALUES 
    (
        '70000000-0000-0000-0000-000000000001', NULL, 'CRIACAO', 'PENDENTE', 'maria.catequese', 
        'coordenador', 'PASTORAL', '{"nome": "Novo Projeto Catequese 2027", "descricao": "Planejamento para o ano de 2027", "organizacaoResponsavelId": "00000000-0000-0000-0000-0000000000ee", "inicio": "2027-02-01T00:00:00Z", "fim": "2027-12-15T23:59:59Z"}', 
        FALSE, '2026-06-01T12:00:00Z', NULL, NULL, 
        NULL, 0
    ),
    (
        '70000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', 'CANCELAMENTO', 'PENDENTE', 'pedro.liturgia', 
        'coordenador', 'PASTORAL', NULL, 
        TRUE, '2026-06-01T13:00:00Z', NULL, NULL, 
        NULL, 0
    ),
    (
        '70000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000001', 'CRIACAO', 'APROVADA', 'maria.catequese', 
        'coordenador', 'PASTORAL', '{"nome": "Catequese 2026", "descricao": "Ano letivo da catequese infantil", "organizacaoResponsavelId": "00000000-0000-0000-0000-0000000000ee", "inicio": "2026-02-01T00:00:00Z", "fim": "2026-12-15T23:59:59Z"}', 
        FALSE, '2026-01-10T10:00:00Z', '2026-01-11T09:00:00Z', 'padre.pedro', 
        'Aprovado para início em ano aberto', 0
    ),
    (
        '70000000-0000-0000-0000-000000000004', NULL, 'CRIACAO', 'REPROVADA', 'pedro.liturgia', 
        'coordenador', 'PASTORAL', '{"nome": "Festival de Bandas Católicas", "descricao": "Evento sem verba prevista", "organizacaoResponsavelId": "00000000-0000-0000-0000-0000000000bb", "inicio": "2026-11-01T00:00:00Z", "fim": "2026-11-02T23:59:59Z"}', 
        FALSE, '2026-03-01T10:00:00Z', '2026-03-03T14:00:00Z', 'padre.pedro', 
        'Orçamento incompatível com o caixa pastoral deste exercício.', 0
    );

-- Audit Trail
INSERT INTO calendario.auditoria_operacoes (id, organizacao_id, evento_id, recurso_tipo, recurso_id, acao, resultado, ator, ator_usuario_id, correlation_id, detalhes_auditaveis_json, ocorrido_em_utc)
VALUES 
    (gen_random_uuid(), '00000000-0000-0000-0000-0000000000ee', '40000000-0000-0000-0000-000000000001', 'EVENTO', '40000000-0000-0000-0000-000000000001', 'CRIACAO', 'SUCCESS', 'maria.catequese', '10000000-0000-0000-0000-000000000002', '60000000-0000-0000-0000-000000000004', '{"titulo": "Missa de Abertura da Catequese"}', '2026-01-15T08:00:00Z'),
    (gen_random_uuid(), '00000000-0000-0000-0000-0000000000ee', '40000000-0000-0000-0000-000000000001', 'EVENTO', '40000000-0000-0000-0000-000000000001', 'APROVACAO', 'SUCCESS', 'padre.pedro', '10000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000004', '{"status": "CONFIRMADO"}', '2026-01-16T09:00:00Z');

-- ============================================================================
-- 2. PATRIMÔNIO — Ativos Patrimoniais e Alocações (massa de teste)
-- ============================================================================
-- Cobre os cenários: alocação direta (mesma organização), empréstimo entre
-- organizações (pendente de aprovação), manutenção, atraso de devolução (com
-- impacto em reserva futura) e ativo baixado. Organizações donas: Matriz (100),
-- Comunidade São José Allamano (200) e Comunidade Santo Agostinho (300) — as
-- únicas elegíveis a possuir ativos.

INSERT INTO calendario.ativos_patrimoniais (
    id, nome, codigo_tombamento, descricao, categoria, status, is_reservavel, organizacao_id,
    data_aquisicao, valor_aquisicao, cadastrado_por_id, criado_em_utc, atualizado_em_utc, deleted_at, version
) VALUES
    ('80000000-0000-0000-0000-000000000001', 'Projetor Multimídia Epson', 'PAT-2026-0001', 'Full HD, 3500 lumens', 'ELETRONICO', 'DISPONIVEL', TRUE, '00000000-0000-0000-0000-000000000100', '2024-03-10', 3500.00, NULL, '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z', NULL, 0),
    ('80000000-0000-0000-0000-000000000002', 'Caixa de Som Amplificada', 'PAT-2026-0002', NULL, 'ELETRONICO', 'DISPONIVEL', TRUE, '00000000-0000-0000-0000-000000000200', '2024-06-15', 1800.00, NULL, '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z', NULL, 0),
    ('80000000-0000-0000-0000-000000000003', 'Kit 100 Cadeiras Plásticas', 'PAT-2026-0003', NULL, 'MOBILIARIO', 'DISPONIVEL', TRUE, '00000000-0000-0000-0000-000000000300', '2023-11-20', 4200.00, NULL, '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z', NULL, 0),
    ('80000000-0000-0000-0000-000000000004', 'Notebook Dell Administrativo', 'PAT-2026-0004', 'Uso restrito à secretaria', 'ELETRONICO', 'DISPONIVEL', FALSE, '00000000-0000-0000-0000-000000000100', '2025-02-01', 3200.00, NULL, '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z', NULL, 0),
    ('80000000-0000-0000-0000-000000000005', 'Kit Som Portátil Comunitário', 'PAT-2026-0005', NULL, 'ELETRONICO', 'DISPONIVEL', TRUE, '00000000-0000-0000-0000-000000000300', '2024-09-05', 1500.00, NULL, '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z', NULL, 0),
    ('80000000-0000-0000-0000-000000000006', 'Retroprojetor Antigo', 'PAT-2026-0006', 'Lâmpada e lente em reparo', 'ELETRONICO', 'EM_MANUTENCAO', FALSE, '00000000-0000-0000-0000-000000000100', '2018-04-12', 200.00, NULL, '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z', NULL, 0),
    ('80000000-0000-0000-0000-000000000007', 'Som Amplificado Comunitário', 'PAT-2026-0007', NULL, 'ELETRONICO', 'DISPONIVEL', TRUE, '00000000-0000-0000-0000-000000000200', '2024-02-20', 1600.00, NULL, '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z', NULL, 0),
    ('80000000-0000-0000-0000-000000000008', 'Armário Antigo (Fora de Uso)', 'PAT-2026-0008', 'Desincorporado do patrimônio', 'MOBILIARIO', 'DISPONIVEL', FALSE, '00000000-0000-0000-0000-000000000100', '2015-01-01', 0.00, NULL, '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z', '2026-01-05T00:00:00Z', 0),
    ('80000000-0000-0000-0000-000000000009', 'Tenda Sanfonada 3x3m', 'PAT-2026-0009', 'Tenda para eventos externos e quermesses', 'INFRAESTRUTURA', 'RESERVADO', TRUE, '00000000-0000-0000-0000-000000000100', '2025-05-10', 1200.00, '10000000-0000-0000-0000-000000000001', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z', NULL, 0),
    ('80000000-0000-0000-0000-000000000010', 'Microfone Sem Fio Duplo', 'PAT-2026-0010', 'Receptor UHF com 2 microfones bastão', 'ELETRONICO', 'RESERVADO', TRUE, '00000000-0000-0000-0000-000000000100', '2025-08-20', 850.00, '10000000-0000-0000-0000-000000000001', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z', NULL, 0)
ON CONFLICT (id) DO NOTHING;

-- Mantém o contador de tombamento de 2026 à frente dos 10 números usados acima,
-- para que o próximo ativo criado pela aplicação gere PAT-2026-0011 sem colidir.
INSERT INTO calendario.patrimonio_numeracao_anual (ano, ultimo_numero, version)
VALUES (2026, 10, 0)
ON CONFLICT (ano) DO NOTHING;

-- Manutenção em andamento do retroprojetor antigo (Matriz) — mantém o ativo 0006 em EM_MANUTENCAO.
INSERT INTO calendario.ativo_manutencoes (
    id, ativo_id, descricao_reparo, data_inicio, data_fim_prevista, data_fim_real,
    registrado_por_id, criado_em_utc, atualizado_em_utc, version
) VALUES 
    (
        '82000000-0000-0000-0000-000000000001', '80000000-0000-0000-0000-000000000006',
        'Reparo da lâmpada e da lente do retroprojetor.', '2026-07-28T08:00:00Z', '2026-08-10T18:00:00Z', NULL,
        '10000000-0000-0000-0000-000000000001', '2026-07-28T08:00:00Z', '2026-07-28T08:00:00Z', 0
    ),
    (
        '82000000-0000-0000-0000-000000000002', '80000000-0000-0000-0000-000000000002',
        'Troca de potenciômetro e conector XLR.', '2026-05-01T08:00:00Z', '2026-05-05T18:00:00Z', '2026-05-04T16:00:00Z',
        '10000000-0000-0000-0000-000000000001', '2026-05-01T08:00:00Z', '2026-05-04T16:00:00Z', 0
    )
ON CONFLICT (id) DO NOTHING;

-- Seed 10 Anos Litúrgicos (2026 - 2035)
INSERT INTO calendario.anos_liturgicos (ano, ciclo_letra, data_inicio_advento, data_fim_comum, atualizado_em_utc)
VALUES
(2026, 'A', '2025-11-30 00:00:00+00', '2026-11-28 23:59:59+00', CURRENT_TIMESTAMP),
(2027, 'B', '2026-11-29 00:00:00+00', '2027-11-27 23:59:59+00', CURRENT_TIMESTAMP),
(2028, 'C', '2027-11-28 00:00:00+00', '2028-12-02 23:59:59+00', CURRENT_TIMESTAMP),
(2029, 'A', '2028-12-03 00:00:00+00', '2029-12-01 23:59:59+00', CURRENT_TIMESTAMP),
(2030, 'B', '2029-12-02 00:00:00+00', '2030-11-30 23:59:59+00', CURRENT_TIMESTAMP),
(2031, 'C', '2030-12-01 00:00:00+00', '2031-11-29 23:59:59+00', CURRENT_TIMESTAMP),
(2032, 'A', '2031-11-30 00:00:00+00', '2032-11-27 23:59:59+00', CURRENT_TIMESTAMP),
(2033, 'B', '2032-11-28 00:00:00+00', '2033-11-26 23:59:59+00', CURRENT_TIMESTAMP),
(2034, 'C', '2033-11-27 00:00:00+00', '2034-12-02 23:59:59+00', CURRENT_TIMESTAMP),
(2035, 'A', '2034-12-03 00:00:00+00', '2035-12-01 23:59:59+00', CURRENT_TIMESTAMP)
ON CONFLICT (ano) DO NOTHING;

-- Associar os ciclos existentes ao Ano Litúrgico 2026
UPDATE calendario.tb_ciclo_liturgico
SET ano_liturgico_ref = 2026
WHERE ano_liturgico_ref IS NULL;

-- Seed de Ciclos Litúrgicos completos para os 10 anos (2026-2035)
INSERT INTO calendario.tb_ciclo_liturgico (id, nome, tipo_ciclo, cor_liturgica, mes_inicio, dia_inicio, mes_fim, dia_fim, fator_demanda, descricao, ano_liturgico_ref)
VALUES
-- 2027
('71000000-0000-0000-0000-000000002027', 'Advento 2027', 'ADVENTO', 'ROXO', 11, 29, 12, 24, 1.8, 'Tempo de preparação e expectativa do nascimento de Cristo', 2027),
('72000000-0000-0000-0000-000000002027', 'Tempo do Natal 2027', 'NATAL', 'BRANCO', 12, 25, 1, 10, 2.0, 'Celebração do Nascimento do Senhor e Epifania', 2027),
('73000000-0000-0000-0000-000000002027', 'Quaresma 2027', 'QUARESMA', 'ROXO', 2, 10, 3, 27, 2.2, 'Tempo de penitência, conversão e Oração', 2027),
('74000000-0000-0000-0000-000000002027', 'Tempo Pascal 2027', 'PASCOA', 'BRANCO', 3, 28, 5, 16, 2.5, 'Cinquenta dias de alegria da Ressurreição até Pentecostes', 2027),
('75000000-0000-0000-0000-000000002027', 'Tempo Comum 2027', 'TEMPO_COMUM', 'VERDE', 1, 11, 11, 27, 1.0, 'Caminhada ordinária da Igreja', 2027),
('76000000-0000-0000-0000-000000002027', 'Festa Padroeira 2027', 'FESTA_PADROEIRA', 'BRANCO', 5, 4, 5, 13, 3.0, 'Novena e Festa da Padroeira Nossa Senhora de Fátima', 2027),

-- 2028
('71000000-0000-0000-0000-000000002028', 'Advento 2028', 'ADVENTO', 'ROXO', 11, 28, 12, 24, 1.8, 'Tempo de expectativa messiânica', 2028),
('72000000-0000-0000-0000-000000002028', 'Tempo do Natal 2028', 'NATAL', 'BRANCO', 12, 25, 1, 8, 2.0, 'Ciclo do Natal', 2028),
('73000000-0000-0000-0000-000000002028', 'Quaresma 2028', 'QUARESMA', 'ROXO', 3, 1, 4, 15, 2.2, 'Caminhada quaresmal', 2028),
('74000000-0000-0000-0000-000000002028', 'Tempo Pascal 2028', 'PASCOA', 'BRANCO', 4, 16, 6, 4, 2.5, 'Tempo da Ressurreição', 2028),
('75000000-0000-0000-0000-000000002028', 'Tempo Comum 2028', 'TEMPO_COMUM', 'VERDE', 1, 9, 11, 27, 1.0, 'Tempo Comum', 2028),
('76000000-0000-0000-0000-000000002028', 'Festa Padroeira 2028', 'FESTA_PADROEIRA', 'BRANCO', 5, 4, 5, 13, 3.0, 'Festividades da Padroeira', 2028),

-- 2029
('71000000-0000-0000-0000-000000002029', 'Advento 2029', 'ADVENTO', 'ROXO', 12, 3, 12, 24, 1.8, 'Advento 2029', 2029),
('72000000-0000-0000-0000-000000002029', 'Tempo do Natal 2029', 'NATAL', 'BRANCO', 12, 25, 1, 13, 2.0, 'Natal 2029', 2029),
('73000000-0000-0000-0000-000000002029', 'Quaresma 2029', 'QUARESMA', 'ROXO', 2, 14, 3, 31, 2.2, 'Quaresma 2029', 2029),
('74000000-0000-0000-0000-000000002029', 'Tempo Pascal 2029', 'PASCOA', 'BRANCO', 4, 1, 5, 20, 2.5, 'Páscoa 2029', 2029),
('75000000-0000-0000-0000-000000002029', 'Tempo Comum 2029', 'TEMPO_COMUM', 'VERDE', 1, 14, 12, 1, 1.0, 'Tempo Comum 2029', 2029),

-- 2030
('71000000-0000-0000-0000-000000002030', 'Advento 2030', 'ADVENTO', 'ROXO', 12, 2, 12, 24, 1.8, 'Advento 2030', 2030),
('72000000-0000-0000-0000-000000002030', 'Tempo do Natal 2030', 'NATAL', 'BRANCO', 12, 25, 1, 12, 2.0, 'Natal 2030', 2030),
('73000000-0000-0000-0000-000000002030', 'Quaresma 2030', 'QUARESMA', 'ROXO', 3, 6, 4, 20, 2.2, 'Quaresma 2030', 2030),
('74000000-0000-0000-0000-000000002030', 'Tempo Pascal 2030', 'PASCOA', 'BRANCO', 4, 21, 6, 9, 2.5, 'Páscoa 2030', 2030),
('75000000-0000-0000-0000-000000002030', 'Tempo Comum 2030', 'TEMPO_COMUM', 'VERDE', 1, 13, 11, 30, 1.0, 'Tempo Comum 2030', 2030),

-- 2031
('71000000-0000-0000-0000-000000002031', 'Advento 2031', 'ADVENTO', 'ROXO', 12, 1, 12, 24, 1.8, 'Advento 2031', 2031),
('72000000-0000-0000-0000-000000002031', 'Tempo do Natal 2031', 'NATAL', 'BRANCO', 12, 25, 1, 11, 2.0, 'Natal 2031', 2031),
('73000000-0000-0000-0000-000000002031', 'Quaresma 2031', 'QUARESMA', 'ROXO', 2, 26, 4, 12, 2.2, 'Quaresma 2031', 2031),
('74000000-0000-0000-0000-000000002031', 'Tempo Pascal 2031', 'PASCOA', 'BRANCO', 4, 13, 6, 1, 2.5, 'Páscoa 2031', 2031),
('75000000-0000-0000-0000-000000002031', 'Tempo Comum 2031', 'TEMPO_COMUM', 'VERDE', 1, 12, 11, 29, 1.0, 'Tempo Comum 2031', 2031),

-- 2032
('71000000-0000-0000-0000-000000002032', 'Advento 2032', 'ADVENTO', 'ROXO', 11, 30, 12, 24, 1.8, 'Advento 2032', 2032),
('72000000-0000-0000-0000-000000002032', 'Tempo do Natal 2032', 'NATAL', 'BRANCO', 12, 25, 1, 10, 2.0, 'Natal 2032', 2032),
('73000000-0000-0000-0000-000000002032', 'Quaresma 2032', 'QUARESMA', 'ROXO', 2, 11, 3, 27, 2.2, 'Quaresma 2032', 2032),
('74000000-0000-0000-0000-000000002032', 'Tempo Pascal 2032', 'PASCOA', 'BRANCO', 3, 28, 5, 16, 2.5, 'Páscoa 2032', 2032),
('75000000-0000-0000-0000-000000002032', 'Tempo Comum 2032', 'TEMPO_COMUM', 'VERDE', 1, 11, 11, 27, 1.0, 'Tempo Comum 2032', 2032),

-- 2033
('71000000-0000-0000-0000-000000002033', 'Advento 2033', 'ADVENTO', 'ROXO', 11, 28, 12, 24, 1.8, 'Advento 2033', 2033),
('72000000-0000-0000-0000-000000002033', 'Tempo do Natal 2033', 'NATAL', 'BRANCO', 12, 25, 1, 9, 2.0, 'Natal 2033', 2033),
('73000000-0000-0000-0000-000000002033', 'Quaresma 2033', 'QUARESMA', 'ROXO', 3, 2, 4, 16, 2.2, 'Quaresma 2033', 2033),
('74000000-0000-0000-0000-000000002033', 'Tempo Pascal 2033', 'PASCOA', 'BRANCO', 4, 17, 6, 5, 2.5, 'Páscoa 2033', 2033),
('75000000-0000-0000-0000-000000002033', 'Tempo Comum 2033', 'TEMPO_COMUM', 'VERDE', 1, 10, 11, 26, 1.0, 'Tempo Comum 2033', 2033),

-- 2034
('71000000-0000-0000-0000-000000002034', 'Advento 2034', 'ADVENTO', 'ROXO', 11, 27, 12, 24, 1.8, 'Advento 2034', 2034),
('72000000-0000-0000-0000-000000002034', 'Tempo do Natal 2034', 'NATAL', 'BRANCO', 12, 25, 1, 8, 2.0, 'Natal 2034', 2034),
('73000000-0000-0000-0000-000000002034', 'Quaresma 2034', 'QUARESMA', 'ROXO', 2, 22, 4, 8, 2.2, 'Quaresma 2034', 2034),
('74000000-0000-0000-0000-000000002034', 'Tempo Pascal 2034', 'PASCOA', 'BRANCO', 4, 9, 5, 28, 2.5, 'Páscoa 2034', 2034),
('75000000-0000-0000-0000-000000002034', 'Tempo Comum 2034', 'TEMPO_COMUM', 'VERDE', 1, 9, 12, 2, 1.0, 'Tempo Comum 2034', 2034),

-- 2035
('71000000-0000-0000-0000-000000002035', 'Advento 2035', 'ADVENTO', 'ROXO', 12, 3, 12, 24, 1.8, 'Advento 2035', 2035),
('72000000-0000-0000-0000-000000002035', 'Tempo do Natal 2035', 'NATAL', 'BRANCO', 12, 25, 1, 13, 2.0, 'Natal 2035', 2035),
('73000000-0000-0000-0000-000000002035', 'Quaresma 2035', 'QUARESMA', 'ROXO', 2, 7, 3, 24, 2.2, 'Quaresma 2035', 2035),
('74000000-0000-0000-0000-000000002035', 'Tempo Pascal 2035', 'PASCOA', 'BRANCO', 3, 25, 5, 13, 2.5, 'Páscoa 2035', 2035),
('75000000-0000-0000-0000-000000002035', 'Tempo Comum 2035', 'TEMPO_COMUM', 'VERDE', 1, 14, 12, 1, 1.0, 'Tempo Comum 2035', 2035)
ON CONFLICT (id) DO NOTHING;



-- Solenidades Litúrgicas
INSERT INTO calendario.tb_solenidade_liturgica (id, chave, nome, tipo_solenidade, mes_fixo, dia_fixo, offset_dias_pascoa, cor_liturgica, fator_demanda, nivel_prioridade, descricao, ativo, regra_transferencia)
VALUES
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d01', 'MAE_DE_DEUS', 'Santa Maria, Mãe de Deus', 'FIXA', 1, 1, NULL, 'BRANCO', 3.0, 2, 'Solenidade de Santa Maria, Mãe de Deus', TRUE, 'NENHUMA'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d02', 'SAO_JOSE', 'São José, Esposo de Maria', 'FIXA', 3, 19, NULL, 'BRANCO', 3.0, 2, 'Solenidade de São José, Patrono da Igreja', TRUE, 'NENHUMA'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d03', 'ANUNCIACAO', 'Anunciação do Senhor', 'FIXA', 3, 25, NULL, 'BRANCO', 3.0, 2, 'Solenidade da Anunciação do Senhor', TRUE, 'NENHUMA'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d04', 'NATIVIDADE_JOAO_BATISTA', 'Natividade de S. João Batista', 'FIXA', 6, 24, NULL, 'BRANCO', 3.0, 2, 'Solenidade da Natividade de São João Batista', TRUE, 'NENHUMA'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d05', 'SAO_PEDRO_SAO_PAULO', 'São Pedro e São Paulo', 'FIXA', 6, 29, NULL, 'VERMELHO', 3.0, 2, 'Solenidade dos Apóstolos São Pedro e São Paulo', TRUE, 'DOMINGO_SEGUINTE_CNBB'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d06', 'ASSUNCAO_NOSSA_SENHORA', 'Assunção de Nossa Senhora', 'FIXA', 8, 15, NULL, 'BRANCO', 3.0, 2, 'Solenidade da Assunção de Nossa Senhora', TRUE, 'DOMINGO_SEGUINTE_CNBB'),
('81000000-0000-0000-0000-000000000002', 'NOSSA_SENHORA_APARECIDA', 'Nossa Senhora da Conceição Aparecida', 'FIXA', 10, 12, NULL, 'BRANCO', 3.0, 1, 'Solenidade da Padroeira do Brasil no Calendário Próprio da CNBB', TRUE, 'NENHUMA'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d07', 'TODOS_OS_SANTOS', 'Todos os Santos', 'FIXA', 11, 1, NULL, 'BRANCO', 3.0, 2, 'Solenidade de Todos os Santos', TRUE, 'DOMINGO_SEGUINTE_CNBB'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d08', 'IMACULADA_CONCEICAO', 'Imaculada Conceição', 'FIXA', 12, 8, NULL, 'BRANCO', 3.0, 2, 'Solenidade da Imaculada Conceição de Nossa Senhora', TRUE, 'NENHUMA'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d09', 'NATAL_DO_SENHOR', 'Natal do Senhor', 'FIXA', 12, 25, NULL, 'BRANCO', 3.0, 2, 'Solenidade do Nascimento de Nosso Senhor Jesus Cristo', TRUE, 'NENHUMA'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d10', 'QUARTA_CINZAS', 'Quarta-feira de Cinzas', 'MOVEL', NULL, NULL, -46, 'ROXO', 2.2, 2, 'Início da Quaresma', TRUE, 'NENHUMA'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d11', 'QUARTA_SANTA', 'Quarta-feira Santa', 'MOVEL', NULL, NULL, -4, 'ROXO', 2.0, 2, 'Quarta-feira da Semana Santa', TRUE, 'NENHUMA'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d12', 'QUINTA_SANTA', 'Quinta-feira Santa (Tríduo)', 'MOVEL', NULL, NULL, -3, 'BRANCO', 2.5, 1, 'Missa da Ceia do Senhor - Tríduo Pascal', TRUE, 'NENHUMA'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d13', 'SEXTA_SANTA', 'Sexta-feira da Paixão', 'MOVEL', NULL, NULL, -2, 'VERMELHO', 2.5, 1, 'Celebração da Paixão do Senhor - Tríduo Pascal', TRUE, 'NENHUMA'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d14', 'SABADO_SANTO', 'Sábado Santo / Vigília Pascal', 'MOVEL', NULL, NULL, -1, 'BRANCO', 2.5, 1, 'Vigília Pascal no Sábado Santo - Tríduo Pascal', TRUE, 'NENHUMA'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d15', 'PASCOA', 'Domingo da Ressurreição (Páscoa)', 'MOVEL', NULL, NULL, 0, 'BRANCO', 3.0, 1, 'Domingo da Ressurreição do Senhor', TRUE, 'NENHUMA'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d16', 'ASCENSAO', 'Ascensão do Senhor', 'MOVEL', NULL, NULL, 42, 'BRANCO', 2.0, 2, 'Solenidade da Ascensão do Senhor', TRUE, 'NENHUMA'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d17', 'PENTECOSTES', 'Pentecostes', 'MOVEL', NULL, NULL, 49, 'VERMELHO', 2.5, 2, 'Solenidade de Pentecostes', TRUE, 'NENHUMA'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d18', 'TRINDADE', 'Santíssima Trindade', 'MOVEL', NULL, NULL, 56, 'BRANCO', 2.0, 2, 'Solenidade da Santíssima Trindade', TRUE, 'NENHUMA'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d19', 'CORPUS_CHRISTI', 'Corpus Christi', 'MOVEL', NULL, NULL, 60, 'BRANCO', 2.5, 2, 'Solenidade do Santíssimo Corpo e Sangue de Cristo', TRUE, 'NENHUMA'),
('b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d20', 'SAGRADO_CORACAO', 'Sagrado Coração de Jesus', 'MOVEL', NULL, NULL, 68, 'BRANCO', 2.0, 2, 'Solenidade do Sagrado Coração de Jesus', TRUE, 'NENHUMA')
ON CONFLICT DO NOTHING;

-- Atas de reunião de todos os tipos, em todas as situações (rascunho, pendente, vetada, homologada, registrada e retificadora)
INSERT INTO calendario.ata_reuniao (
    id, tipo, organizacao_convocante_id, organizacao_associada_id, titulo, data_reuniao, carater, modalidade,
    status, conteudo, numero, ano, membros_convocados, redator_id, homologador_id, motivo_veto, decidido_em_utc,
    ata_retificada_id, justificativa_retificacao, criado_em_utc
) VALUES
    ('91000000-0000-0000-0000-000000000001', 'REUNIAO_CPC', '00000000-0000-0000-0000-0000000002c0', NULL, 'Aprovação das Obras de Reforma do Salão Comunitário', '2026-05-10', 'ORDINARIA', 'PRESENCIAL', 'HOMOLOGADA', '{"titulo": "Aprovação das Obras de Reforma do Salão Comunitário", "dataReuniao": "2026-05-10", "local": "Salão Comunidade São José Allamano", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1c000000-0000-0000-0000-000000000001", "clerigo": true, "funcao": "Presidente", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000015", "funcao": "Secretário(a)", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000016", "funcao": null, "situacao": "PRESENTE"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Reforma do salão", "relato": "Apresentado o orçamento para reparo do telhado e pintura externa.", "deliberacoes": [{"ordem": 1, "texto": "Aprovar o orçamento para reparo do telhado e pintura externa do salão.", "resultado": "PARECER_FAVORAVEL", "votacao": {"favor": 2, "contra": 0, "abstencoes": 0}, "conflitos": []}]}]}', 1, 2026, '3', 'gabriel.conselhocpc', 'padre.pedro', NULL, '2026-05-10T15:00:00Z', NULL, NULL, '2026-05-10T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000002', 'REUNIAO_CPC', '00000000-0000-0000-0000-0000000003c0', NULL, 'Aquisição de Novo Sistema de Som', '2026-06-01', 'ORDINARIA', 'PRESENCIAL', 'PENDENTE_HOMOLOGACAO', '{"titulo": "Aquisição de Novo Sistema de Som", "dataReuniao": "2026-06-01", "local": "Salão Comunidade Santo Agostinho", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1c000000-0000-0000-0000-000000000001", "clerigo": true, "funcao": "Presidente", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000014", "funcao": "Secretário(a)", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000025", "funcao": null, "situacao": "PRESENTE"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Som para as celebrações", "relato": "Proposta de compra de microfones sem fio e mesa de som.", "deliberacoes": [{"ordem": 1, "texto": "Recomendar a compra de microfones sem fio e mesa de som.", "resultado": "PARECER_FAVORAVEL", "votacao": {"favor": 2, "contra": 0, "abstencoes": 0}, "conflitos": []}]}]}', NULL, NULL, 3, 'lucia.conselhocpc', NULL, NULL, NULL, NULL, NULL, '2026-06-01T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000003', 'REUNIAO_CPC', '00000000-0000-0000-0000-0000000002c0', NULL, 'Alteração dos Horários das Missas de Domingo', '2026-04-15', 'ORDINARIA', 'PRESENCIAL', 'VETADA', '{"titulo": "Alteração dos Horários das Missas de Domingo", "dataReuniao": "2026-04-15", "local": "Salão Comunidade São José Allamano", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1c000000-0000-0000-0000-000000000001", "clerigo": true, "funcao": "Presidente", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000015", "funcao": "Secretário(a)", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000016", "funcao": null, "situacao": "PRESENTE"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Horário da missa matutina", "relato": "Proposta de mudar a missa das 08h00 para 07h30.", "deliberacoes": [{"ordem": 1, "texto": "Mudar o horário da missa matutina das 08h00 para 07h30.", "resultado": "PARECER_FAVORAVEL", "votacao": {"favor": 2, "contra": 0, "abstencoes": 0}, "conflitos": []}]}]}', NULL, NULL, 3, 'gabriel.conselhocpc', 'padre.pedro', 'Horário inviabiliza atendimento de confissões prévias pelo pároco.', '2026-04-15T15:00:00Z', NULL, NULL, '2026-04-15T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000004', 'REUNIAO_CPP', '00000000-0000-0000-0000-0000000000cc', NULL, 'Reunião ordinária de fevereiro', '2026-02-10', 'ORDINARIA', 'PRESENCIAL', 'HOMOLOGADA', '{"titulo": "Reunião ordinária de fevereiro", "dataReuniao": "2026-02-10", "local": "Salão Paroquial", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1c000000-0000-0000-0000-000000000001", "clerigo": true, "funcao": "Presidente", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000005", "funcao": "Secretário(a)", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000007", "funcao": null, "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000008", "funcao": null, "situacao": "PRESENTE"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Prioridades pastorais do ano", "relato": "Cada pastoral apresentou suas metas para 2026.", "deliberacoes": [{"ordem": 1, "texto": "Adotar a evangelização das famílias como prioridade pastoral do ano.", "resultado": "PARECER_FAVORAVEL", "votacao": {"favor": 3, "contra": 0, "abstencoes": 0}, "conflitos": []}]}, {"ordem": 2, "titulo": "Calendário das festas", "relato": "Discutidas as datas da festa do padroeiro e do arraial.", "deliberacoes": [{"ordem": 1, "texto": "Fixar a festa do padroeiro para o primeiro fim de semana de outubro.", "resultado": "PARECER_FAVORAVEL", "votacao": {"favor": 2, "contra": 0, "abstencoes": 1}, "conflitos": []}]}]}', 2, 2026, '4', 'maria.conselho', 'padre.pedro', NULL, '2026-02-10T15:00:00Z', NULL, NULL, '2026-02-10T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000005', 'REUNIAO_CPP', '00000000-0000-0000-0000-0000000000cc', NULL, 'Reunião ordinária de março', '2026-03-10', 'ORDINARIA', 'PRESENCIAL', 'HOMOLOGADA', '{"titulo": "Reunião ordinária de março", "dataReuniao": "2026-03-10", "local": "Salão Paroquial", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1c000000-0000-0000-0000-000000000001", "clerigo": true, "funcao": "Presidente", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000005", "funcao": "Secretário(a)", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000007", "funcao": null, "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000008", "funcao": null, "situacao": "PRESENTE"}], "total": null}, "ataAnterior": {"ataId": "91000000-0000-0000-0000-000000000004", "aprovacao": "APROVADA", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Reforma da cobertura da Matriz", "relato": "Apresentados três orçamentos; um deles de empresa de familiar de conselheiro.", "deliberacoes": [{"ordem": 1, "texto": "Contratar a empresa de menor preço, com acompanhamento do Conselho de Assuntos Econômicos.", "resultado": "PARECER_FAVORAVEL", "votacao": {"favor": 2, "contra": 0, "abstencoes": 0}, "conflitos": [{"declaranteFielId": "1f000000-0000-0000-0000-000000000007", "descricao": "Parente em primeiro grau do proprietário de uma das empresas orçadas."}]}]}]}', 3, 2026, '4', 'maria.conselho', 'padre.pedro', NULL, '2026-03-10T15:00:00Z', NULL, NULL, '2026-03-10T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000006', 'REUNIAO_CPP', '00000000-0000-0000-0000-0000000000cc', NULL, 'Reunião ordinária de outubro', '2026-10-06', 'ORDINARIA', 'PRESENCIAL', 'PENDENTE_HOMOLOGACAO', '{"titulo": "Reunião ordinária de outubro", "dataReuniao": "2026-10-06", "local": "Salão Paroquial", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1c000000-0000-0000-0000-000000000001", "clerigo": true, "funcao": "Presidente", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000005", "funcao": "Secretário(a)", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000007", "funcao": null, "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000008", "funcao": null, "situacao": "AUSENTE_JUSTIFICADA"}], "total": null}, "ataAnterior": {"ataId": "91000000-0000-0000-0000-000000000005", "aprovacao": "APROVADA_COM_RESSALVAS", "ressalvas": "Corrigir o nome do fornecedor citado no item 1."}, "itens": [{"ordem": 1, "titulo": "Preparação do Advento", "relato": "Distribuição das tarefas entre as pastorais.", "deliberacoes": [{"ordem": 1, "texto": "Aprovar o cronograma de preparação do Advento apresentado pela Pastoral da Liturgia.", "resultado": "PARECER_FAVORAVEL", "votacao": {"favor": 2, "contra": 0, "abstencoes": 0}, "conflitos": []}]}]}', NULL, NULL, 4, 'maria.conselho', NULL, NULL, NULL, NULL, NULL, '2026-10-06T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000007', 'REUNIAO_CPP', '00000000-0000-0000-0000-0000000000cc', NULL, 'Reunião extraordinária sobre a festa do padroeiro', '2026-09-08', 'EXTRAORDINARIA', 'PRESENCIAL', 'VETADA', '{"titulo": "Reunião extraordinária sobre a festa do padroeiro", "dataReuniao": "2026-09-08", "local": "Salão Paroquial", "carater": "EXTRAORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1c000000-0000-0000-0000-000000000001", "clerigo": true, "funcao": "Presidente", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000005", "funcao": "Secretário(a)", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000007", "funcao": null, "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000008", "funcao": null, "situacao": "PRESENTE"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Orçamento da festa", "relato": "Discutido o custo das barracas e da estrutura.", "deliberacoes": [{"ordem": 1, "texto": "Aprovar o orçamento da festa do padroeiro.", "resultado": "PARECER_FAVORAVEL", "votacao": {"favor": 2, "contra": 1, "abstencoes": 0}, "conflitos": []}]}]}', NULL, NULL, 4, 'maria.conselho', 'padre.pedro', 'A ata não registra o orçamento apresentado nem o resultado da votação do segundo item.', '2026-09-08T15:00:00Z', NULL, NULL, '2026-09-08T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000008', 'REUNIAO_CPP', '00000000-0000-0000-0000-0000000000cc', NULL, 'Reunião ordinária de novembro (em redação)', '2026-10-20', 'ORDINARIA', 'PRESENCIAL', 'RASCUNHO', '{"titulo": "Reunião ordinária de novembro (em redação)", "dataReuniao": "2026-10-20", "local": "Salão Paroquial", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1c000000-0000-0000-0000-000000000001", "clerigo": true, "funcao": "Presidente", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000005", "funcao": "Secretário(a)", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000007", "funcao": null, "situacao": "PRESENTE"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Balanço do ano pastoral", "relato": "Rascunho: falta registrar o relato das pastorais.", "deliberacoes": []}]}', NULL, NULL, NULL, 'maria.conselho', NULL, NULL, NULL, NULL, NULL, '2026-10-20T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000009', 'REUNIAO_CPP', '00000000-0000-0000-0000-0000000000cc', NULL, 'Reunião ordinária de fevereiro (retificação)', '2026-02-10', 'ORDINARIA', 'PRESENCIAL', 'RASCUNHO', '{"titulo": "Reunião ordinária de fevereiro (retificação)", "dataReuniao": "2026-02-10", "local": "Salão Paroquial", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1c000000-0000-0000-0000-000000000001", "clerigo": true, "funcao": "Presidente", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000005", "funcao": "Secretário(a)", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000007", "funcao": null, "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000008", "funcao": null, "situacao": "PRESENTE"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Prioridades pastorais do ano", "relato": "Cada pastoral apresentou suas metas para 2026, na Comunidade São José Allamano.", "deliberacoes": [{"ordem": 1, "texto": "Adotar a evangelização das famílias como prioridade pastoral do ano.", "resultado": "PARECER_FAVORAVEL", "votacao": {"favor": 3, "contra": 0, "abstencoes": 0}, "conflitos": []}]}]}', NULL, NULL, NULL, 'maria.conselho', NULL, NULL, NULL, '91000000-0000-0000-0000-000000000004', 'Correção da grafia do nome da comunidade citada no primeiro item.', '2026-02-10T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000010', 'REUNIAO_PASTORAL', '00000000-0000-0000-0000-0000000000cc', NULL, 'Conselho e coordenadores: plano de formação', '2026-05-12', 'ORDINARIA', 'PRESENCIAL', 'PENDENTE_HOMOLOGACAO', '{"titulo": "Conselho e coordenadores: plano de formação", "dataReuniao": "2026-05-12", "local": "Salão Paroquial", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1c000000-0000-0000-0000-000000000001", "clerigo": true, "funcao": "Presidente", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000005", "funcao": "Secretário(a)", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000019", "funcao": "Coordenador(a) de pastoral ou organismo", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000004", "funcao": "Coordenador(a) de pastoral ou organismo", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000002", "funcao": "Coordenador(a) de pastoral ou organismo", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000020", "funcao": null, "situacao": "AUSENTE_JUSTIFICADA"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Formação de catequistas e agentes", "relato": "Levantadas as necessidades de formação de cada pastoral.", "deliberacoes": [{"ordem": 1, "texto": "Promover o curso de formação de agentes no segundo semestre.", "resultado": "PARECER_FAVORAVEL", "votacao": {"favor": 4, "contra": 0, "abstencoes": 0}, "conflitos": []}]}]}', NULL, NULL, NULL, 'maria.conselho', NULL, NULL, NULL, NULL, NULL, '2026-05-12T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000011', 'REUNIAO_COORDENADORES', '00000000-0000-0000-0000-0000000000cc', NULL, 'Reunião de coordenadores de junho', '2026-06-16', 'ORDINARIA', 'HIBRIDA', 'REGISTRADA', '{"titulo": "Reunião de coordenadores de junho", "dataReuniao": "2026-06-16", "local": "Sala de Catequese 1", "carater": "ORDINARIA", "modalidade": "HIBRIDA", "presenca": {"nominal": [{"fielId": "1c000000-0000-0000-0000-000000000001", "clerigo": true, "funcao": "Presidente", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000019", "funcao": "Coordenador(a) de pastoral ou organismo", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000004", "funcao": "Coordenador(a) de pastoral ou organismo", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000002", "funcao": "Coordenador(a) de pastoral ou organismo", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000020", "funcao": "Coordenador(a) de pastoral ou organismo", "situacao": "PRESENTE"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Agenda do segundo semestre", "relato": "Cada pastoral informou suas atividades.", "deliberacoes": [{"ordem": 1, "texto": "Concentrar os eventos de maior público em fins de semana distintos.", "resultado": "INFORMATIVA", "votacao": null, "conflitos": []}]}]}', 4, 2026, NULL, 'maria.conselho', NULL, NULL, '2026-06-16T15:00:00Z', NULL, NULL, '2026-06-16T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000012', 'ASSEMBLEIA_PAROQUIAL', '00000000-0000-0000-0000-0000000000cc', NULL, 'Assembleia paroquial de avaliação', '2026-08-15', 'ORDINARIA', 'PRESENCIAL', 'HOMOLOGADA', '{"titulo": "Assembleia paroquial de avaliação", "dataReuniao": "2026-08-15", "local": "Igreja Principal", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [], "total": 142}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Avaliação do primeiro semestre", "relato": "Apresentado o balanço das atividades pastorais.", "deliberacoes": [{"ordem": 1, "texto": "Registrar a avaliação positiva do semestre e os desafios apontados.", "resultado": "INFORMATIVA", "votacao": null, "conflitos": []}]}, {"ordem": 2, "titulo": "Prioridades para o próximo ano", "relato": "Recolhidas as sugestões da assembleia.", "deliberacoes": [{"ordem": 1, "texto": "Encaminhar as sugestões ao planejamento pastoral.", "resultado": "PARECER_FAVORAVEL", "votacao": null, "conflitos": []}]}]}', 6, 2026, NULL, 'maria.conselho', 'padre.pedro', NULL, '2026-08-15T15:00:00Z', NULL, NULL, '2026-08-15T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000013', 'PLANEJAMENTO_PASTORAL', '00000000-0000-0000-0000-0000000000cc', NULL, 'Planejamento pastoral 2026', '2026-01-24', 'ORDINARIA', 'PRESENCIAL', 'HOMOLOGADA', '{"titulo": "Planejamento pastoral 2026", "dataReuniao": "2026-01-24", "local": "Salão Paroquial", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1c000000-0000-0000-0000-000000000001", "clerigo": true, "funcao": "Presidente", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000005", "funcao": "Secretário(a)", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000019", "funcao": "Representante de pastoral ou movimento", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000004", "funcao": "Representante de pastoral ou movimento", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000002", "funcao": "Representante de pastoral ou movimento", "situacao": "PRESENTE"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Metas e calendário", "relato": "Definidas as metas de cada pastoral e o calendário anual.", "deliberacoes": [{"ordem": 1, "texto": "Aprovar o plano pastoral paroquial para 2026.", "resultado": "PARECER_FAVORAVEL", "votacao": null, "conflitos": []}]}]}', 1, 2026, NULL, 'maria.conselho', 'padre.pedro', NULL, '2026-01-24T15:00:00Z', NULL, NULL, '2026-01-24T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000014', 'REUNIAO_ANIMADORES', '00000000-0000-0000-0000-0000000000cc', NULL, 'Animadores das comunidades', '2026-07-07', 'ORDINARIA', 'PRESENCIAL', 'REGISTRADA', '{"titulo": "Animadores das comunidades", "dataReuniao": "2026-07-07", "local": "Igreja Principal", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1c000000-0000-0000-0000-000000000001", "clerigo": true, "funcao": "Presidente", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000021", "funcao": "Coordenador(a) de pastoral ou organismo", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000022", "funcao": "Coordenador(a) de pastoral ou organismo", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000024", "funcao": null, "situacao": "PRESENTE"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Visitas missionárias", "relato": "Organização das visitas às famílias.", "deliberacoes": [{"ordem": 1, "texto": "Realizar visitas mensais às famílias de cada comunidade.", "resultado": "INFORMATIVA", "votacao": null, "conflitos": []}]}]}', 5, 2026, NULL, 'maria.conselho', NULL, NULL, '2026-07-07T15:00:00Z', NULL, NULL, '2026-07-07T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000015', 'REUNIAO_CONJUNTA_CPP_CAEP', '00000000-0000-0000-0000-0000000000cc', '00000000-0000-0000-0000-000000000099', 'Reunião conjunta: reforma da Matriz', '2026-09-22', 'ORDINARIA', 'PRESENCIAL', 'HOMOLOGADA', '{"titulo": "Reunião conjunta: reforma da Matriz", "dataReuniao": "2026-09-22", "local": "Salão Paroquial", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1c000000-0000-0000-0000-000000000001", "clerigo": true, "funcao": "Presidente", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000005", "funcao": "Secretário(a)", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000007", "funcao": null, "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000008", "funcao": null, "situacao": "AUSENTE_JUSTIFICADA"}, {"fielId": "1f000000-0000-0000-0000-000000000012", "funcao": "Membro", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000013", "funcao": "Membro", "situacao": "PRESENTE"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Financiamento da reforma", "relato": "Concordância entre os conselhos sobre a execução da obra (CNBB, Doc. 100, n. 292).", "deliberacoes": [{"ordem": 1, "texto": "Executar a reforma da cobertura com recursos do fundo de reserva.", "resultado": "PARECER_FAVORAVEL", "votacao": {"favor": 3, "contra": 0, "abstencoes": 0}, "conflitos": [{"declaranteFielId": "1f000000-0000-0000-0000-000000000013", "descricao": "Prestador de serviços da empresa contratada em outra obra."}]}]}]}', 7, 2026, '6', 'maria.conselho', 'padre.pedro', NULL, '2026-09-22T15:00:00Z', NULL, NULL, '2026-09-22T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000016', 'REUNIAO_CAEP', '00000000-0000-0000-0000-000000000099', NULL, 'Prestação de contas do primeiro trimestre', '2026-04-14', 'ORDINARIA', 'PRESENCIAL', 'HOMOLOGADA', '{"titulo": "Prestação de contas do primeiro trimestre", "dataReuniao": "2026-04-14", "local": "Salão Paroquial", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1c000000-0000-0000-0000-000000000001", "clerigo": true, "funcao": "Presidente", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000012", "funcao": "Secretário(a)", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000013", "funcao": null, "situacao": "PRESENTE"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Balancete do trimestre", "relato": "Apresentadas receitas, despesas e a posição do caixa.", "deliberacoes": [{"ordem": 1, "texto": "Aprovar o balancete do primeiro trimestre.", "resultado": "PARECER_FAVORAVEL", "votacao": {"favor": 2, "contra": 0, "abstencoes": 0}, "conflitos": []}]}, {"ordem": 2, "titulo": "Contrato de manutenção", "relato": "Renovação do contrato de manutenção elétrica.", "deliberacoes": [{"ordem": 1, "texto": "Renovar o contrato por mais doze meses.", "resultado": "PARECER_FAVORAVEL", "votacao": {"favor": 1, "contra": 0, "abstencoes": 0}, "conflitos": [{"declaranteFielId": "1f000000-0000-0000-0000-000000000013", "descricao": "Sócio da empresa de manutenção."}]}]}]}', 1, 2026, '3', 'pedro.financas', 'padre.pedro', NULL, '2026-04-14T15:00:00Z', NULL, NULL, '2026-04-14T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000017', 'REUNIAO_CAEP', '00000000-0000-0000-0000-000000000099', NULL, 'Orçamento de 2027', '2026-10-13', 'ORDINARIA', 'PRESENCIAL', 'PENDENTE_HOMOLOGACAO', '{"titulo": "Orçamento de 2027", "dataReuniao": "2026-10-13", "local": "Salão Paroquial", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1c000000-0000-0000-0000-000000000001", "clerigo": true, "funcao": null, "situacao": "AUSENTE_JUSTIFICADA"}, {"fielId": "1f000000-0000-0000-0000-000000000012", "funcao": "Secretário(a)", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000013", "funcao": null, "situacao": "AUSENTE_JUSTIFICADA"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Proposta orçamentária", "relato": "Discussão sem quórum: o conselho registra apenas o parecer do presente.", "deliberacoes": [{"ordem": 1, "texto": "Adiar a votação do orçamento para a próxima reunião.", "resultado": "ADIADA", "votacao": null, "conflitos": []}]}]}', NULL, NULL, 3, 'pedro.financas', NULL, NULL, NULL, NULL, NULL, '2026-10-13T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000018', 'ASSEMBLEIA_COMUNITARIA', '00000000-0000-0000-0000-0000000002c0', NULL, 'Assembleia da comunidade São José Allamano', '2026-07-19', 'ORDINARIA', 'PRESENCIAL', 'REGISTRADA', '{"titulo": "Assembleia da comunidade São José Allamano", "dataReuniao": "2026-07-19", "local": "Salão Comunidade São José Allamano", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [], "total": 58}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Festa da comunidade", "relato": "Apresentado o roteiro da festa.", "deliberacoes": [{"ordem": 1, "texto": "Realizar a festa no mês de novembro.", "resultado": "PARECER_FAVORAVEL", "votacao": null, "conflitos": []}]}]}', 2, 2026, NULL, 'gabriel.conselhocpc', NULL, NULL, '2026-07-19T15:00:00Z', NULL, NULL, '2026-07-19T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000019', 'REUNIAO_CPC', '00000000-0000-0000-0000-0000000003c0', NULL, 'Reunião ordinária de março', '2026-03-22', 'ORDINARIA', 'PRESENCIAL', 'HOMOLOGADA', '{"titulo": "Reunião ordinária de março", "dataReuniao": "2026-03-22", "local": "Salão Comunidade Santo Agostinho", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1c000000-0000-0000-0000-000000000001", "clerigo": true, "funcao": "Presidente", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000014", "funcao": "Secretário(a)", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000025", "funcao": null, "situacao": "PRESENTE"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Catequese na comunidade", "relato": "Pedido de nova sala para a catequese.", "deliberacoes": [{"ordem": 1, "texto": "Solicitar ao Pároco a cessão da sala anexa.", "resultado": "PARECER_FAVORAVEL", "votacao": {"favor": 2, "contra": 0, "abstencoes": 0}, "conflitos": []}]}]}', 1, 2026, '3', 'lucia.conselhocpc', 'padre.pedro', NULL, '2026-03-22T15:00:00Z', NULL, NULL, '2026-03-22T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000020', 'REUNIAO_ORGANISMO', '00000000-0000-0000-0000-0000000000ee', NULL, 'Pastoral da Catequese: planejamento do ano', '2026-05-25', 'ORDINARIA', 'PRESENCIAL', 'REGISTRADA', '{"titulo": "Pastoral da Catequese: planejamento do ano", "dataReuniao": "2026-05-25", "local": "Sala de Catequese 1", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1f000000-0000-0000-0000-000000000002", "funcao": "Coordenador(a) de pastoral ou organismo", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000009", "funcao": "Secretário(a)", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000010", "funcao": null, "situacao": "PRESENTE"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Turmas e catequistas", "relato": "Distribuição das turmas entre os catequistas.", "deliberacoes": [{"ordem": 1, "texto": "Manter as turmas de sábado pela manhã.", "resultado": "INFORMATIVA", "votacao": null, "conflitos": []}]}]}', 1, 2026, NULL, 'maria.catequese', NULL, NULL, '2026-05-25T15:00:00Z', NULL, NULL, '2026-05-25T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000021', 'REUNIAO_ORGANISMO', '00000000-0000-0000-0000-0000000000bb', NULL, 'Pastoral da Juventude: retiro', '2026-06-30', 'ORDINARIA', 'PRESENCIAL', 'REGISTRADA', '{"titulo": "Pastoral da Juventude: retiro", "dataReuniao": "2026-06-30", "local": "Salão Paroquial", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1f000000-0000-0000-0000-000000000004", "funcao": "Coordenador(a) de pastoral ou organismo", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000011", "funcao": null, "situacao": "PRESENTE"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Retiro de julho", "relato": "Definidos local, data e equipe.", "deliberacoes": [{"ordem": 1, "texto": "Realizar o retiro no segundo fim de semana de julho.", "resultado": "INFORMATIVA", "votacao": null, "conflitos": []}]}]}', 1, 2026, NULL, 'pedro.liturgia', NULL, NULL, '2026-06-30T15:00:00Z', NULL, NULL, '2026-06-30T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000022', 'REUNIAO_ORGANISMO', '00000000-0000-0000-0000-0000000002a1', NULL, 'Pastoral da Acolhida: escala de domingo', '2026-10-18', 'ORDINARIA', 'PRESENCIAL', 'RASCUNHO', '{"titulo": "Pastoral da Acolhida: escala de domingo", "dataReuniao": "2026-10-18", "local": "Salão Comunidade Santo Agostinho", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1f000000-0000-0000-0000-000000000021", "funcao": "Coordenador(a) de pastoral ou organismo", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000024", "funcao": null, "situacao": "AUSENTE"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Escala de acolhida", "relato": "Rascunho em andamento.", "deliberacoes": []}]}', NULL, NULL, NULL, 'marta.acolhida', NULL, NULL, NULL, NULL, NULL, '2026-10-18T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000023', 'COMISSAO_ESPECIAL', '00000000-0000-0000-0000-0000000000aa', NULL, 'Comissão da festa do padroeiro', '2026-08-02', 'ORDINARIA', 'PRESENCIAL', 'REGISTRADA', '{"titulo": "Comissão da festa do padroeiro", "dataReuniao": "2026-08-02", "local": "Salão Paroquial", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1f000000-0000-0000-0000-000000000019", "funcao": "Coordenador(a) de pastoral ou organismo", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000003", "funcao": null, "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000004", "funcao": null, "situacao": "PRESENTE"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Divulgação da festa", "relato": "Plano de comunicação para a festa.", "deliberacoes": [{"ordem": 1, "texto": "Produzir cartazes e vídeos de divulgação.", "resultado": "INFORMATIVA", "votacao": null, "conflitos": []}]}]}', 1, 2026, NULL, 'tiago.pascom', NULL, NULL, '2026-08-02T15:00:00Z', NULL, NULL, '2026-08-02T10:00:00Z'),
    ('91000000-0000-0000-0000-000000000024', 'COMISSAO_ESPECIAL', '00000000-0000-0000-0000-0000000000ff', NULL, 'Comissão do mutirão de batizados', '2026-10-22', 'ORDINARIA', 'PRESENCIAL', 'RASCUNHO', '{"titulo": "Comissão do mutirão de batizados", "dataReuniao": "2026-10-22", "local": "Salão Paroquial", "carater": "ORDINARIA", "modalidade": "PRESENCIAL", "presenca": {"nominal": [{"fielId": "1f000000-0000-0000-0000-000000000020", "funcao": "Coordenador(a) de pastoral ou organismo", "situacao": "PRESENTE"}, {"fielId": "1f000000-0000-0000-0000-000000000008", "funcao": null, "situacao": "PRESENTE"}], "total": null}, "ataAnterior": {"ataId": null, "aprovacao": "NAO_APLICAVEL", "ressalvas": null}, "itens": [{"ordem": 1, "titulo": "Data do mutirão", "relato": "Rascunho.", "deliberacoes": []}]}', NULL, NULL, NULL, 'isabel.batismo', NULL, NULL, NULL, NULL, NULL, '2026-10-22T10:00:00Z')
ON CONFLICT (id) DO NOTHING;

-- Grupos Paroquiais Envolvidos em Eventos
INSERT INTO calendario.eventos_envolvidos (evento_id, organizacao_id, papel_participacao)
VALUES
    ('40000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000aa', 'APOIO'),
    ('40000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-0000000000aa', 'APOIO'),
    ('40000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-0000000000ee', 'APOIO'),
    ('40000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-0000000000bb', 'RESPONSAVEL')
ON CONFLICT (evento_id, organizacao_id) DO NOTHING;

-- Observações de Ativos Patrimoniais (Manutenção / Histórico)
INSERT INTO calendario.observacoes_ativo_patrimonial (
    id, ativo_patrimonial_id, usuario_id, tipo, conteudo, criado_em_utc, removida, version
) VALUES (
    '92000000-0000-0000-0000-000000000001',
    '80000000-0000-0000-0000-000000000006',
    '10000000-0000-0000-0000-000000000001',
    'MANUTENCAO',
    'Encaminhado para assistência técnica especializada para troca de lâmpada e substituição da lente de projeção.',
    '2026-07-28T08:30:00Z',
    FALSE,
    0
) ON CONFLICT (id) DO NOTHING;

-- Cadastro de Fiéis: Matriz como vínculo inicial e dados de contato brutos.
UPDATE calendario.fieis
SET pais_origem = 'BRA', celular = regexp_replace(COALESCE(celular_whatsapp, telefone), '\\D', '', 'g'),
    is_whatsapp = COALESCE(celular_whatsapp IS NOT NULL, FALSE),
    unidade_territorial_id = '00000000-0000-0000-0000-000000000100', is_dizimista = FALSE
WHERE pais_origem IS NULL OR unidade_territorial_id IS NULL;

-- ============================================================================
-- 3. CONFIGURAÇÃO DA PARÓQUIA & PAPÉIS GLOBAIS
-- ============================================================================
INSERT INTO calendario.paroquia_configuracao (
    id, nome, diocese, endereco, logo_bytes, cor_primaria_hex, cor_secundaria_hex, version
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'Paróquia Nossa Senhora de Fátima',
    'Diocese de Campo Limpo',
    'Praça da Matriz, 100, Centro, São Paulo - SP, CEP 08000-000',
    NULL,
    '#1976D2',
    '#DC004E',
    0
) ON CONFLICT (id) DO NOTHING;

INSERT INTO calendario.papel_global (
    id, fiel_id, papel, ativo, criado_em_utc, atualizado_em_utc, criado_por, atualizado_por
) VALUES
    ('61000000-0000-0000-0000-000000000001', '1f000000-0000-0000-0000-000000000000', 'admin', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'),
    ('61000000-0000-0000-0000-000000000003', '1f000000-0000-0000-0000-000000000027', 'secretaria-paroquial', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 4. RESERVAS (Locais e Ativos Patrimoniais)
-- ============================================================================
INSERT INTO calendario.reservas (
    id, tipo_item, item_id, data_hora_inicio, data_hora_fim, buffer_minutos,
    descricao, solicitante_id, pastoral_movimento_id, evento_id, grupo_recorrencia_id,
    status, aprovador_id, aprovado_em, motivo_cancelamento, cancelado_por_id,
    check_avarias, criado_em_utc, atualizado_em_utc, deleted_at, version
) VALUES
    -- 1. Reserva LOCAL confirmada vinculada a evento
    (
        '83000000-0000-0000-0000-000000000001', 'LOCAL', '00000000-0000-0000-0000-000000000002',
        '2026-09-15T08:00:00Z', '2026-09-15T18:00:00Z', 30,
        'Reserva do Salão Paroquial para Retiro de Catequistas',
        '10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-0000000000ee',
        '40000000-0000-0000-0000-000000000003', NULL,
        'CONFIRMADA', '10000000-0000-0000-0000-000000000001', '2026-06-01T10:00:00Z',
        NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, 0
    ),
    -- 2. Reserva LOCAL pendente de aprovação (avulsa)
    (
        '83000000-0000-0000-0000-000000000002', 'LOCAL', '00000000-0000-0000-0000-000000000003',
        '2026-09-20T19:00:00Z', '2026-09-20T21:00:00Z', 15,
        'Reunião com pais de catequizandos',
        '10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-0000000000ee',
        NULL, NULL,
        'PENDENTE', NULL, NULL,
        NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, 0
    ),
    -- 3. Reserva LOCAL cancelada
    (
        '83000000-0000-0000-0000-000000000003', 'LOCAL', '00000000-0000-0000-0000-000000000004',
        '2026-08-01T14:00:00Z', '2026-08-01T17:00:00Z', 30,
        'Oficina culinária beneficente',
        '10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-0000000000bb',
        NULL, NULL,
        'CANCELADA', NULL, NULL,
        'Cancelado a pedido do coordenador devido a choque com cronograma escolar.',
        '10000000-0000-0000-0000-000000000004', NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, 0
    ),
    -- 4. Reserva ATIVO retirado (em uso corrente)
    (
        '83000000-0000-0000-0000-000000000004', 'ATIVO', '80000000-0000-0000-0000-000000000009',
        '2026-09-01T08:00:00Z', '2026-09-30T18:00:00Z', 60,
        'Tenda para apoio à feira de artesanato paroquial',
        '10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-0000000000bb',
        NULL, NULL,
        'RETIRADO', '10000000-0000-0000-0000-000000000001', '2026-08-25T14:00:00Z',
        NULL, NULL, 'Retirada em perfeito estado pela equipe de jovens.',
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, 0
    ),
    -- 5. Reserva ATIVO confirmada aguardando retirada
    (
        '83000000-0000-0000-0000-000000000005', 'ATIVO', '80000000-0000-0000-0000-000000000010',
        '2026-09-12T08:00:00Z', '2026-09-12T12:00:00Z', 30,
        'Microfone sem fio para missa campal',
        '10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-0000000000aa',
        NULL, NULL,
        'CONFIRMADA', '10000000-0000-0000-0000-000000000001', '2026-09-01T09:00:00Z',
        NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, 0
    ),
    -- 6. Reserva ATIVO finalizada com devolução e check de avarias
    (
        '83000000-0000-0000-0000-000000000006', 'ATIVO', '80000000-0000-0000-0000-000000000001',
        '2026-07-10T18:00:00Z', '2026-07-10T22:00:00Z', 30,
        'Projetor para exibição de filme bíblico',
        '10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-0000000000ee',
        NULL, NULL,
        'FINALIZADA', '10000000-0000-0000-0000-000000000001', '2026-07-05T11:00:00Z',
        NULL, NULL, 'Devolvido sem avarias, cabos completos e funcionais.',
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, 0
    ),
    -- 7. Reserva LOCAL de Dia Inteiro (buffer 0 embutido)
    (
        '83000000-0000-0000-0000-000000000011', 'LOCAL', '00000000-0000-0000-0000-000000000002',
        '2026-10-15T03:00:00Z', '2026-10-16T02:59:59Z', 0,
        'Reserva de Dia Inteiro do Salão Paroquial para Festa da Padroeira',
        '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000cc',
        '40000000-0000-0000-0000-000000000401', NULL,
        'CONFIRMADA', '10000000-0000-0000-0000-000000000001', '2026-06-01T10:00:00Z',
        NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, 0
    ),
    -- 8. Reserva LOCAL Período da Manhã (Sala de Reunião 2 - buffer 0 embutido)
    (
        '83000000-0000-0000-0000-000000000012', 'LOCAL', '00000000-0000-0000-0000-000000000003',
        '2026-10-17T09:00:00Z', '2026-10-17T14:59:59Z', 0,
        'Reserva do Turno da Manhã para Círculo Bíblico',
        '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000cc',
        '40000000-0000-0000-0000-000000000403', NULL,
        'CONFIRMADA', '10000000-0000-0000-0000-000000000001', '2026-06-01T10:00:00Z',
        NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, 0
    ),
    -- 9. Reserva LOCAL Período da Tarde (Mesma Sala de Reunião 2 sem conflito de turno - buffer 0)
    (
        '83000000-0000-0000-0000-000000000013', 'LOCAL', '00000000-0000-0000-0000-000000000003',
        '2026-10-17T15:00:00Z', '2026-10-17T20:59:59Z', 0,
        'Reserva do Turno da Tarde para Encontro Pastoral da Criança',
        '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000ff',
        '40000000-0000-0000-0000-000000000404', NULL,
        'CONFIRMADA', '10000000-0000-0000-0000-000000000001', '2026-06-01T10:00:00Z',
        NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, 0
    ),
    -- 10. Reservas de Múltiplos Locais para Retiro Paroquial
    (
        '83000000-0000-0000-0000-000000000021', 'LOCAL', '00000000-0000-0000-0000-000000000002',
        '2026-11-14T08:00:00Z', '2026-11-15T18:00:00Z', 30,
        'Reserva automática do Salão Paroquial vinculada ao evento: Retiro Paroquial de Jovens e Lideranças',
        '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000bb',
        '40000000-0000-0000-0000-000000000601', NULL,
        'CONFIRMADA', '10000000-0000-0000-0000-000000000001', '2026-09-01T10:00:00Z',
        NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, 0
    ),
    (
        '83000000-0000-0000-0000-000000000022', 'LOCAL', '00000000-0000-0000-0000-000000000001',
        '2026-11-14T08:00:00Z', '2026-11-15T18:00:00Z', 30,
        'Reserva automática da Igreja Matriz vinculada ao evento: Retiro Paroquial de Jovens e Lideranças',
        '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000bb',
        '40000000-0000-0000-0000-000000000601', NULL,
        'CONFIRMADA', '10000000-0000-0000-0000-000000000001', '2026-09-01T10:00:00Z',
        NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, 0
    ),
    (
        '83000000-0000-0000-0000-000000000023', 'LOCAL', '00000000-0000-0000-0000-000000000003',
        '2026-11-14T08:00:00Z', '2026-11-15T18:00:00Z', 30,
        'Reserva automática da Sala de Catequese vinculada ao evento: Retiro Paroquial de Jovens e Lideranças',
        '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000bb',
        '40000000-0000-0000-0000-000000000601', NULL,
        'CONFIRMADA', '10000000-0000-0000-0000-000000000001', '2026-09-01T10:00:00Z',
        NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, 0
    )
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 5. AJUSTES CADASTRAIS (LGPD / Fiéis)
-- ============================================================================
INSERT INTO calendario.solicitacoes_ajuste_cadastral (
    id, fiel_id, usuario_solicitante_id, email, celular, telefone_fixo,
    endereco_logradouro, endereco_numero, endereco_complemento, endereco_bairro,
    endereco_cep, endereco_cidade, endereco_estado, status, justificativa_analise,
    analisado_por_usuario_id, analisado_em_utc, criado_em_utc
) VALUES
    -- 1. PENDENTE
    (
        '84000000-0000-0000-0000-000000000001',
        '1f000000-0000-0000-0000-000000000003',
        '10000000-0000-0000-0000-000000000003',
        'joao.santos.novo@example.com',
        '11988887766',
        '1133334455',
        'Rua Santo Agostinho',
        '125',
        'Apto 42',
        'Santo Agostinho',
        '08000-002',
        'São Paulo',
        'SP',
        'PENDENTE',
        NULL,
        NULL,
        NULL,
        CURRENT_TIMESTAMP
    ),
    -- 2. APROVADA
    (
        '84000000-0000-0000-0000-000000000002',
        '1f000000-0000-0000-0000-000000000002',
        '10000000-0000-0000-0000-000000000002',
        'maria.oliveira.atualizada@example.com',
        '11999990002',
        NULL,
        'Rua das Flores',
        '102',
        'Casa B',
        'Vila Curuçá',
        '08000-001',
        'São Paulo',
        'SP',
        'APROVADA',
        'Comprovante de residência conferido e validado pela secretaria.',
        '10000000-0000-0000-0000-000000000001',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    -- 3. REJEITADA
    (
        '84000000-0000-0000-0000-000000000003',
        '1f000000-0000-0000-0000-000000000004',
        '10000000-0000-0000-0000-000000000004',
        'pedro.invalido@example.com',
        '11000000000',
        NULL,
        'Rua Desconhecida',
        'S/N',
        NULL,
        'Bairro Inexistente',
        '00000-000',
        'São Paulo',
        'SP',
        'REJEITADA',
        'Dados de contato inconsistentes e CEP não localizado.',
        '10000000-0000-0000-0000-000000000001',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    )
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 6. AJUSTES CLERICAIS (Clero)
-- ============================================================================
INSERT INTO calendario.solicitacoes_ajuste_clerical (
    id, usuario_solicitante_id, clerigo_id, email, celular, telefone_fixo,
    endereco, status, justificativa_analise, analisado_por_usuario_id,
    analisado_em_utc, criado_em_utc
) VALUES
    -- 1. PENDENTE
    (
        '85000000-0000-0000-0000-000000000001',
        '10000000-0000-0000-0000-000000000007',
        '1c000000-0000-0000-0000-000000000006',
        'padre.joao.novo@example.com',
        '11999998877',
        '1133338877',
        'Casa Paroquial, Rua da Matriz, 12, Centro, São Paulo - SP',
        'PENDENTE',
        NULL,
        NULL,
        NULL,
        CURRENT_TIMESTAMP
    ),
    -- 2. APROVADA
    (
        '85000000-0000-0000-0000-000000000002',
        '10000000-0000-0000-0000-000000000026',
        '1c000000-0000-0000-0000-000000000007',
        'diacono.francisco.atualizado@example.com',
        '11999990026',
        '1133332211',
        'Av. São José, 190, São José Allamano, São Paulo - SP',
        'APROVADA',
        'Atualização de domicílio confirmada com a Cúria Diocesana.',
        '10000000-0000-0000-0000-000000000001',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    )
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 7. RELACIONAMENTOS FAMILIARES (Polimórficos Fiel / Clérigo)
-- ============================================================================
INSERT INTO calendario.relacionamentos_familiares (
    id, par_id, pessoa_origem_id, tipo_pessoa_origem,
    pessoa_destino_id, tipo_pessoa_destino, tipo_relacao,
    criado_em_utc, deleted_at
) VALUES
    -- Par 1: Cônjuges (Maria do Conselho <-> José do Conselho)
    (
        '87000000-0000-0000-0000-000000000001',
        '87000000-0000-0000-0000-000000000002',
        '1f000000-0000-0000-0000-000000000005', 'FIEL',
        '1f000000-0000-0000-0000-000000000007', 'FIEL',
        'CONJUGE', CURRENT_TIMESTAMP, NULL
    ),
    (
        '87000000-0000-0000-0000-000000000002',
        '87000000-0000-0000-0000-000000000001',
        '1f000000-0000-0000-0000-000000000007', 'FIEL',
        '1f000000-0000-0000-0000-000000000005', 'FIEL',
        'CONJUGE', CURRENT_TIMESTAMP, NULL
    ),
    -- Par 2: Irmãos (Maria Oliveira <-> Lúcia de Oliveira)
    (
        '87000000-0000-0000-0000-000000000003',
        '87000000-0000-0000-0000-000000000004',
        '1f000000-0000-0000-0000-000000000002', 'FIEL',
        '1f000000-0000-0000-0000-000000000009', 'FIEL',
        'IRMAO', CURRENT_TIMESTAMP, NULL
    ),
    (
        '87000000-0000-0000-0000-000000000004',
        '87000000-0000-0000-0000-000000000003',
        '1f000000-0000-0000-0000-000000000009', 'FIEL',
        '1f000000-0000-0000-0000-000000000002', 'FIEL',
        'IRMAO', CURRENT_TIMESTAMP, NULL
    ),
    -- Par 3: Relacionamento Fiel <-> Clérigo (Pedro Junior [fiel] filho do Pe. Pedro da Silva [clérigo])
    (
        '87000000-0000-0000-0000-000000000005',
        '87000000-0000-0000-0000-000000000006',
        '1f000000-0000-0000-0000-000000000004', 'FIEL',
        '1c000000-0000-0000-0000-000000000001', 'CLERIGO',
        'FILHO', CURRENT_TIMESTAMP, NULL
    ),
    (
        '87000000-0000-0000-0000-000000000006',
        '87000000-0000-0000-0000-000000000005',
        '1c000000-0000-0000-0000-000000000001', 'CLERIGO',
        '1f000000-0000-0000-0000-000000000004', 'FIEL',
        'GENITOR', CURRENT_TIMESTAMP, NULL
    )
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 8. NOTIFICAÇÕES (Central de Notificações)
-- ============================================================================
INSERT INTO calendario.notificacoes (
    id, usuario_id, tipo, mensagem, criado_em_utc, lida_em_utc
) VALUES
    -- 1. Notificação não lida (Aprovação pendente)
    (
        '88000000-0000-0000-0000-000000000001',
        '10000000-0000-0000-0000-000000000001',
        'SOLICITACAO_RESERVA',
        'Nova solicitação de reserva pendente para o Salão Paroquial.',
        CURRENT_TIMESTAMP,
        NULL
    ),
    -- 2. Notificação não lida (Ajuste cadastral)
    (
        '88000000-0000-0000-0000-000000000002',
        '10000000-0000-0000-0000-000000000001',
        'AJUSTE_CADASTRAL',
        'O fiel João Santos solicitou alteração cadastral.',
        CURRENT_TIMESTAMP,
        NULL
    ),
    -- 3. Notificação lida (Confirmação de evento)
    (
        '88000000-0000-0000-0000-000000000003',
        '10000000-0000-0000-0000-000000000002',
        'EVENTO_APROVADO',
        'Seu evento "Missa de Abertura da Catequese" foi aprovado pelo Pároco.',
        '2026-01-16T09:05:00Z',
        '2026-01-16T10:30:00Z'
    )
ON CONFLICT (id) DO NOTHING;


-- ============================================================================
-- SACRAMENTOS: assentos, participantes, averbações, ressalvas, notificações canônicas e histórico
-- Cenários cobertos:
--   01 Batismo homologado, vínculos tardios mistos (aprovados e participante sem cadastro), averbação
--      homologada + pendente e ressalva de retificação
--   02 Batismo homologado de filiação adotiva (dado sensível) com averbação reservada
--   03 Batismo em rascunho incompleto, com vínculo PENDENTE de aprovação do Pároco (fila de Aprovações)
--   04 Batismo cancelado por duplicidade (libera livro/folha/termo do assento 01)
--   05 Confirmação homologada com notificação canônica enviada
--   06 Confirmação em rascunho com vínculo PENDENTE
--   07 Matrimônio homologado com duas notificações canônicas
--   08 Matrimônio em livro RESERVADO (secreto), invisível à Secretaria
--   09 Ordem Sacra (diaconato permanente) homologada, ordenado vinculado ao clérigo
-- ============================================================================
INSERT INTO calendario.assentos_sacramentais (
    id, tipo, status, visibilidade, data_lavratura, lavrado_por, livro, folha, termo, paroquia_custodiante,
    data_celebracao, local_celebracao, dado_sensivel, dados_especificos, homologado_por, homologado_em_utc,
    motivo_cancelamento, cancelado_por, cancelado_em_utc,
    criado_em_utc, atualizado_em_utc, criado_por, atualizado_por, version
) VALUES
    ('5a000000-0000-0000-0000-000000000001', 'BATISMO', 'SEALED', 'COMUM', '2025-03-16', 'secretaria.paroquial', '1', '10', '100',
     'Paróquia Nossa Senhora de Fátima', '2025-03-15 10:00:00', 'Igreja Matriz', FALSE,
     '{"certidaoNascimentoCartorio": "1º Cartório de Registro Civil de São Paulo", "certidaoNascimentoTermo": "55120", "estadoFiliacao": "MATRIMONIAL"}'::jsonb,
     'padre.pedro', '2025-03-17 12:00:00+00', NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro', 0),
    ('5a000000-0000-0000-0000-000000000002', 'BATISMO', 'SEALED', 'COMUM', '2025-05-11', 'secretaria.paroquial', '1', '10', '101',
     'Paróquia Nossa Senhora de Fátima', '2025-05-10 16:00:00', 'Capela Santo Agostinho', TRUE,
     '{"certidaoNascimentoCartorio": "2º Cartório de Registro Civil de São Paulo", "certidaoNascimentoTermo": "81234", "estadoFiliacao": "ADOTIVA"}'::jsonb,
     'padre.pedro', '2025-05-12 12:00:00+00', NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro', 0),
    ('5a000000-0000-0000-0000-000000000003', 'BATISMO', 'DRAFT', 'COMUM', '2026-02-02', 'secretaria.paroquial', NULL, NULL, NULL,
     'Paróquia Nossa Senhora de Fátima', '2026-02-01 10:00:00', 'Igreja Matriz', FALSE,
     '{"estadoFiliacao": "NAO_CASADOS"}'::jsonb,
     NULL, NULL, NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'secretaria.paroquial', 0),
    ('5a000000-0000-0000-0000-000000000004', 'BATISMO', 'CANCELADO', 'COMUM', '2025-03-16', 'secretaria.paroquial', '1', '10', '100',
     'Paróquia Nossa Senhora de Fátima', '2025-03-15 10:00:00', 'Igreja Matriz', FALSE,
     '{"certidaoNascimentoCartorio": "1º Cartório de Registro Civil de São Paulo", "certidaoNascimentoTermo": "55120", "estadoFiliacao": "MATRIMONIAL"}'::jsonb,
     'padre.pedro', '2025-03-16 18:00:00+00', 'Termo lavrado em duplicidade; prevalece o assento de livro 1, folha 10, termo 100.', 'padre.pedro',
     '2025-03-18 12:00:00+00', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro', 0),
    ('5a000000-0000-0000-0000-000000000005', 'CONFIRMACAO', 'SEALED', 'COMUM', '2025-11-02', 'secretaria.paroquial', '2', '5', '20',
     'Paróquia Nossa Senhora de Fátima', '2025-11-01 19:00:00', 'Igreja Matriz', FALSE,
     '{"batismoParoquia": "Paróquia Santa Luzia", "batismoDiocese": "Diocese de São Miguel Paulista", "batismoLivro": "12", "batismoFolha": "3", "batismoTermo": "88"}'::jsonb,
     'padre.pedro', '2025-11-03 12:00:00+00', NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro', 0),
    ('5a000000-0000-0000-0000-000000000006', 'CONFIRMACAO', 'DRAFT', 'COMUM', '2026-03-10', 'secretaria.paroquial', NULL, NULL, NULL,
     'Paróquia Nossa Senhora de Fátima', '2026-03-08 19:00:00', 'Igreja Matriz', FALSE,
     '{"batismoParoquia": "Paróquia Nossa Senhora de Fátima"}'::jsonb,
     NULL, NULL, NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'secretaria.paroquial', 0),
    ('5a000000-0000-0000-0000-000000000007', 'MATRIMONIO', 'SEALED', 'COMUM', '2025-09-21', 'secretaria.paroquial', '3', '1', '7',
     'Paróquia Nossa Senhora de Fátima', '2025-09-20 17:00:00', 'Igreja Matriz', FALSE,
     '{"numeroProcessoHabilitacao": "HAB-2025-031"}'::jsonb,
     'padre.pedro', '2025-09-22 12:00:00+00', NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro', 0),
    ('5a000000-0000-0000-0000-000000000008', 'MATRIMONIO', 'SEALED', 'RESERVADO', '2025-10-05', 'padre.pedro', 'R1', '1', '1',
     'Paróquia Nossa Senhora de Fátima', '2025-10-04 08:00:00', 'Capela da Matriz', FALSE,
     '{"numeroProcessoHabilitacao": "HAB-RES-001"}'::jsonb,
     'padre.pedro', '2025-10-05 12:00:00+00', NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'padre.pedro', 'padre.pedro', 0),
    ('5a000000-0000-0000-0000-000000000009', 'ORDEM', 'SEALED', 'COMUM', '2024-12-09', 'secretaria.paroquial', '4', '2', '3',
     'Paróquia Nossa Senhora de Fátima', '2024-12-08 10:00:00', 'Catedral Diocesana', FALSE,
     '{"grau": "DIACONATO_PERMANENTE", "incardinacao": "Diocese de São Miguel Paulista"}'::jsonb,
     'padre.pedro', '2024-12-10 12:00:00+00', NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro', 0)
ON CONFLICT (id) DO NOTHING;

INSERT INTO calendario.assento_participantes (
    id, assento_id, papel, nome_historico, documento, local_nascimento, catolico, crismado, idade_na_celebracao,
    condicao_canonica, fiel_id, clerigo_id, vinculo_pendente, criado_em_utc, atualizado_em_utc, criado_por, atualizado_por
) VALUES
    -- 01 Batismo: batizando sem cadastro (late binding) e demais vinculados
    ('5b000000-0000-0000-0000-000000000101', '5a000000-0000-0000-0000-000000000001', 'BATIZANDO', 'Sofia Oliveira', NULL, 'São Paulo/SP/BR', NULL, NULL, NULL, NULL, NULL, NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'secretaria.paroquial'),
    ('5b000000-0000-0000-0000-000000000102', '5a000000-0000-0000-0000-000000000001', 'MAE', 'Maria Oliveira', NULL, NULL, NULL, NULL, NULL, NULL, '1f000000-0000-0000-0000-000000000002', NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000103', '5a000000-0000-0000-0000-000000000001', 'PAI', 'Carlos de Oliveira', NULL, NULL, NULL, NULL, NULL, NULL, '1f000000-0000-0000-0000-000000000010', NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000104', '5a000000-0000-0000-0000-000000000001', 'PADRINHO', 'Pedro Junior', NULL, NULL, TRUE, TRUE, 30, NULL, '1f000000-0000-0000-0000-000000000004', NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000105', '5a000000-0000-0000-0000-000000000001', 'MADRINHA', 'Lúcia de Oliveira', NULL, NULL, TRUE, TRUE, 35, NULL, '1f000000-0000-0000-0000-000000000009', NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000106', '5a000000-0000-0000-0000-000000000001', 'MINISTRO_CELEBRANTE', 'Pe. Pedro da Silva', NULL, NULL, NULL, NULL, NULL, 'PRESBITERO', NULL, '1c000000-0000-0000-0000-000000000001', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    -- 02 Batismo adotivo (dado sensível): adotantes e padrinho vinculados, batizando sem cadastro
    ('5b000000-0000-0000-0000-000000000201', '5a000000-0000-0000-0000-000000000002', 'BATIZANDO', 'Miguel Acolhida', NULL, 'São Paulo/SP/BR', NULL, NULL, NULL, NULL, NULL, NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'secretaria.paroquial'),
    ('5b000000-0000-0000-0000-000000000202', '5a000000-0000-0000-0000-000000000002', 'ADOTANTE', 'Marta Acolhida São José', NULL, NULL, NULL, NULL, NULL, NULL, '1f000000-0000-0000-0000-000000000021', NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000203', '5a000000-0000-0000-0000-000000000002', 'ADOTANTE', 'Paulo Dízimo São José', NULL, NULL, NULL, NULL, NULL, NULL, '1f000000-0000-0000-0000-000000000022', NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000204', '5a000000-0000-0000-0000-000000000002', 'PADRINHO', 'Mateus Tesoureiro Santo Agostinho', NULL, NULL, TRUE, TRUE, 43, NULL, '1f000000-0000-0000-0000-000000000018', NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000205', '5a000000-0000-0000-0000-000000000002', 'MINISTRO_CELEBRANTE', 'Pe. João Batista', NULL, NULL, NULL, NULL, NULL, 'PRESBITERO', NULL, '1c000000-0000-0000-0000-000000000006', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    -- 03 Batismo rascunho: batizando com vínculo PENDENTE (aguarda Aprovações), demais sem cadastro
    ('5b000000-0000-0000-0000-000000000301', '5a000000-0000-0000-0000-000000000003', 'BATIZANDO', 'Lucas Fiel São José', NULL, 'São Paulo/SP/BR', NULL, NULL, NULL, NULL, '1f000000-0000-0000-0000-000000000024', NULL, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'secretaria.paroquial'),
    ('5b000000-0000-0000-0000-000000000302', '5a000000-0000-0000-0000-000000000003', 'MAE', 'Rosa Fiel São José', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'secretaria.paroquial'),
    -- 04 Batismo cancelado (duplicidade)
    ('5b000000-0000-0000-0000-000000000401', '5a000000-0000-0000-0000-000000000004', 'BATIZANDO', 'Sofia Oliveira', NULL, 'São Paulo/SP/BR', NULL, NULL, NULL, NULL, NULL, NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'secretaria.paroquial'),
    ('5b000000-0000-0000-0000-000000000402', '5a000000-0000-0000-0000-000000000004', 'MAE', 'Maria Oliveira', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'secretaria.paroquial'),
    -- 05 Confirmação
    ('5b000000-0000-0000-0000-000000000501', '5a000000-0000-0000-0000-000000000005', 'CRISMANDO', 'Clara Fiel Santo Agostinho', NULL, 'São Paulo/SP/BR', NULL, NULL, NULL, NULL, '1f000000-0000-0000-0000-000000000025', NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000502', '5a000000-0000-0000-0000-000000000005', 'PADRINHO', 'Carlos de Oliveira', NULL, NULL, TRUE, TRUE, 45, NULL, '1f000000-0000-0000-0000-000000000010', NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000503', '5a000000-0000-0000-0000-000000000005', 'MINISTRO_CELEBRANTE', 'Pe. João Batista', NULL, NULL, NULL, NULL, NULL, 'PRESBITERO', NULL, '1c000000-0000-0000-0000-000000000006', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000504', '5a000000-0000-0000-0000-000000000005', 'PAI', 'Marcos Fiel Santo Agostinho', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000505', '5a000000-0000-0000-0000-000000000005', 'MAE', 'Lúcia Fiel Santo Agostinho', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    -- 06 Confirmação rascunho: crismando com vínculo PENDENTE
    ('5b000000-0000-0000-0000-000000000601', '5a000000-0000-0000-0000-000000000006', 'CRISMANDO', 'Rafael Secretário São José', NULL, 'São Paulo/SP/BR', NULL, NULL, NULL, NULL, '1f000000-0000-0000-0000-000000000016', NULL, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'secretaria.paroquial'),
    ('5b000000-0000-0000-0000-000000000602', '5a000000-0000-0000-0000-000000000006', 'MINISTRO_CELEBRANTE', 'Pe. Pedro da Silva', NULL, NULL, NULL, NULL, NULL, 'PRESBITERO', NULL, NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'secretaria.paroquial'),
    -- 07 Matrimônio
    ('5b000000-0000-0000-0000-000000000701', '5a000000-0000-0000-0000-000000000007', 'CONJUGE', 'João Santos', NULL, 'São Paulo/SP/BR', NULL, NULL, NULL, NULL, '1f000000-0000-0000-0000-000000000003', NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000702', '5a000000-0000-0000-0000-000000000007', 'CONJUGE', 'Lúcia de Oliveira', NULL, 'São Paulo/SP/BR', NULL, NULL, NULL, NULL, '1f000000-0000-0000-0000-000000000009', NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000703', '5a000000-0000-0000-0000-000000000007', 'TESTEMUNHA', 'Marcos Tesoureiro São José', NULL, NULL, NULL, NULL, NULL, NULL, '1f000000-0000-0000-0000-000000000017', NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000704', '5a000000-0000-0000-0000-000000000007', 'TESTEMUNHA', 'Tiago Pascom', NULL, NULL, NULL, NULL, NULL, NULL, '1f000000-0000-0000-0000-000000000019', NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000705', '5a000000-0000-0000-0000-000000000007', 'MINISTRO_ASSISTENTE', 'Pe. Pedro da Silva', NULL, NULL, NULL, NULL, NULL, 'PRESBITERO', NULL, '1c000000-0000-0000-0000-000000000001', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    -- 08 Matrimônio reservado (secreto): nubentes e testemunhas sem cadastro; ministro vinculado
    ('5b000000-0000-0000-0000-000000000801', '5a000000-0000-0000-0000-000000000008', 'CONJUGE', 'Nubente Reservado A', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'padre.pedro', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000802', '5a000000-0000-0000-0000-000000000008', 'CONJUGE', 'Nubente Reservado B', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'padre.pedro', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000803', '5a000000-0000-0000-0000-000000000008', 'TESTEMUNHA', 'Testemunha Reservada 1', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'padre.pedro', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000804', '5a000000-0000-0000-0000-000000000008', 'TESTEMUNHA', 'Testemunha Reservada 2', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'padre.pedro', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000805', '5a000000-0000-0000-0000-000000000008', 'MINISTRO_ASSISTENTE', 'Pe. Pedro da Silva', NULL, NULL, NULL, NULL, NULL, 'PRESBITERO', NULL, '1c000000-0000-0000-0000-000000000001', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'padre.pedro', 'padre.pedro'),
    -- 09 Ordem
    ('5b000000-0000-0000-0000-000000000901', '5a000000-0000-0000-0000-000000000009', 'ORDENADO', 'Francisco de Assis Costa', NULL, 'São Paulo/SP/BR', NULL, NULL, NULL, 'DIACONO', NULL, '1c000000-0000-0000-0000-000000000007', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    ('5b000000-0000-0000-0000-000000000902', '5a000000-0000-0000-0000-000000000009', 'BISPO_ORDENANTE', 'Dom Aparecido Ribeiro', NULL, NULL, NULL, NULL, NULL, 'BISPO', NULL, NULL, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'secretaria.paroquial')
ON CONFLICT (id) DO NOTHING;

INSERT INTO calendario.averbacoes_batismo (
    id, assento_id, tipo_evento, data_averbacao, numero_documento, teor_nota, reservada, inserida_por, status,
    homologada_por, homologada_em_utc, criado_em_utc, atualizado_em_utc, criado_por, atualizado_por
) VALUES
    ('5c000000-0000-0000-0000-000000000001', '5a000000-0000-0000-0000-000000000001', 'CONFIRMACAO', '2025-11-05', 'NOT-2025-014',
     'Confirmada em 01/11/2025 na Paróquia Nossa Senhora de Fátima, livro 2, folha 5, termo 20.', FALSE, 'secretaria.paroquial', 'HOMOLOGADA',
     'padre.pedro', '2025-11-06 12:00:00+00', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'padre.pedro'),
    ('5c000000-0000-0000-0000-000000000002', '5a000000-0000-0000-0000-000000000001', 'MATRIMONIO', '2026-02-20', 'NOT-2026-003',
     'Matrimônio celebrado em 14/02/2026 na Paróquia São Judas Tadeu, conforme notificação recebida.', FALSE, 'secretaria.paroquial', 'PENDENTE_HOMOLOGACAO',
     NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'secretaria.paroquial'),
    ('5c000000-0000-0000-0000-000000000003', '5a000000-0000-0000-0000-000000000002', 'ANOTACAO_DISCIPLINAR', '2025-06-01', 'DEC-2025-007',
     'Anotação reservada por determinação do Ordinário.', TRUE, 'padre.pedro', 'HOMOLOGADA',
     'padre.pedro', '2025-06-01 12:00:00+00', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'padre.pedro', 'padre.pedro')
ON CONFLICT (id) DO NOTHING;

INSERT INTO calendario.assento_ressalvas (
    id, assento_id, campo, valor_original, valor_corrigido, justificativa, atestada_por, atestada_em_utc,
    criado_em_utc, atualizado_em_utc, criado_por, atualizado_por
) VALUES
    ('5d000000-0000-0000-0000-000000000001', '5a000000-0000-0000-0000-000000000001', 'localNascimento', 'São Paulo/SP/BR', 'Guarulhos/SP/BR',
     'Erro material de grafia apurado na certidão de nascimento apresentada.', 'padre.pedro', '2025-04-02 12:00:00+00',
     CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'padre.pedro', 'padre.pedro')
ON CONFLICT (id) DO NOTHING;

INSERT INTO calendario.assento_notificacoes (
    id, assento_id, destinatario_paroquia, emitida_em, enviada_em, registrada_por,
    criado_em_utc, atualizado_em_utc, criado_por, atualizado_por
) VALUES
    ('5e000000-0000-0000-0000-000000000001', '5a000000-0000-0000-0000-000000000005', 'Paróquia Santa Luzia', '2025-11-02', '2025-11-05', 'secretaria.paroquial', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'secretaria.paroquial'),
    ('5e000000-0000-0000-0000-000000000002', '5a000000-0000-0000-0000-000000000007', 'Paróquia Santa Luzia', '2025-09-21', '2025-09-24', 'secretaria.paroquial', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'secretaria.paroquial'),
    ('5e000000-0000-0000-0000-000000000003', '5a000000-0000-0000-0000-000000000007', 'Paróquia São Judas Tadeu', '2025-09-21', NULL, 'secretaria.paroquial', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'secretaria.paroquial'),
    ('5e000000-0000-0000-0000-000000000004', '5a000000-0000-0000-0000-000000000009', 'Paróquia Santa Luzia', '2024-12-09', '2024-12-12', 'secretaria.paroquial', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'secretaria.paroquial')
ON CONFLICT (id) DO NOTHING;

INSERT INTO calendario.assento_historico (
    id, assento_id, acao, usuario_id, ator, perfil, endereco_ip, valores_anteriores, valores_posteriores, ocorrido_em_utc,
    criado_em_utc, atualizado_em_utc, criado_por, atualizado_por
) VALUES
    ('5f000000-0000-0000-0000-000000000001', '5a000000-0000-0000-0000-000000000001', 'lavrar', '10000000-0000-0000-0000-000000000027', 'secretaria.paroquial', 'secretaria-paroquial', '10.0.0.15',
     NULL, '{"status":"DRAFT"}', '2025-03-16 14:00:00+00', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'secretaria.paroquial'),
    ('5f000000-0000-0000-0000-000000000002', '5a000000-0000-0000-0000-000000000001', 'homologar', '10000000-0000-0000-0000-000000000001', 'padre.pedro', 'paroco', '10.0.0.7',
     '{"status":"DRAFT"}', '{"status":"SEALED","homologadoPor":"padre.pedro"}', '2025-03-17 12:00:00+00', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'padre.pedro', 'padre.pedro'),
    ('5f000000-0000-0000-0000-000000000003', '5a000000-0000-0000-0000-000000000001', 'retificar', '10000000-0000-0000-0000-000000000001', 'padre.pedro', 'paroco', '10.0.0.7',
     '{"ressalvas":[]}', '{"ressalvas":[{"campo":"localNascimento"}]}', '2025-04-02 12:00:00+00', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'padre.pedro', 'padre.pedro'),
    ('5f000000-0000-0000-0000-000000000004', '5a000000-0000-0000-0000-000000000003', 'lavrar', '10000000-0000-0000-0000-000000000027', 'secretaria.paroquial', 'secretaria-paroquial', '10.0.0.15',
     NULL, '{"status":"DRAFT","vinculoPendente":true}', '2026-02-02 14:00:00+00', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'secretaria.paroquial', 'secretaria.paroquial'),
    ('5f000000-0000-0000-0000-000000000005', '5a000000-0000-0000-0000-000000000004', 'cancelar', '10000000-0000-0000-0000-000000000001', 'padre.pedro', 'paroco', '10.0.0.7',
     '{"status":"SEALED"}', '{"status":"CANCELADO"}', '2025-03-18 12:00:00+00', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'padre.pedro', 'padre.pedro')
ON CONFLICT (id) DO NOTHING;

-- Notificações aos Párocos pelos vínculos propostos pela Secretaria (assentos 03 e 06)
INSERT INTO calendario.notificacoes (id, usuario_id, tipo, mensagem, criado_em_utc, lida_em_utc)
VALUES
    ('88000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000001', 'SACRAMENTO_VINCULO_PENDENTE',
     '1 vínculo(s) de fiel/clérigo em assento de BATISMO proposto(s) por ''secretaria.paroquial'' aguardam aprovação do Pároco.', CURRENT_TIMESTAMP, NULL),
    ('88000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000001', 'SACRAMENTO_VINCULO_PENDENTE',
     '1 vínculo(s) de fiel/clérigo em assento de CONFIRMACAO proposto(s) por ''secretaria.paroquial'' aguardam aprovação do Pároco.', CURRENT_TIMESTAMP, NULL)
ON CONFLICT (id) DO NOTHING;

-- Mandatos de coordenação de exemplo: espelha os coordenadores/vices semeados como mandatos homologados (2 anos).
INSERT INTO calendario.mandato_coordenacao (id, organizacao_id, fiel_id, funcao, inicio, fim, status, homologado_por, decidido_em_utc)
SELECT gen_random_uuid(), m.organizacao_id, m.fiel_id,
       CASE WHEN m.papel = 'coordenador' THEN 'COORDENADOR' ELSE 'VICE_COORDENADOR' END,
       CURRENT_DATE, CURRENT_DATE + INTERVAL '2 years', 'HOMOLOGADO', 'seed', now()
FROM calendario.membro_grupo m
WHERE m.ativo AND m.papel IN ('coordenador', 'secretario-grupo')
  AND NOT EXISTS (SELECT 1 FROM calendario.mandato_coordenacao c
                  WHERE c.organizacao_id = m.organizacao_id AND c.fiel_id = m.fiel_id);

-- Idoneidade de exemplo para os coordenadores semeados (dados fictícios de desenvolvimento).
UPDATE calendario.membro_grupo
SET formacao_concluida_em = DATE '2025-01-01', vivencia_sacramental_atestada_em = DATE '2025-01-01',
    termo_protecao_menores_em = DATE '2025-01-01', enviado_em = DATE '2025-01-01', enviado_por = 'seed'
WHERE ativo AND papel IN ('coordenador', 'secretario-grupo') AND formacao_concluida_em IS NULL;

-- =====================================================================================================
-- Módulo Organização: movimentos, serviços paroquiais, mandatos em todos os estados e idoneidade mista
-- (dados fictícios de desenvolvimento).
-- =====================================================================================================

-- Catálogo: movimento SEM estatuto reconhecido, para demonstrar o bloqueio de instanciação (Cân. 299 e 304).
INSERT INTO calendario.pastorais_movimentos_oficiais (id, nome, tipo, version)
VALUES ('50000000-0000-0000-0000-000000000199', 'Movimento em Processo de Reconhecimento', 'MOVIMENTO', 0)
ON CONFLICT (id) DO NOTHING;

INSERT INTO calendario.organizacao (id, nome, tipo, contato, ativo, parent_id, pastoral_oficial_id, setor_pastoral, version)
VALUES
    -- Movimentos apostólicos (estatuto reconhecido no catálogo)
    ('00000000-0000-0000-0000-0000000004a1', 'Encontro de Casais com Cristo (ECC) - Matriz', 'MOVIMENTO', 'ecc@nsfatima.com', TRUE, '00000000-0000-0000-0000-0000000000cc', '50000000-0000-0000-0000-000000000105', 'FORMACAO_ENSINAR', 0),
    ('00000000-0000-0000-0000-0000000004a2', 'Renovação Carismática (RCC) - São José Allamano', 'MOVIMENTO', 'rcc.saojose@nsfatima.com', TRUE, '00000000-0000-0000-0000-0000000002c0', '50000000-0000-0000-0000-000000000101', 'SANTIFICACAO_LITURGIA', 0),
    ('00000000-0000-0000-0000-0000000004a3', 'Terço dos Homens - Matriz', 'MOVIMENTO', 'terco@nsfatima.com', TRUE, '00000000-0000-0000-0000-0000000000cc', '50000000-0000-0000-0000-000000000109', 'SANTIFICACAO_LITURGIA', 0),
    -- Serviços paroquiais (articulados ao conselho pastoral)
    ('00000000-0000-0000-0000-0000000004b1', 'Coroinhas e Acólitos', 'SERVICO_PAROQUIAL', 'coroinhas@nsfatima.com', TRUE, '00000000-0000-0000-0000-0000000000cc', NULL, 'SANTIFICACAO_LITURGIA', 0),
    ('00000000-0000-0000-0000-0000000004b2', 'Ministros Extraordinários da Sagrada Comunhão', 'SERVICO_PAROQUIAL', 'mesc@nsfatima.com', TRUE, '00000000-0000-0000-0000-0000000000cc', NULL, 'SANTIFICACAO_LITURGIA', 0),
    ('00000000-0000-0000-0000-0000000004b3', 'Acolhida e Cerimonial - Santo Agostinho', 'SERVICO_PAROQUIAL', 'acolhida.sa@nsfatima.com', TRUE, '00000000-0000-0000-0000-0000000003c0', NULL, 'SOCIAL_CARIDADE', 0),
    -- Organismo inativo (histórico)
    ('00000000-0000-0000-0000-0000000004c1', 'Pastoral do Menor (encerrada)', 'PASTORAL', NULL, FALSE, '00000000-0000-0000-0000-0000000000cc', '50000000-0000-0000-0000-000000000001', 'SOCIAL_CARIDADE', 0)
ON CONFLICT (id) DO NOTHING;

INSERT INTO calendario.membro_grupo (id, fiel_id, organizacao_id, tipo_organizacao, papel, igreja_vinculo_id, ativo, criado_em_utc, atualizado_em_utc)
VALUES
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-0000000004a1', 'MOVIMENTO', 'coordenador', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-0000000004a1', 'MOVIMENTO', 'membro-ativo', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000024', '00000000-0000-0000-0000-0000000004a1', 'MOVIMENTO', 'voluntario', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000024', '00000000-0000-0000-0000-0000000004a2', 'MOVIMENTO', 'membro-ativo', '00000000-0000-0000-0000-000000000200', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000015', '00000000-0000-0000-0000-0000000004a2', 'MOVIMENTO', 'membro-ativo', '00000000-0000-0000-0000-000000000200', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-0000000004a3', 'MOVIMENTO', 'membro-ativo', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-0000000004a3', 'MOVIMENTO', 'voluntario', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-0000000004b1', 'SERVICO_PAROQUIAL', 'coordenador', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-0000000004b1', 'SERVICO_PAROQUIAL', 'voluntario', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000012', '00000000-0000-0000-0000-0000000004b2', 'SERVICO_PAROQUIAL', 'coordenador', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000013', '00000000-0000-0000-0000-0000000004b2', 'SERVICO_PAROQUIAL', 'membro-ativo', '00000000-0000-0000-0000-000000000100', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000025', '00000000-0000-0000-0000-0000000004b3', 'SERVICO_PAROQUIAL', 'coordenador', '00000000-0000-0000-0000-000000000300', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), '1f000000-0000-0000-0000-000000000014', '00000000-0000-0000-0000-0000000004b3', 'SERVICO_PAROQUIAL', 'voluntario', '00000000-0000-0000-0000-000000000300', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT DO NOTHING;

-- Idoneidade mista: completa (aptos), sem termo de menores (Coroinhas), sem envio (MESC) e vazia (demais).
UPDATE calendario.membro_grupo
SET formacao_concluida_em = DATE '2025-03-01', vivencia_sacramental_atestada_em = DATE '2025-03-01',
    termo_protecao_menores_em = DATE '2025-03-01', termo_protecao_menores_valido_ate = DATE '2028-03-01',
    enviado_em = DATE '2025-03-10', enviado_por = 'seed'
WHERE organizacao_id IN ('00000000-0000-0000-0000-0000000004a1', '00000000-0000-0000-0000-0000000004a2',
                         '00000000-0000-0000-0000-0000000004b3')
  AND papel IN ('coordenador', 'membro-ativo');
UPDATE calendario.membro_grupo
SET formacao_concluida_em = DATE '2025-03-01', vivencia_sacramental_atestada_em = DATE '2025-03-01',
    enviado_em = DATE '2025-03-10', enviado_por = 'seed'
WHERE organizacao_id = '00000000-0000-0000-0000-0000000004b1' AND papel = 'coordenador';
UPDATE calendario.membro_grupo
SET formacao_concluida_em = DATE '2025-03-01', vivencia_sacramental_atestada_em = DATE '2025-03-01',
    termo_protecao_menores_em = DATE '2024-03-01', termo_protecao_menores_valido_ate = DATE '2025-03-01'
WHERE organizacao_id = '00000000-0000-0000-0000-0000000004b2' AND papel = 'coordenador';

-- Mandatos em todos os estados: ECC (coordenador homologado, vice proposto), RCC (proposta vetada e mandato
-- anterior encerrado), Terço (proposta pendente), Coroinhas (homologado legado, com pendência de idoneidade).
INSERT INTO calendario.mandato_coordenacao (id, organizacao_id, fiel_id, funcao, inicio, fim, status, homologado_por, motivo_veto, decidido_em_utc)
VALUES
    (gen_random_uuid(), '00000000-0000-0000-0000-0000000004a1', '1f000000-0000-0000-0000-000000000010', 'COORDENADOR', CURRENT_DATE - INTERVAL '3 months', CURRENT_DATE + INTERVAL '21 months', 'HOMOLOGADO', 'seed', NULL, now()),
    (gen_random_uuid(), '00000000-0000-0000-0000-0000000004a1', '1f000000-0000-0000-0000-000000000011', 'VICE_COORDENADOR', CURRENT_DATE, CURRENT_DATE + INTERVAL '18 months', 'PROPOSTO', NULL, NULL, NULL),
    (gen_random_uuid(), '00000000-0000-0000-0000-0000000004a2', '1f000000-0000-0000-0000-000000000024', 'COORDENADOR', CURRENT_DATE, CURRENT_DATE + INTERVAL '2 years', 'VETADO', 'seed', 'Formação doutrinária básica ainda não concluída.', now()),
    (gen_random_uuid(), '00000000-0000-0000-0000-0000000004a2', '1f000000-0000-0000-0000-000000000015', 'COORDENADOR', DATE '2022-01-01', DATE '2024-12-31', 'ENCERRADO', 'seed', NULL, now()),
    (gen_random_uuid(), '00000000-0000-0000-0000-0000000004a3', '1f000000-0000-0000-0000-000000000009', 'COORDENADOR', CURRENT_DATE, CURRENT_DATE + INTERVAL '2 years', 'PROPOSTO', NULL, NULL, NULL),
    (gen_random_uuid(), '00000000-0000-0000-0000-0000000004b1', '1f000000-0000-0000-0000-000000000003', 'COORDENADOR', CURRENT_DATE - INTERVAL '1 year', CURRENT_DATE + INTERVAL '1 year', 'HOMOLOGADO', 'seed', NULL, now()),
    (gen_random_uuid(), '00000000-0000-0000-0000-0000000004b3', '1f000000-0000-0000-0000-000000000025', 'COORDENADOR', CURRENT_DATE - INTERVAL '6 months', CURRENT_DATE + INTERVAL '30 months', 'HOMOLOGADO', 'seed', NULL, now());

-- Contato institucional separado: e-mail (a partir do contato semeado) e telefone fictício por organização.
UPDATE calendario.organizacao SET email = contato WHERE contato LIKE '%@%' AND email IS NULL;
UPDATE calendario.organizacao
SET telefone = '(11) 9' || LPAD((ABS(('x' || SUBSTR(MD5(id::text), 1, 7))::bit(28)::int) % 10000)::text, 4, '0') || '-' ||
               LPAD((ABS(('x' || SUBSTR(MD5(nome), 1, 7))::bit(28)::int) % 10000)::text, 4, '0')
WHERE telefone IS NULL AND tipo <> 'CONSELHO';
UPDATE calendario.organizacao SET contato = COALESCE(email, telefone);

-- ==============================================================================
-- Módulo Dízimo (CNBB Doc. 106, CIC 1983 e LGPD Art. 11, I)
-- ==============================================================================
INSERT INTO calendario.membro_grupo (id, fiel_id, organizacao_id, tipo_organizacao, papel, igreja_vinculo_id, ativo, criado_em_utc, atualizado_em_utc)
SELECT '96000000-0000-0000-0000-000000000001', '1f000000-0000-0000-0000-000000000022', '00000000-0000-0000-0000-0000000002d1', 'PASTORAL', 'coordenador', '00000000-0000-0000-0000-000000000200', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
WHERE NOT EXISTS (
    SELECT 1 FROM calendario.membro_grupo
    WHERE fiel_id = '1f000000-0000-0000-0000-000000000022' AND organizacao_id = '00000000-0000-0000-0000-0000000002d1'
);

INSERT INTO calendario.dizimistas (
    id, fiel_id, unidade_territorial_id, codigo_dizimista, nome_para_intencao, data_aniversario_matrimonio,
    dia_preferencial, valor_compromisso, meio_preferencial, status, data_adesao,
    consentimento_aceito, consentimento_data_hora_utc, consentimento_versao,
    autorizar_intencao_aniversario, autorizar_participacao_sorteio, motivo_status,
    criado_em_utc, atualizado_em_utc, criado_por, atualizado_por
)
VALUES
    ('d1000000-0000-0000-0000-000000000001', '1f000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000100', 'DZ-0001', 'Maria Oliveira e Família', DATE '2010-05-15', 10, 200.00, 'PIX', 'ATIVO', (CURRENT_DATE - INTERVAL '14 months')::date, TRUE, CURRENT_TIMESTAMP, 'v1.0', TRUE, TRUE, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'),
    ('d1000000-0000-0000-0000-000000000002', '1f000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000100', 'DZ-0002', 'Maria do Conselho', NULL, 5, 150.00, 'TRANSFERENCIA', 'ATIVO', (CURRENT_DATE - INTERVAL '12 months')::date, TRUE, CURRENT_TIMESTAMP, 'v1.0', TRUE, TRUE, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'),
    ('d1000000-0000-0000-0000-000000000003', '1f000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000000100', 'DZ-0003', 'Lúcia de Oliveira', NULL, 15, 100.00, 'ENVELOPE', 'ATIVO', (CURRENT_DATE - INTERVAL '10 months')::date, TRUE, CURRENT_TIMESTAMP, 'v1.0', TRUE, FALSE, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'),
    ('d1000000-0000-0000-0000-000000000004', '1f000000-0000-0000-0000-000000000012', '00000000-0000-0000-0000-000000000100', 'DZ-0004', 'Pedro Finanças', DATE '2008-12-10', 20, 250.00, 'PIX', 'PAUSADO', (CURRENT_DATE - INTERVAL '18 months')::date, TRUE, CURRENT_TIMESTAMP, 'v1.0', FALSE, FALSE, 'Pausa temporária solicitada pelo fiel.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'),
    ('d1000000-0000-0000-0000-000000000005', '1f000000-0000-0000-0000-000000000015', '00000000-0000-0000-0000-000000000200', 'DZ-0005', 'Casal Gabriel e Família', DATE '2014-03-22', 10, 180.00, 'PIX', 'ATIVO', (CURRENT_DATE - INTERVAL '12 months')::date, TRUE, CURRENT_TIMESTAMP, 'v1.0', TRUE, TRUE, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'),
    ('d1000000-0000-0000-0000-000000000006', '1f000000-0000-0000-0000-000000000022', '00000000-0000-0000-0000-000000000200', 'DZ-0006', 'Paulo Dízimo e Esposa', DATE '2005-12-18', 8, 120.00, 'DINHEIRO', 'ATIVO', (CURRENT_DATE - INTERVAL '15 months')::date, TRUE, CURRENT_TIMESTAMP, 'v1.0', TRUE, TRUE, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'),
    ('d1000000-0000-0000-0000-000000000007', '1f000000-0000-0000-0000-000000000021', '00000000-0000-0000-0000-000000000200', 'DZ-0007', 'Marta Acolhida', NULL, 12, 80.00, 'ENVELOPE', 'ATIVO', (CURRENT_DATE - INTERVAL '9 months')::date, TRUE, CURRENT_TIMESTAMP, 'v1.0', TRUE, TRUE, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'),
    ('d1000000-0000-0000-0000-000000000008', '1f000000-0000-0000-0000-000000000025', '00000000-0000-0000-0000-000000000300', 'DZ-0008', 'Clara Fiel', NULL, 10, 140.00, 'PIX', 'ATIVO', (CURRENT_DATE - INTERVAL '11 months')::date, TRUE, CURRENT_TIMESTAMP, 'v1.0', TRUE, TRUE, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'),
    ('d1000000-0000-0000-0000-000000000009', '1f000000-0000-0000-0000-000000000014', '00000000-0000-0000-0000-000000000300', 'DZ-0009', 'Lúcia Fernandes', NULL, 18, 90.00, 'PIX', 'ATIVO', (CURRENT_DATE - INTERVAL '8 months')::date, TRUE, CURRENT_TIMESTAMP, 'v1.0', FALSE, TRUE, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'),
    ('d1000000-0000-0000-0000-000000000010', '1f000000-0000-0000-0000-000000000023', '00000000-0000-0000-0000-000000000300', 'DZ-0010', 'Teresa Social', NULL, 25, 110.00, 'DINHEIRO', 'ATIVO', (CURRENT_DATE - INTERVAL '10 months')::date, TRUE, CURRENT_TIMESTAMP, 'v1.0', TRUE, TRUE, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed')
ON CONFLICT (id) DO NOTHING;

-- Devoluções mensais (últimos 6 meses): DZ-0001/0002/0005/0006/0008 assíduos; DZ-0003/0009 sem devolução no mês atual; DZ-0007/0010 atenção pastoral (3+ meses)
INSERT INTO calendario.devolucoes_dizimo (
    id, dizimista_id, competencia, tipo_devolucao, valor, data_devolucao, meio_pagamento,
    unidade_territorial_id, numero_recibo, status, observacao_interna,
    criado_em_utc, atualizado_em_utc, criado_por, atualizado_por
)
SELECT
    ('d2000000-0000-0000-0000-' || LPAD((ROW_NUMBER() OVER (ORDER BY dz.codigo_dizimista, m.off))::text, 12, '0'))::uuid,
    dz.id,
    TO_CHAR((CURRENT_DATE - (m.off || ' months')::interval)::date, 'YYYY-MM'),
    'MENSAL',
    dz.valor_compromisso,
    (DATE_TRUNC('month', CURRENT_DATE - (m.off || ' months')::interval) + INTERVAL '9 days')::date,
    COALESCE(dz.meio_preferencial, 'PIX'),
    dz.unidade_territorial_id,
    'DZ-SEED-' || dz.codigo_dizimista || '-' || TO_CHAR((CURRENT_DATE - (m.off || ' months')::interval)::date, 'YYYYMM'),
    'CONFIRMADA',
    NULL,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP,
    'seed',
    'seed'
FROM calendario.dizimistas dz
CROSS JOIN (VALUES (0), (1), (2), (3), (4), (5)) AS m(off)
WHERE dz.codigo_dizimista IN ('DZ-0001', 'DZ-0002', 'DZ-0005', 'DZ-0006', 'DZ-0008')
   OR (dz.codigo_dizimista IN ('DZ-0003', 'DZ-0009') AND m.off BETWEEN 1 AND 5)
   OR (dz.codigo_dizimista IN ('DZ-0007', 'DZ-0010') AND m.off BETWEEN 4 AND 5)
ON CONFLICT (numero_recibo) DO NOTHING;

INSERT INTO calendario.sorteios_dizimo (
    id, competencia, unidade_territorial_id, descricao_presente, criterio_elegibilidade,
    excluir_ganhadores_meses, total_elegiveis, dizimista_ganhador_id, nome_ganhador_exibicao,
    status_entrega, data_entrega, entregue_por, observacao_entrega,
    realizado_em_utc, realizado_por, criado_em_utc, atualizado_em_utc, criado_por, atualizado_por
)
VALUES (
    'd3000000-0000-0000-0000-000000000001',
    TO_CHAR((CURRENT_DATE - INTERVAL '1 month')::date, 'YYYY-MM'),
    NULL,
    'Bíblia Ave-Maria Edição Pastoral',
    'COM_DEVOLUCAO_NA_COMPETENCIA',
    12,
    5,
    'd1000000-0000-0000-0000-000000000001',
    'Maria Oliveira e Família',
    'ENTREGUE',
    (CURRENT_DATE - INTERVAL '15 days')::date,
    'padre.pedro',
    'Entregue ao final da Santa Missa dominical.',
    CURRENT_TIMESTAMP - INTERVAL '20 days',
    'padre.pedro',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP,
    'seed',
    'seed'
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- MÓDULO CATEQUESE (SEED IDEMPOTENTE — TODOS OS CENÁRIOS)
-- ============================================================================

-- Fiéis menores e jovens para cenários de Infantil, Perseverança e Crisma (LGPD Art. 14)
INSERT INTO calendario.fieis (
    id, nome, data_nascimento, vocacao, ativo,
    termo_consentimento_aceito, data_hora_consentimento_utc, versao_termo_consentimento,
    uso_imagem_autorizado, permitir_divulgacao_aniversario,
    criado_em_utc, atualizado_em_utc, criado_por, atualizado_por, version
) VALUES
    ('1f000000-0000-0000-0000-000000000101', 'Miguel Andrade (Catequizando)', '2017-04-12', 'LEIGO', TRUE, TRUE, CURRENT_TIMESTAMP, 'v1.1', FALSE, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 0),
    ('1f000000-0000-0000-0000-000000000102', 'Sofia Ribeiro (Catequizanda)', '2016-09-03', 'LEIGO', TRUE, TRUE, CURRENT_TIMESTAMP, 'v1.1', FALSE, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 0),
    ('1f000000-0000-0000-0000-000000000103', 'Arthur Lima (Catequizando)', '2015-02-20', 'CATECUMENO', TRUE, TRUE, CURRENT_TIMESTAMP, 'v1.1', FALSE, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 0),
    ('1f000000-0000-0000-0000-000000000104', 'Helena Martins (Perseverança)', '2013-07-15', 'LEIGO', TRUE, TRUE, CURRENT_TIMESTAMP, 'v1.1', FALSE, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 0),
    ('1f000000-0000-0000-0000-000000000105', 'Gabriel Souza (Crismando)', '2011-01-28', 'LEIGO', TRUE, TRUE, CURRENT_TIMESTAMP, 'v1.1', FALSE, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 0),
    ('1f000000-0000-0000-0000-000000000106', 'Valentina Costa (Crismanda)', '2010-11-09', 'LEIGO', TRUE, TRUE, CURRENT_TIMESTAMP, 'v1.1', FALSE, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed', 0)
ON CONFLICT (id) DO NOTHING;

-- Vínculos adicionais na Pastoral da Catequese (um com Termo vigente, outro sem Termo para testes de bloqueio/alerta)
INSERT INTO calendario.membro_grupo (
    id, fiel_id, organizacao_id, tipo_organizacao, papel, igreja_vinculo_id, data_entrada, ativo,
    formacao_concluida_em, termo_protecao_menores_em, termo_protecao_menores_valido_ate,
    criado_em_utc, atualizado_em_utc, criado_por, atualizado_por
) VALUES
    ('c0500000-0000-0000-0000-000000000001', '1f000000-0000-0000-0000-000000000020', '00000000-0000-0000-0000-0000000000ee', 'PASTORAL', 'voluntario', '00000000-0000-0000-0000-000000000100', '2024-02-01', TRUE, '2024-06-15', '2026-01-10', '2028-06-30', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'),
    ('c0500000-0000-0000-0000-000000000002', '1f000000-0000-0000-0000-000000000021', '00000000-0000-0000-0000-0000000000ee', 'PASTORAL', 'voluntario', '00000000-0000-0000-0000-000000000200', '2025-03-01', TRUE, '2025-08-10', NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed')
ON CONFLICT (id) DO NOTHING;

-- Planos de Catequese (VIGENTE, RASCUNHO e ENCERRADO)
INSERT INTO calendario.planos_catequese (
    id, ano_referencia, unidade_territorial_id, titulo, diretriz_diocesana, objetivos_pastorais,
    plano_formacao_catequistas, plano_encontros_familias,
    idade_minima_infantil, idade_minima_crisma, idade_minima_adultos,
    status, homologado_por, homologado_em_utc, criado_por, atualizado_por
) VALUES
(
    'c1000000-0000-0000-0000-000000000001',
    2026,
    NULL,
    'Plano Paroquial de Catequese 2026',
    'Diretório Nacional de Catequese (CNBB Doc. 107) e Diretório para a Catequese (Vaticano 2020).',
    'Fortalecer a iniciação à vida cristã com acompanhamento próximo às famílias e integração litúrgica.',
    'Encontros mensais de espiritualidade, estudo bíblico e formação sobre proteção de menores (Cân. 780).',
    'Três encontros anuais com pais e responsáveis integrados ao ano litúrgico.',
    7, 14, 18,
    'VIGENTE',
    'padre.pedro',
    '2026-01-20T14:00:00Z',
    'seed', 'seed'
),
(
    'c1000000-0000-0000-0000-000000000002',
    2026,
    '00000000-0000-0000-0000-000000000200',
    'Plano Comunitário São José Allamano 2026',
    'Orientações da Região Episcopal e CNBB Doc. 107.',
    'Expandir a catequese infantil e a perseverança na comunidade com foco missionário.',
    'Formação bimestral em conjunto com a Matriz.',
    'Encontros trimestrais com as famílias após a Missa dominical.',
    7, 14, 18,
    'RASCUNHO',
    NULL,
    NULL,
    'seed', 'seed'
),
(
    'c1000000-0000-0000-0000-000000000003',
    2025,
    NULL,
    'Plano Paroquial de Catequese 2025',
    'Diretório Diocesano de Iniciação Cristã.',
    'Consolidar a transição para o itinerário de inspiração catecumenal.',
    'Ciclo de formação litúrgica e querigmática.',
    'Reuniões semestrais com pais e padrinhos.',
    7, 14, 18,
    'ENCERRADO',
    'padre.pedro',
    '2025-01-18T15:00:00Z',
    'seed', 'seed'
)
ON CONFLICT (id) DO NOTHING;

-- Itinerários Catequéticos (todas as 4 modalidades e ambos os modelos)
INSERT INTO calendario.itinerarios_catequeticos (
    id, codigo, nome, modalidade, modelo_itinerario, descricao, ativo, criado_por, atualizado_por
) VALUES
(
    'c2000000-0000-0000-0000-000000000001',
    'ITIN-INF-IVC-01',
    'Iniciação à Vida Cristã — Crianças (IVC/RICA)',
    'INFANTIL_EUCARISTIA',
    'IVC_RICA',
    'Itinerário de inspiração catecumenal para preparação à Primeira Eucaristia.',
    TRUE, 'seed', 'seed'
),
(
    'c2000000-0000-0000-0000-000000000002',
    'ITIN-ADU-PROPRIO-01',
    'Catequese de Adultos — Planejamento Paroquial',
    'ADULTOS_IVC',
    'PLANEJAMENTO_PROPRIO',
    'Percurso temático próprio para adultos em preparação aos sacramentos da iniciação.',
    TRUE, 'seed', 'seed'
),
(
    'c2000000-0000-0000-0000-000000000003',
    'ITIN-CRI-IVC-01',
    'Crisma de Jovens — Confirmados na Fé (IVC)',
    'CRISMA_JOVENS',
    'IVC_RICA',
    'Caminhada juvenil de amadurecimento na fé, oração, liturgia e missão comunitária.',
    TRUE, 'seed', 'seed'
),
(
    'c2000000-0000-0000-0000-000000000004',
    'ITIN-PER-PROPRIO-01',
    'Perseverança — Discípulos em Missão',
    'PERSEVERANCA',
    'PLANEJAMENTO_PROPRIO',
    'Planejamento próprio pós-Primeira Eucaristia para adolescentes até a preparação à Crisma.',
    TRUE, 'seed', 'seed'
)
ON CONFLICT (id) DO NOTHING;

-- Etapas dos Itinerários (6 etapas)
INSERT INTO calendario.etapas_itinerario (
    id, itinerario_id, ordem, nome, tempo_catecumenal, sacramentos_alvo, descricao, criado_por, atualizado_por
) VALUES
(
    'c2100000-0000-0000-0000-000000000001',
    'c2000000-0000-0000-0000-000000000001',
    1, 'Tempo do Catecumenato — Etapa 1', 'CATECUMENATO', 'PRIMEIRA_EUCARISTIA',
    'Aprofundamento bíblico, oração e vida comunitária.', 'seed', 'seed'
),
(
    'c2100000-0000-0000-0000-000000000002',
    'c2000000-0000-0000-0000-000000000002',
    1, 'Módulo Único — Fundamentos da Fé', NULL, 'BATISMO,PRIMEIRA_EUCARISTIA,CONFIRMACAO',
    'Planejamento próprio paroquial com base no Catecismo e na Sagrada Escritura.', 'seed', 'seed'
),
(
    'c2100000-0000-0000-0000-000000000003',
    'c2000000-0000-0000-0000-000000000001',
    2, 'Preparação Próxima à Eucaristia — Etapa 2', 'PURIFICACAO_ILUMINACAO', 'PRIMEIRA_EUCARISTIA',
    'Compreensão do mistério eucarístico, reconciliação e celebração comunitária.', 'seed', 'seed'
),
(
    'c2100000-0000-0000-0000-000000000004',
    'c2000000-0000-0000-0000-000000000003',
    1, 'Anúncio Querigmático e Vida de Oração', 'PRE_CATECUMENATO', 'CONFIRMACAO',
    'Encontro pessoal com Jesus Cristo e descoberta do Espírito Santo na vida jovem.', 'seed', 'seed'
),
(
    'c2100000-0000-0000-0000-000000000005',
    'c2000000-0000-0000-0000-000000000003',
    2, 'Dons do Espírito e Compromisso Missionário', 'CATECUMENATO', 'CONFIRMACAO',
    'Vivência sacramental, serviço comunitário e testemunho cristão.', 'seed', 'seed'
),
(
    'c2100000-0000-0000-0000-000000000006',
    'c2000000-0000-0000-0000-000000000004',
    1, 'Ciclo Anual — Amizade com Cristo', NULL, NULL,
    'Encontros bíblicos, dinâmicas e serviço litúrgico/caritativo.', 'seed', 'seed'
)
ON CONFLICT (id) DO NOTHING;

-- Conteúdos Planejados (12 encontros — enums válidos de TarefaCatequese)
INSERT INTO calendario.encontros_conteudo (
    id, etapa_id, ordem, tema, tempo_catecumenal, tarefa_catequese,
    referencia_biblica, objetivo_pastoral, atividade_familia, rito_sugerido, criado_por, atualizado_por
) VALUES
('c2200000-0000-0000-0000-000000000001', 'c2100000-0000-0000-0000-000000000001', 1, 'Acolhida: Jesus nos chama pelo nome', 'PRE_CATECUMENATO', 'CONHECIMENTO_FE', 'Jo 10, 14-16', 'Despertar o senso de pertença à comunidade e à amizade com Cristo.', 'Ler em família o Evangelho de João 10 e conversar sobre o batismo.', 'RITO_ADMISSAO', 'seed', 'seed'),
('c2200000-0000-0000-0000-000000000002', 'c2100000-0000-0000-0000-000000000001', 2, 'O Pai-Nosso: oração dos filhos de Deus', 'CATECUMENATO', 'ENSINAR_ORAR', 'Mt 6, 9-13', 'Introduzir a oração dominical na vida cotidiana da criança.', 'Rezar juntos o Pai-Nosso antes da refeição.', 'ENTREGA_PAI_NOSSO', 'seed', 'seed'),
('c2200000-0000-0000-0000-000000000003', 'c2100000-0000-0000-0000-000000000002', 1, 'Creio em Deus Pai, Filho e Espírito Santo', NULL, 'CONHECIMENTO_FE', 'CIC 185-197', 'Apresentar a profissão de fé cristã de forma acessível e vivencial.', 'Partilhar o testemunho pessoal de fé.', NULL, 'seed', 'seed'),
('c2200000-0000-0000-0000-000000000004', 'c2100000-0000-0000-0000-000000000001', 3, 'A Bíblia: carta de amor de Deus', 'CATECUMENATO', 'CONHECIMENTO_FE', 'Sl 119, 105', 'Ensinar o manuseio básico e a escuta orante da Palavra.', 'Separar um salmo para ler em família durante a semana.', NULL, 'seed', 'seed'),
('c2200000-0000-0000-0000-000000000005', 'c2100000-0000-0000-0000-000000000003', 1, 'A Ceia do Senhor: pão da vida', 'PURIFICACAO_ILUMINACAO', 'EDUCACAO_LITURGICA', 'Lc 22, 14-20', 'Conhecer as partes da Santa Missa e o valor da comunhão.', 'Participar da Missa dominical observando o ofertório e a consagração.', NULL, 'seed', 'seed'),
('c2200000-0000-0000-0000-000000000006', 'c2100000-0000-0000-0000-000000000003', 2, 'Perdão e misericórdia do Pai', 'PURIFICACAO_ILUMINACAO', 'FORMACAO_MORAL', 'Lc 15, 11-32', 'Compreender a conversão e preparar o coração para a celebração penitencial comunitária.', 'Conversar sobre gestos concretos de reconciliação em casa.', 'CELEBRACAO_PENITENCIA_COMUNITARIA', 'seed', 'seed'),
('c2200000-0000-0000-0000-000000000007', 'c2100000-0000-0000-0000-000000000002', 2, 'Os Sacramentos da Iniciação Cristã', NULL, 'EDUCACAO_LITURGICA', 'CIC 1212', 'Integrar Batismo, Confirmação e Eucaristia na caminhada adulta.', 'Trazer lembrança ou dados do próprio Batismo (se houver).', NULL, 'seed', 'seed'),
('c2200000-0000-0000-0000-000000000008', 'c2100000-0000-0000-0000-000000000004', 1, 'Quem é Jesus para mim hoje?', 'PRE_CATECUMENATO', 'CONHECIMENTO_FE', 'Mc 8, 27-29', 'Provocar adesão pessoal e consciente a Cristo na juventude.', 'Escrever em diário pessoal o que Jesus significa na própria história.', NULL, 'seed', 'seed'),
('c2200000-0000-0000-0000-000000000009', 'c2100000-0000-0000-0000-000000000004', 2, 'O Espírito Santo em Pentecostes', 'PRE_CATECUMENATO', 'EDUCACAO_LITURGICA', 'At 2, 1-13', 'Descobrir a ação do Espírito na Igreja nascente e hoje.', 'Rezar o Veni Creator Spiritus durante a semana.', NULL, 'seed', 'seed'),
('c2200000-0000-0000-0000-000000000010', 'c2100000-0000-0000-0000-000000000005', 1, 'Os sete dons do Espírito Santo', 'CATECUMENATO', 'FORMACAO_MORAL', 'Is 11, 2-3', 'Discernir escolhas éticas e vocacionais à luz dos dons.', 'Partilhar com o padrinho um dom que deseja cultivar.', 'ENTREGA_CREDO', 'seed', 'seed'),
('c2200000-0000-0000-0000-000000000011', 'c2100000-0000-0000-0000-000000000005', 2, 'Igreja em saída: missão e caridade', 'CATECUMENATO', 'INICIACAO_MISSAO', 'Mt 25, 31-40', 'Engajar os jovens em ações concretas junto aos mais necessitados.', 'Participar de uma ação solidária paroquial.', 'ENVIO_MISTAGOGICO', 'seed', 'seed'),
('c2200000-0000-0000-0000-000000000012', 'c2100000-0000-0000-0000-000000000006', 1, 'Servir na comunidade: dons e talentos', NULL, 'EDUCACAO_VIDA_COMUNITARIA', '1Cor 12, 4-11', 'Valorizar a participação contínua em pastorais e movimentos juvenis.', 'Conhecer uma pastoral da paróquia com a família.', NULL, 'seed', 'seed')
ON CONFLICT (id) DO NOTHING;

-- Materiais Impressos e Subsídios (6 itens)
INSERT INTO calendario.itinerario_materiais_didaticos (
    id, itinerario_id, etapa_id, titulo, editora, autor_organizador,
    edicao_isbn, tipo_material, observacao, criado_por, atualizado_por
) VALUES
('c2300000-0000-0000-0000-000000000001', 'c2000000-0000-0000-0000-000000000001', 'c2100000-0000-0000-0000-000000000001', 'Crescer em Comunhão — Etapa 1', 'Editora Vozes', 'Comissão Episcopal para a Animação Bíblico-Catequética', 'Edição Revisada', 'LIVRO_CATEQUIZANDO', 'Exemplar sugerido; paróquia assegura gratuidade aos que necessitarem (Cân. 848).', 'seed', 'seed'),
('c2300000-0000-0000-0000-000000000002', 'c2000000-0000-0000-0000-000000000002', 'c2100000-0000-0000-0000-000000000002', 'Confirmados na Fé', 'Editora Paulus', 'Equipe Catequética', 'Edição Pastoral', 'LIVRO_CATEQUIZANDO', 'Material impresso de apoio para os encontros de adultos.', 'seed', 'seed'),
('c2300000-0000-0000-0000-000000000003', 'c2000000-0000-0000-0000-000000000001', 'c2100000-0000-0000-0000-000000000001', 'Crescer em Comunhão — Livro do Catequista', 'Editora Vozes', 'Comissão Bíblico-Catequética', 'Ed. 2025', 'MANUAL_CATEQUISTA', 'Guia pedagógico para preparação dos encontros.', 'seed', 'seed'),
('c2300000-0000-0000-0000-000000000004', 'c2000000-0000-0000-0000-000000000003', 'c2100000-0000-0000-0000-000000000004', 'Confirmados na Fé — Crisma Jovem', 'Editora Paulus', 'Equipe Pastoral Juvenil', 'ISBN 978-85-349-0000-1', 'LIVRO_CATEQUIZANDO', 'Subsídio adotado para as turmas de Crisma.', 'seed', 'seed'),
('c2300000-0000-0000-0000-000000000005', 'c2000000-0000-0000-0000-000000000003', NULL, 'Bíblia Sagrada — Edição Pastoral', 'Editora Paulus', 'Equipe de Tradutores Paulus', 'Edição Bolso', 'BIBLIA_CATECISMO', 'Referência obrigatória nos encontros e celebrações.', 'seed', 'seed'),
('c2300000-0000-0000-0000-000000000006', 'c2000000-0000-0000-0000-000000000004', 'c2100000-0000-0000-0000-000000000006', 'Caminhando com Jesus — Apostila da Perseverança', 'Paróquia N. Sra. de Fátima', 'Pastoral da Catequese', '2026.1', 'APOSTILA_PAROQUIAL', 'Material gratuito preparado pela equipe paroquial.', 'seed', 'seed')
ON CONFLICT (id) DO NOTHING;

-- Ministros Catequistas Instituídos (2 com Termo vigente + 1 sem Termo para teste de bloqueio/alerta)
INSERT INTO calendario.ministros_catequistas (
    id, fiel_id, data_instituicao, diocese_instituicao, referencia_decreto,
    termo_protecao_menores_em, termo_protecao_menores_valido_ate, ativo, criado_por, atualizado_por
) VALUES
('c3000000-0000-0000-0000-000000000001', '1f000000-0000-0000-0000-000000000002', '2025-05-10', 'Diocese de São Paulo', 'Decreto nº 042/2025', '2026-01-15', '2028-01-15', TRUE, 'seed', 'seed'),
('c3000000-0000-0000-0000-000000000002', '1f000000-0000-0000-0000-000000000009', '2024-11-24', 'Diocese de São Paulo', 'Decreto nº 118/2024', '2026-02-01', '2028-02-01', TRUE, 'seed', 'seed'),
('c3000000-0000-0000-0000-000000000003', '1f000000-0000-0000-0000-000000000015', '2025-08-17', 'Diocese de São Paulo', 'Decreto nº 089/2025', NULL, NULL, TRUE, 'seed', 'seed')
ON CONFLICT (id) DO NOTHING;

-- Turmas de Catequese (6 turmas: todas as 4 modalidades, 2 sem itinerário vinculado, vários status)
INSERT INTO calendario.turmas_catequese (
    id, plano_catequese_id, itinerario_id, etapa_itinerario_id,
    unidade_territorial_id, organizacao_id, local_id, codigo, nome,
    modalidade, modelo_itinerario, dia_semana, horario_inicio, horario_fim,
    data_inicio, data_fim_prevista, capacidade_vagas, status, criado_por, atualizado_por
) VALUES
('c4000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'c2000000-0000-0000-0000-000000000001', 'c2100000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000100', '00000000-0000-0000-0000-0000000000ee', '00000000-0000-0000-0000-000000000003', 'CAT-INF-2026-A', 'Infantil Etapa 1 — Sábado Manhã', 'INFANTIL_EUCARISTIA', 'IVC_RICA', 'SABADO', '09:00:00', '10:30:00', '2026-03-07', '2026-11-28', 25, 'EM_ANDAMENTO', 'seed', 'seed'),
('c4000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000001', NULL, NULL, '00000000-0000-0000-0000-000000000100', '00000000-0000-0000-0000-0000000000ee', '00000000-0000-0000-0000-000000000003', 'CAT-ADU-2026-B', 'Adultos — Turma Noturna', 'ADULTOS_IVC', 'PLANEJAMENTO_PROPRIO', 'TERCA', '19:30:00', '21:00:00', '2026-04-07', '2026-12-08', 20, 'INSCRICOES_ABERTAS', 'seed', 'seed'),
('c4000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000001', 'c2000000-0000-0000-0000-000000000003', 'c2100000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000100', '00000000-0000-0000-0000-0000000000ee', '00000000-0000-0000-0000-000000000002', 'CAT-CRI-2026-A', 'Crisma de Jovens — Sábado Tarde', 'CRISMA_JOVENS', 'IVC_RICA', 'SABADO', '15:00:00', '16:30:00', '2026-03-14', '2026-11-14', 30, 'EM_ANDAMENTO', 'seed', 'seed'),
('c4000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000001', 'c2000000-0000-0000-0000-000000000004', 'c2100000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000200', '00000000-0000-0000-0000-0000000000ee', '00000000-0000-0000-0000-000000000005', 'CAT-PER-2026-A', 'Perseverança — São José Allamano', 'PERSEVERANCA', 'PLANEJAMENTO_PROPRIO', 'DOMINGO', '10:00:00', '11:30:00', '2026-04-12', '2026-11-29', 20, 'EM_ANDAMENTO', 'seed', 'seed'),
('c4000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000002', NULL, NULL, '00000000-0000-0000-0000-000000000300', '00000000-0000-0000-0000-0000000000ee', '00000000-0000-0000-0000-000000000006', 'CAT-INF-2026-C', 'Infantil — Comunidade Santo Agostinho', 'INFANTIL_EUCARISTIA', 'IVC_RICA', 'SABADO', '14:00:00', '15:30:00', '2026-08-01', '2027-06-26', 18, 'PLANEJADA', 'seed', 'seed'),
('c4000000-0000-0000-0000-000000000006', 'c1000000-0000-0000-0000-000000000003', 'c2000000-0000-0000-0000-000000000002', 'c2100000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000100', '00000000-0000-0000-0000-0000000000ee', '00000000-0000-0000-0000-000000000003', 'CAT-ADU-2025-A', 'Adultos — Turma 2025 (Concluída)', 'ADULTOS_IVC', 'PLANEJAMENTO_PROPRIO', 'QUINTA', '19:30:00', '21:00:00', '2025-03-06', '2025-11-27', 22, 'CONCLUIDA', 'seed', 'seed')
ON CONFLICT (id) DO NOTHING;

-- Catequistas Alocados (Ministros e Membros da Pastoral)
INSERT INTO calendario.turma_catequistas (
    id, turma_id, fiel_id, qualificacao, papel_na_turma, criado_por, atualizado_por
) VALUES
('c4100000-0000-0000-0000-000000000001', 'c4000000-0000-0000-0000-000000000001', '1f000000-0000-0000-0000-000000000002', 'MINISTRO_CATEQUISTA', 'CATEQUISTA', 'seed', 'seed'),
('c4100000-0000-0000-0000-000000000002', 'c4000000-0000-0000-0000-000000000001', '1f000000-0000-0000-0000-000000000020', 'MEMBRO_PASTORAL_CATEQUESE', 'AUXILIAR', 'seed', 'seed'),
('c4100000-0000-0000-0000-000000000003', 'c4000000-0000-0000-0000-000000000003', '1f000000-0000-0000-0000-000000000009', 'MINISTRO_CATEQUISTA', 'CATEQUISTA', 'seed', 'seed'),
('c4100000-0000-0000-0000-000000000004', 'c4000000-0000-0000-0000-000000000004', '1f000000-0000-0000-0000-000000000002', 'MINISTRO_CATEQUISTA', 'CATEQUISTA', 'seed', 'seed'),
('c4100000-0000-0000-0000-000000000005', 'c4000000-0000-0000-0000-000000000002', '1f000000-0000-0000-0000-000000000010', 'MEMBRO_PASTORAL_CATEQUESE', 'CATEQUISTA', 'seed', 'seed'),
('c4100000-0000-0000-0000-000000000006', 'c4000000-0000-0000-0000-000000000006', '1f000000-0000-0000-0000-000000000009', 'MINISTRO_CATEQUISTA', 'CATEQUISTA', 'seed', 'seed')
ON CONFLICT (id) DO NOTHING;

-- Inscrições (12 inscrições cobrindo todos os fluxos: Art. 14, admissão tardia, discernimento, catecúmeno, fila de espera, atenção pastoral)
INSERT INTO calendario.inscricoes_catequese (
    id, turma_id, catequizando_fiel_id, modalidade, unidade_territorial_id, data_inscricao,
    ja_batizado, ja_fez_primeira_eucaristia, ja_crismado, condicao_catecumenal,
    paroquia_batismo, diocese_batismo, livro_batismo, folha_batismo, termo_batismo,
    responsavel_nome, responsavel_cpf, parentesco_responsavel,
    consentimento_lgpd_aceito, consentimento_data_hora_utc,
    necessidade_adaptacao_pedagogica, observacao_acompanhamento,
    admissao_tardia, motivo_admissao_tardia, parecer_discernimento,
    discernimento_decidido_por, discernimento_decidido_em_utc,
    status, criado_por, atualizado_por
) VALUES
-- Adultos Turma Noturna (fiel 0010 vinculado a carlos.catequese p/ Minha Catequese)
('c5000000-0000-0000-0000-000000000001', 'c4000000-0000-0000-0000-000000000002', '1f000000-0000-0000-0000-000000000010', 'ADULTOS_IVC', '00000000-0000-0000-0000-000000000100', '2026-03-20', TRUE, FALSE, FALSE, 'BATIZADO_EM_INICIACAO', 'Paróquia Santa Cecília', 'Arquidiocese de São Paulo', '12', '44', '109', NULL, NULL, NULL, TRUE, CURRENT_TIMESTAMP, NULL, 'Participação acolhedora e comprometida.', FALSE, NULL, NULL, NULL, NULL, 'INSCRITA', 'seed', 'seed'),
-- Infantil A (EM_ANDAMENTO): 3 crianças regulares + 1 em discernimento tardio + 1 admissão tardia já acolhida
('c5000000-0000-0000-0000-000000000002', 'c4000000-0000-0000-0000-000000000001', '1f000000-0000-0000-0000-000000000101', 'INFANTIL_EUCARISTIA', '00000000-0000-0000-0000-000000000100', '2026-02-15', TRUE, FALSE, FALSE, 'BATIZADO_EM_INICIACAO', 'Matriz N. Sra. de Fátima', 'Diocese de São Paulo', '45', '18', '201', 'Mariana Andrade', '52998224725', 'MAE', TRUE, CURRENT_TIMESTAMP, NULL, 'Frequência excelente.', FALSE, NULL, NULL, NULL, NULL, 'EM_CAMINHADA', 'seed', 'seed'),
('c5000000-0000-0000-0000-000000000003', 'c4000000-0000-0000-0000-000000000001', '1f000000-0000-0000-0000-000000000102', 'INFANTIL_EUCARISTIA', '00000000-0000-0000-0000-000000000100', '2026-02-16', TRUE, FALSE, FALSE, 'BATIZADO_EM_INICIACAO', 'Matriz N. Sra. de Fátima', 'Diocese de São Paulo', '46', '07', '114', 'Roberto Ribeiro', '11144477735', 'PAI', TRUE, CURRENT_TIMESTAMP, 'Preferência por material com fonte ampliada e leitura guiada.', 'Acompanhamento pedagógico positivo com a família.', FALSE, NULL, NULL, NULL, NULL, 'PRONTO_CELEBRACAO', 'seed', 'seed'),
('c5000000-0000-0000-0000-000000000004', 'c4000000-0000-0000-0000-000000000001', '1f000000-0000-0000-0000-000000000103', 'INFANTIL_EUCARISTIA', '00000000-0000-0000-0000-000000000100', '2026-04-20', FALSE, FALSE, FALSE, 'CATECUMENO', NULL, NULL, NULL, NULL, NULL, 'Camila Lima', '52998224725', 'MAE', TRUE, CURRENT_TIMESTAMP, NULL, 'Aguardando conversa sobre batismo catecumenal antes da 1ª Eucaristia.', TRUE, 'Família mudou-se para o bairro em abril.', NULL, NULL, NULL, 'EM_DISCERNIMENTO_ADMISSAO_TARDIA', 'seed', 'seed'),
-- Admissão tardia já acolhida em Crisma
('c5000000-0000-0000-0000-000000000005', 'c4000000-0000-0000-0000-000000000003', '1f000000-0000-0000-0000-000000000105', 'CRISMA_JOVENS', '00000000-0000-0000-0000-000000000100', '2026-04-18', TRUE, TRUE, FALSE, 'BATIZADO_EM_INICIACAO', 'Paróquia São Pedro', 'Diocese de Santo Amaro', '30', '88', '402', 'Sônia Souza', '11144477735', 'MAE', TRUE, CURRENT_TIMESTAMP, NULL, 'Acolhido após encontro com catequistas e Pároco.', TRUE, 'Retorno à caminhada paroquial após mudança escolar.', 'Acolhido em consenso entre catequistas, coordenação, Pároco e família.', 'padre.pedro', '2026-04-22T18:00:00Z', 'EM_CAMINHADA', 'seed', 'seed'),
-- Crismanda pronta para celebração
('c5000000-0000-0000-0000-000000000006', 'c4000000-0000-0000-0000-000000000003', '1f000000-0000-0000-0000-000000000106', 'CRISMA_JOVENS', '00000000-0000-0000-0000-000000000100', '2026-02-20', TRUE, TRUE, FALSE, 'BATIZADO_EM_INICIACAO', 'Matriz N. Sra. de Fátima', 'Diocese de São Paulo', '22', '15', '088', 'Fernanda Costa', '52998224725', 'MAE', TRUE, CURRENT_TIMESTAMP, NULL, 'Engajada no grupo de jovens e liturgia.', FALSE, NULL, NULL, NULL, NULL, 'PRONTO_CELEBRACAO', 'seed', 'seed'),
-- Perseverança (PRORROGAR_CAMINHADA e EM_CAMINHADA)
('c5000000-0000-0000-0000-000000000007', 'c4000000-0000-0000-0000-000000000004', '1f000000-0000-0000-0000-000000000104', 'PERSEVERANCA', '00000000-0000-0000-0000-000000000200', '2026-03-10', TRUE, TRUE, FALSE, 'BATIZADO_EM_INICIACAO', 'Comunidade São José Allamano', 'Diocese de São Paulo', '18', '55', '310', 'Paulo Martins', '11144477735', 'PAI', TRUE, CURRENT_TIMESTAMP, NULL, 'Família solicitou acompanhar com diálogo próximo devido às faltas recentes.', FALSE, NULL, NULL, NULL, NULL, 'PRORROGAR_CAMINHADA', 'seed', 'seed'),
-- Segundo caso de EM_DISCERNIMENTO_ADMISSAO_TARDIA (Adultos/Crisma em turma iniciada)
('c5000000-0000-0000-0000-000000000008', 'c4000000-0000-0000-0000-000000000003', '1f000000-0000-0000-0000-000000000024', 'CRISMA_JOVENS', '00000000-0000-0000-0000-000000000200', '2026-05-05', TRUE, TRUE, FALSE, 'BATIZADO_EM_INICIACAO', 'Comunidade São José Allamano', 'Diocese de São Paulo', '11', '03', '027', NULL, NULL, NULL, TRUE, CURRENT_TIMESTAMP, NULL, NULL, TRUE, 'Horário de estágio liberou apenas em maio.', NULL, NULL, NULL, 'EM_DISCERNIMENTO_ADMISSAO_TARDIA', 'seed', 'seed'),
-- Fila de espera sem turma
('c5000000-0000-0000-0000-000000000009', NULL, '1f000000-0000-0000-0000-000000000025', 'ADULTOS_IVC', '00000000-0000-0000-0000-000000000300', '2026-05-12', FALSE, FALSE, FALSE, 'CATECUMENO', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, TRUE, CURRENT_TIMESTAMP, NULL, 'Aguardando abertura de turma noturna em Santo Agostinho.', FALSE, NULL, NULL, NULL, NULL, 'FILA_ESPERA', 'seed', 'seed'),
-- Adultos Turma Noturna (segunda inscrição — catecúmeno adulto)
('c5000000-0000-0000-0000-000000000010', 'c4000000-0000-0000-0000-000000000002', '1f000000-0000-0000-0000-000000000019', 'ADULTOS_IVC', '00000000-0000-0000-0000-000000000100', '2026-03-28', FALSE, FALSE, FALSE, 'CATECUMENO', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, TRUE, CURRENT_TIMESTAMP, NULL, 'Catecúmeno adulto interessado na iniciação completa.', FALSE, NULL, NULL, NULL, NULL, 'INSCRITA', 'seed', 'seed'),
-- Adultos Turma 2025 (CONCLUIDA)
('c5000000-0000-0000-0000-000000000011', 'c4000000-0000-0000-0000-000000000006', '1f000000-0000-0000-0000-000000000011', 'ADULTOS_IVC', '00000000-0000-0000-0000-000000000100', '2025-02-10', TRUE, TRUE, TRUE, 'BATIZADO_EM_INICIACAO', 'Matriz N. Sra. de Fátima', 'Diocese de São Paulo', '08', '21', '066', NULL, NULL, NULL, TRUE, CURRENT_TIMESTAMP, NULL, 'Concluiu com excelente participação.', FALSE, NULL, NULL, NULL, NULL, 'CONCLUIDA', 'seed', 'seed'),
-- Infantil em turma planejada Santo Agostinho
('c5000000-0000-0000-0000-000000000012', 'c4000000-0000-0000-0000-000000000005', '1f000000-0000-0000-0000-000000000023', 'ADULTOS_IVC', '00000000-0000-0000-0000-000000000300', '2026-06-01', TRUE, TRUE, FALSE, 'BATIZADO_EM_INICIACAO', 'Comunidade Santo Agostinho', 'Diocese de São Paulo', '14', '33', '092', NULL, NULL, NULL, TRUE, CURRENT_TIMESTAMP, NULL, NULL, FALSE, NULL, NULL, NULL, NULL, 'INSCRITA', 'seed', 'seed')
ON CONFLICT (id) DO NOTHING;

-- Eventos correspondentes no Calendário oficial (para encontros e celebrações vinculadas)
INSERT INTO calendario.eventos (
    id, titulo, descricao, organizacao_responsavel_id, inicio_utc, fim_utc, status,
    categoria, local_id, nivel_prioridade, autorizado_pelo_cpp, ano_liturgico_ref, igreja_vinculo_id,
    tipo_horario, formato, criado_por, atualizado_por, version
) VALUES
('c4400000-0000-0000-0000-000000000001', 'Encontro 1 — Acolhida (CAT-INF-2026-A)', 'Abertura da caminhada com crianças e pais.', '00000000-0000-0000-0000-0000000000ee', '2026-03-07T12:00:00Z', '2026-03-07T13:30:00Z', 'CONFIRMADO', 'FORMATIVO', '00000000-0000-0000-0000-000000000003', 3, TRUE, 2026, '00000000-0000-0000-0000-000000000100', 'PERSONALIZADO', 'PRESENCIAL', 'seed', 'seed', 0),
('c4400000-0000-0000-0000-000000000002', 'Encontro 2 — O Pai-Nosso (CAT-INF-2026-A)', 'Oração dominical e vivência familiar.', '00000000-0000-0000-0000-0000000000ee', '2026-03-14T12:00:00Z', '2026-03-14T13:30:00Z', 'CONFIRMADO', 'FORMATIVO', '00000000-0000-0000-0000-000000000003', 3, TRUE, 2026, '00000000-0000-0000-0000-000000000100', 'PERSONALIZADO', 'PRESENCIAL', 'seed', 'seed', 0),
('c4400000-0000-0000-0000-000000000003', 'Encontro 3 — A Bíblia (CAT-INF-2026-A)', 'Escuta orante da Palavra de Deus.', '00000000-0000-0000-0000-0000000000ee', '2026-03-21T12:00:00Z', '2026-03-21T13:30:00Z', 'CONFIRMADO', 'FORMATIVO', '00000000-0000-0000-0000-000000000003', 3, TRUE, 2026, '00000000-0000-0000-0000-000000000100', 'PERSONALIZADO', 'PRESENCIAL', 'seed', 'seed', 0),
('c4400000-0000-0000-0000-000000000004', 'Encontro com Famílias — Catequese Infantil', 'Integração trimestral com pais e responsáveis.', '00000000-0000-0000-0000-0000000000ee', '2026-07-11T12:00:00Z', '2026-07-11T14:00:00Z', 'CONFIRMADO', 'FORMATIVO', '00000000-0000-0000-0000-000000000002', 3, TRUE, 2026, '00000000-0000-0000-0000-000000000100', 'PERSONALIZADO', 'PRESENCIAL', 'seed', 'seed', 0),
('c4400000-0000-0000-0000-000000000005', 'Retiro Juvenil da Crisma 2026', 'Dia de espiritualidade e preparação próxima à Crisma.', '00000000-0000-0000-0000-0000000000ee', '2026-08-22T11:30:00Z', '2026-08-22T20:00:00Z', 'CONFIRMADO', 'FORMATIVO', '00000000-0000-0000-0000-000000000002', 3, TRUE, 2026, '00000000-0000-0000-0000-000000000100', 'DIA_INTEIRO', 'PRESENCIAL', 'seed', 'seed', 0),
('c4400000-0000-0000-0000-000000000006', 'Celebração de 1ª Eucaristia — Turma A', 'Missa solene com crianças e famílias.', '00000000-0000-0000-0000-0000000000ee', '2026-10-18T13:00:00Z', '2026-10-18T14:45:00Z', 'CONFIRMADO', 'SACRAMENTAL', '00000000-0000-0000-0000-000000000001', 2, TRUE, 2026, '00000000-0000-0000-0000-000000000100', 'PERSONALIZADO', 'PRESENCIAL', 'seed', 'seed', 0),
('c4400000-0000-0000-0000-000000000007', 'Batismo Catecumenal — Iniciação Cristã', 'Celebração batismal dos catecúmenos preparados.', '00000000-0000-0000-0000-0000000000ee', '2026-09-12T13:00:00Z', '2026-09-12T14:30:00Z', 'CONFIRMADO', 'SACRAMENTAL', '00000000-0000-0000-0000-000000000001', 2, TRUE, 2026, '00000000-0000-0000-0000-000000000100', 'PERSONALIZADO', 'PRESENCIAL', 'seed', 'seed', 0),
('c4400000-0000-0000-0000-000000000008', 'Missa de Confirmação (Crisma) 2026', 'Celebração diocesana da Crisma na Matriz.', '00000000-0000-0000-0000-0000000000ee', '2026-11-15T22:00:00Z', '2026-11-15T23:45:00Z', 'CONFIRMADO', 'SACRAMENTAL', '00000000-0000-0000-0000-000000000001', 2, TRUE, 2026, '00000000-0000-0000-0000-000000000100', 'PERSONALIZADO', 'PRESENCIAL', 'seed', 'seed', 0),
('c4400000-0000-0000-0000-000000000009', 'Rito de Entrega do Credo — Crisma', 'Rito catecumenal celebrado durante a Missa juvenil.', '00000000-0000-0000-0000-0000000000ee', '2026-05-16T22:00:00Z', '2026-05-16T23:15:00Z', 'CONFIRMADO', 'SACRAMENTAL', '00000000-0000-0000-0000-000000000001', 2, TRUE, 2026, '00000000-0000-0000-0000-000000000100', 'PERSONALIZADO', 'PRESENCIAL', 'seed', 'seed', 0)
ON CONFLICT (id) DO NOTHING;

-- Agenda Vinculada das Turmas (8 itens cobrindo tipos e status)
INSERT INTO calendario.encontros_turma (
    id, turma_id, tipo_evento_turma, titulo, descricao,
    data_hora_inicio_utc, data_hora_fim_utc, local_id, ativo_ids_json,
    evento_calendario_id, encontro_conteudo_id, status, criado_por, atualizado_por
) VALUES
('c4200000-0000-0000-0000-000000000001', 'c4000000-0000-0000-0000-000000000001', 'ENCONTRO_REGULAR', 'Encontro 1 — Acolhida', 'Abertura da caminhada com crianças e pais.', '2026-03-07T12:00:00Z', '2026-03-07T13:30:00Z', '00000000-0000-0000-0000-000000000003', NULL, 'c4400000-0000-0000-0000-000000000001', 'c2200000-0000-0000-0000-000000000001', 'REALIZADO', 'seed', 'seed'),
('c4200000-0000-0000-0000-000000000002', 'c4000000-0000-0000-0000-000000000001', 'ENCONTRO_REGULAR', 'Encontro 2 — O Pai-Nosso', 'Vivência da oração dominical.', '2026-03-14T12:00:00Z', '2026-03-14T13:30:00Z', '00000000-0000-0000-0000-000000000003', NULL, 'c4400000-0000-0000-0000-000000000002', 'c2200000-0000-0000-0000-000000000002', 'REALIZADO', 'seed', 'seed'),
('c4200000-0000-0000-0000-000000000003', 'c4000000-0000-0000-0000-000000000001', 'ENCONTRO_REGULAR', 'Encontro 3 — A Bíblia', 'Introdução à leitura orante.', '2026-03-21T12:00:00Z', '2026-03-21T13:30:00Z', '00000000-0000-0000-0000-000000000003', NULL, 'c4400000-0000-0000-0000-000000000003', 'c2200000-0000-0000-0000-000000000004', 'REALIZADO', 'seed', 'seed'),
('c4200000-0000-0000-0000-000000000004', 'c4000000-0000-0000-0000-000000000001', 'ENCONTRO_FAMILIAS', 'Encontro com Famílias — 2º Trimestre', 'Partilha e oração com pais e responsáveis.', '2026-07-11T12:00:00Z', '2026-07-11T14:00:00Z', '00000000-0000-0000-0000-000000000002', '["80000000-0000-0000-0000-000000000001"]', 'c4400000-0000-0000-0000-000000000004', NULL, 'AGENDADO', 'seed', 'seed'),
('c4200000-0000-0000-0000-000000000005', 'c4000000-0000-0000-0000-000000000003', 'RETIRO', 'Retiro Juvenil da Crisma', 'Retiro anual com projetor e som.', '2026-08-22T11:30:00Z', '2026-08-22T20:00:00Z', '00000000-0000-0000-0000-000000000002', '["80000000-0000-0000-0000-000000000001","80000000-0000-0000-0000-000000000002"]', 'c4400000-0000-0000-0000-000000000005', 'c2200000-0000-0000-0000-000000000011', 'AGENDADO', 'seed', 'seed'),
('c4200000-0000-0000-0000-000000000006', 'c4000000-0000-0000-0000-000000000003', 'EVENTO_EXTRA', 'Tarde de Ação Solidária (Cancelada)', 'Adiada devido ao feriado municipal.', '2026-04-25T17:00:00Z', '2026-04-25T19:30:00Z', '00000000-0000-0000-0000-000000000002', NULL, NULL, NULL, 'CANCELADO', 'seed', 'seed'),
('c4200000-0000-0000-0000-000000000007', 'c4000000-0000-0000-0000-000000000002', 'ENCONTRO_REGULAR', 'Encontro Inicial — Adultos Turma Noturna', 'Acolhida e apresentação do percurso próprio.', '2026-07-07T22:30:00Z', '2026-07-08T00:00:00Z', '00000000-0000-0000-0000-000000000003', NULL, NULL, NULL, 'AGENDADO', 'seed', 'seed'),
('c4200000-0000-0000-0000-000000000008', 'c4000000-0000-0000-0000-000000000004', 'ENCONTRO_REGULAR', 'Encontro 1 — Servir na Comunidade', 'Partilha de dons e talentos.', '2026-04-12T13:00:00Z', '2026-04-12T14:30:00Z', '00000000-0000-0000-0000-000000000005', NULL, NULL, 'c2200000-0000-0000-0000-000000000012', 'REALIZADO', 'seed', 'seed')
ON CONFLICT (id) DO NOTHING;

-- Diário de Bordo (6 entradas usando statusCobertura correto: TRABALHADO/ADAPTADO/DISPENSADO)
INSERT INTO calendario.diario_bordo_catequese (
    id, turma_id, encontro_turma_id, data_atividade, titulo_atividade,
    resumo_atividades, materiais_utilizados, encaminhamentos_proximo_encontro,
    observacoes_pastorais, conteudos_trabalhados_json, criado_por, atualizado_por
) VALUES
('c4300000-0000-0000-0000-000000000001', 'c4000000-0000-0000-0000-000000000001', 'c4200000-0000-0000-0000-000000000001', '2026-03-07', 'Acolhida e apresentação da turma', 'Dinâmica de nomes, oração inicial e apresentação do percurso do ano.', 'Crescer em Comunhão — Etapa 1 (Editora Vozes)', 'Trazer a Bíblia e conversar em família sobre o dia do batismo.', 'Turma muito acolhedora e participativa.', '[{"encontroConteudoId":"c2200000-0000-0000-0000-000000000001","statusCobertura":"TRABALHADO"}]', 'seed', 'seed'),
('c4300000-0000-0000-0000-000000000002', 'c4000000-0000-0000-0000-000000000001', 'c4200000-0000-0000-0000-000000000002', '2026-03-14', 'O Pai-Nosso com gestos e música', 'Adaptação lúdica da oração dominical e momento de silêncio orante.', 'Crescer em Comunhão — Etapa 1 + violão', 'Rezar o Pai-Nosso em casa durante a semana.', NULL, '[{"encontroConteudoId":"c2200000-0000-0000-0000-000000000002","statusCobertura":"ADAPTADO","nota":"Adaptado com teatro infantil"}]', 'seed', 'seed'),
('c4300000-0000-0000-0000-000000000003', 'c4000000-0000-0000-0000-000000000001', 'c4200000-0000-0000-0000-000000000003', '2026-03-21', 'Conhecendo a Bíblia Sagrada', 'Oficina prática de localização de livros, capítulos e versículos.', 'Bíblia Pastoral (Editora Paulus)', 'Ler Salmo 23 em família.', NULL, '[{"encontroConteudoId":"c2200000-0000-0000-0000-000000000004","statusCobertura":"TRABALHADO"}]', 'seed', 'seed'),
('c4300000-0000-0000-0000-000000000004', 'c4000000-0000-0000-0000-000000000004', 'c4200000-0000-0000-0000-000000000008', '2026-04-12', 'Encontro 1 — Dons e Serviço', 'Dinâmica de integração comunitária e visita guiada ao altar.', 'Caminhando com Jesus — Apostila da Perseverança', 'Conversar em casa sobre dons e serviço.', NULL, '[{"encontroConteudoId":"c2200000-0000-0000-0000-000000000012","statusCobertura":"TRABALHADO"}]', 'seed', 'seed'),
('c4300000-0000-0000-0000-000000000005', 'c4000000-0000-0000-0000-000000000004', NULL, '2026-04-19', 'Atividade avulsa — Preparação de cantos', 'Ensaio de cantos litúrgicos para a Missa da comunidade.', 'Folheto de cantos', NULL, NULL, NULL, 'seed', 'seed'),
('c4300000-0000-0000-0000-000000000006', 'c4000000-0000-0000-0000-000000000004', NULL, '2026-04-26', 'Partilha do Evangelho do Bom Pastor', 'Leitura orante e desenho coletivo sobre cuidado com o próximo.', 'Caminhando com Jesus — Apostila da Perseverança', NULL, 'Acompanhar com carinho a família da Helena devido às ausências consecutivas.', NULL, 'seed', 'seed')
ON CONFLICT (id) DO NOTHING;

-- Chamadas de Presença (gera 100%, falta justificada e alerta de 3 ausências seguidas na Perseverança)
INSERT INTO calendario.presencas_encontro (
    id, diario_bordo_id, inscricao_id, status_presenca, criado_por, atualizado_por
) VALUES
-- Infantil A: Miguel (100%: 3P) e Sofia (100% efetivo: 2P + 1J)
('c4500000-0000-0000-0000-000000000001', 'c4300000-0000-0000-0000-000000000001', 'c5000000-0000-0000-0000-000000000002', 'PRESENTE', 'seed', 'seed'),
('c4500000-0000-0000-0000-000000000002', 'c4300000-0000-0000-0000-000000000002', 'c5000000-0000-0000-0000-000000000002', 'PRESENTE', 'seed', 'seed'),
('c4500000-0000-0000-0000-000000000003', 'c4300000-0000-0000-0000-000000000003', 'c5000000-0000-0000-0000-000000000002', 'PRESENTE', 'seed', 'seed'),
('c4500000-0000-0000-0000-000000000004', 'c4300000-0000-0000-0000-000000000001', 'c5000000-0000-0000-0000-000000000003', 'PRESENTE', 'seed', 'seed'),
('c4500000-0000-0000-0000-000000000005', 'c4300000-0000-0000-0000-000000000002', 'c5000000-0000-0000-0000-000000000003', 'JUSTIFICADA', 'seed', 'seed'),
('c4500000-0000-0000-0000-000000000006', 'c4300000-0000-0000-0000-000000000003', 'c5000000-0000-0000-0000-000000000003', 'PRESENTE', 'seed', 'seed'),
-- Perseverança: Helena com 3 ausências consecutivas (dispara indicador não-punitivo de Atenção pastoral)
('c4500000-0000-0000-0000-000000000007', 'c4300000-0000-0000-0000-000000000004', 'c5000000-0000-0000-0000-000000000007', 'AUSENTE', 'seed', 'seed'),
('c4500000-0000-0000-0000-000000000008', 'c4300000-0000-0000-0000-000000000005', 'c5000000-0000-0000-0000-000000000007', 'AUSENTE', 'seed', 'seed'),
('c4500000-0000-0000-0000-000000000009', 'c4300000-0000-0000-0000-000000000006', 'c5000000-0000-0000-0000-000000000007', 'AUSENTE', 'seed', 'seed')
ON CONFLICT (id) DO NOTHING;

-- Celebrações e Ritos Catecumenais (4 agendamentos com eventos no Calendário)
INSERT INTO calendario.agendamentos_celebracao_catequese (
    id, turma_id, tipo_celebracao, titulo, data_hora_inicio_utc, data_hora_fim_utc,
    unidade_territorial_id, local_id, ativo_ids_json, ministro_clerigo_id,
    evento_calendario_id, observacoes_liturgicas, status, criado_por, atualizado_por
) VALUES
('c6000000-0000-0000-0000-000000000001', 'c4000000-0000-0000-0000-000000000001', 'PRIMEIRA_EUCARISTIA', 'Celebração de 1ª Eucaristia — Turma A', '2026-10-18T13:00:00Z', '2026-10-18T14:45:00Z', '00000000-0000-0000-0000-000000000100', '00000000-0000-0000-0000-000000000001', NULL, '1c000000-0000-0000-0000-000000000001', 'c4400000-0000-0000-0000-000000000006', 'Ensaio com as crianças e pais na véspera às 15h.', 'CONFIRMADA', 'seed', 'seed'),
('c6000000-0000-0000-0000-000000000002', 'c4000000-0000-0000-0000-000000000001', 'BATISMO', 'Batismo Catecumenal — Iniciação Cristã', '2026-09-12T13:00:00Z', '2026-09-12T14:30:00Z', '00000000-0000-0000-0000-000000000100', '00000000-0000-0000-0000-000000000001', NULL, '1c000000-0000-0000-0000-000000000001', 'c4400000-0000-0000-0000-000000000007', 'Elegível para geração assistida de rascunhos (DRAFT) no livro de Batismo.', 'PLANEJADA', 'seed', 'seed'),
('c6000000-0000-0000-0000-000000000003', 'c4000000-0000-0000-0000-000000000003', 'CONFIRMACAO', 'Missa de Confirmação (Crisma) 2026', '2026-11-15T22:00:00Z', '2026-11-15T23:45:00Z', '00000000-0000-0000-0000-000000000100', '00000000-0000-0000-0000-000000000001', '["80000000-0000-0000-0000-000000000002"]', '1c000000-0000-0000-0000-000000000001', 'c4400000-0000-0000-0000-000000000008', 'Elegível para geração assistida de rascunhos (DRAFT) no livro de Confirmação.', 'CONFIRMADA', 'seed', 'seed'),
('c6000000-0000-0000-0000-000000000004', 'c4000000-0000-0000-0000-000000000003', 'ENTREGA_CREDO', 'Rito de Entrega do Credo — Crisma', '2026-05-16T22:00:00Z', '2026-05-16T23:15:00Z', '00000000-0000-0000-0000-000000000100', '00000000-0000-0000-0000-000000000001', NULL, '1c000000-0000-0000-0000-000000000006', 'c4400000-0000-0000-0000-000000000009', 'Rito celebrado com grande participação dos padrinhos.', 'REALIZADA', 'seed', 'seed')
ON CONFLICT (id) DO NOTHING;

-- Participantes das Celebrações
INSERT INTO calendario.participantes_celebracao_catequese (
    id, agendamento_id, inscricao_id, padrinho_nome, padrinho_confirmado,
    presente_na_celebracao, assento_sacramental_id, criado_por, atualizado_por
) VALUES
('c6100000-0000-0000-0000-000000000001', 'c6000000-0000-0000-0000-000000000001', 'c5000000-0000-0000-0000-000000000002', NULL, FALSE, FALSE, NULL, 'seed', 'seed'),
('c6100000-0000-0000-0000-000000000002', 'c6000000-0000-0000-0000-000000000001', 'c5000000-0000-0000-0000-000000000003', NULL, FALSE, FALSE, NULL, 'seed', 'seed'),
('c6100000-0000-0000-0000-000000000003', 'c6000000-0000-0000-0000-000000000002', 'c5000000-0000-0000-0000-000000000004', 'Eduardo Santos', TRUE, FALSE, NULL, 'seed', 'seed'),
('c6100000-0000-0000-0000-000000000004', 'c6000000-0000-0000-0000-000000000002', 'c5000000-0000-0000-0000-000000000010', 'Beatriz Ferreira', TRUE, FALSE, NULL, 'seed', 'seed'),
('c6100000-0000-0000-0000-000000000005', 'c6000000-0000-0000-0000-000000000003', 'c5000000-0000-0000-0000-000000000005', 'Marcos Almeida', TRUE, FALSE, NULL, 'seed', 'seed'),
('c6100000-0000-0000-0000-000000000006', 'c6000000-0000-0000-0000-000000000003', 'c5000000-0000-0000-0000-000000000006', 'Patrícia Gomes', TRUE, FALSE, NULL, 'seed', 'seed'),
('c6100000-0000-0000-0000-000000000007', 'c6000000-0000-0000-0000-000000000004', 'c5000000-0000-0000-0000-000000000006', 'Patrícia Gomes', TRUE, TRUE, NULL, 'seed', 'seed')
ON CONFLICT (id) DO NOTHING;
