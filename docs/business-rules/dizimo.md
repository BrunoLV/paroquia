# Regras de Negócio e Governança: Dízimo (`dizimo`)

O módulo de **Dízimo** gerencia o cadastro pastoral de dizimistas, o registro imutável de devoluções voluntárias, o acompanhamento fraterno de assiduidade, a lista litúrgica de aniversariantes do mês, os sorteios mensais de lembranças comunitárias e os relatórios sintético e gerencial da Paróquia.

---

## 1. Visão Geral e Propósito
Organizar a partilha sistemática e voluntária dos bens em espírito de gratidão, fraternidade e corresponsabilidade comunitária, em estrita conformidade com:
- **Código de Direito Canônico (CIC 1983):** Cân. 222, 532, 537, 848, 1260–1267, 1284 e 1287 §2;
- **CNBB Doc. 106:** *O Dízimo na Comunidade de Fé: Orientações e Propostas*;
- **LGPD (Lei 13.709/2018):** Arts. 6º, 11 (I), 16 e 18.

---

## 2. Agregados, Entidades e Value Objects Principais

- **`Dizimista` (Raiz de Agregado):** Cadastro pastoral vinculado por `fielId` (sem duplicar CPF, RG ou endereço já cifrados no módulo `fiel`). Possui:
  - `codigoDizimista`: código institucional único sequencial (`DZ-0001`).
  - `unidadeTerritorialId`: Matriz ou Comunidade de acolhida pastoral (referência territorial; não representa caixa independente).
  - `nomeParaIntencao`: nome ou identificação de casal opcional para citação nas intenções da Missa e em sorteios.
  - `dataAniversarioMatrimonio`: data opcional de matrimônio para intenções mensais.
  - `diaPreferencial` (`1` a `28`), `valorCompromisso` (opcional, referencial e voluntário) e `meioPreferencial`.
  - `status`: `ATIVO`, `PAUSADO` ou `ENCERRADO` (com `motivoStatus` opcional).
  - `consentimento` (`ConsentimentoDizimo`): confirmação obrigatória de consentimento específico LGPD Art. 11, I, com data/hora UTC e versão do termo (`v1.0`).
  - `autorizarIntencaoAniversario` e `autorizarParticipacaoSorteio`: opt-ins específicos independentes.
- **`DevolucaoDizimo` (Raiz de Agregado):** Lançamento contábil imutável de devolução voluntária:
  - `competencia` (`AAAA-MM`), `tipoDevolucao` (`MENSAL`, `DECIMO_TERCEIRO`, `OFERTA_EXTRA`), `valor` (`DECIMAL(19,2)`, estritamente positivo), `dataDevolucao`, `meioPagamento` (`PIX`, `DINHEIRO`, `TRANSFERENCIA`, `CARTAO_DEBITO`, `CHEQUE`, `ENVELOPE`), `unidadeTerritorialId`, `numeroRecibo` (`DZ-AAAA-NNNNNN`).
  - `status`: `CONFIRMADA` ou `ESTORNADA` (com `motivoEstorno`, `estornadoEmUtc` e `estornadoPor`).
- **`SorteioDizimo` (Raiz de Agregado):** Registro auditável de sorteio mensal de lembrança comunitária:
  - `competencia`, `unidadeTerritorialId` (nulo para toda a paróquia), `descricaoPresente`, `criterioElegibilidade`, `excluirGanhadoresMeses`, `totalElegiveis`, `dizimistaGanhadorId`, `nomeGanhadorExibicao`, `statusEntrega` (`PENDENTE_ENTREGA` ou `ENTREGUE`), `dataEntrega`, `entreguePor`, `observacaoEntrega`, `realizadoEmUtc` e `realizadoPor`.

---

## 3. Regras de Negócio Invariantes

### RN-DIZ-01: Natureza Estritamente Voluntária (CNBB Doc. 106)
- O dízimo é expressão livre de gratidão e corresponsabilidade; não constitui dívida civil nem obrigação financeira exigível.
- O sistema jamais calcula juros, multas, encargos, saldo devedor ou utiliza os termos *"inadimplente"*, *"devedor"*, *"atraso"* ou *"cobrança"*.

### RN-DIZ-02: Autonomia dos Sacramentos e Intenções (Cân. 848 e 1264)
- A situação ou assiduidade do dizimista jamais bloqueia, condiciona ou é exibida nos fluxos de Sacramentos, certidões, idoneidade pastoral ou marcação de intenções de Missa.

### RN-DIZ-03: Unidade do Caixa Paroquial (Cân. 532 e 537)
- A `unidadeTerritorialId` identifica a comunidade de acolhida para acompanhamento pastoral e consolidação estatística; todas as devoluções integram o caixa único da paróquia.

### RN-DIZ-04: Imutabilidade Contábil e Estorno Auditado (Cân. 1284)
- Devoluções de dízimo não sofrem exclusão física (`DELETE`).
- Correções ocorrem exclusivamente por estorno formal com justificativa obrigatória (`motivo`) e registro em `AuditoriaPort`.
- **Alçada de estorno:** `PAROCO` e `BISPO_DIOCESANO` podem estornar devoluções de qualquer competência; `SECRETARIA_PAROQUIAL` pode estornar exclusivamente devoluções da **competência corrente**.

### RN-DIZ-05: Política de Assiduidade (`AssiduidadeDizimistaPolicy`)
- Considera exclusivamente devoluções `MENSAL` com status `CONFIRMADA` nos últimos 6 meses elegíveis a partir da `dataAdesao` (mantendo grade histórica de 12 meses).
- Classificação pastoral:
  - `NOVO`: adesão na competência de referência ou futura;
  - `ASSIDUO`: 80% ou mais dos meses elegíveis com devolução confirmada;
  - `IRREGULAR`: entre 40% e 79%;
  - `SEM_DEVOLUCAO_RECENTE`: abaixo de 40% ou 3 ou mais meses consecutivos sem devolução (sinalizado como *atenção pastoral* para acolhida fraterna).

### RN-DIZ-06: Consentimento Específico e Anonimização Reativa (LGPD Arts. 11 e 16)
- O cadastro de dizimista exige `consentimentoAceito = true` com registro de data/hora UTC e versão do termo.
- Ao receber `FielAnonimizadoEvent`, o módulo encerra e anonimiza o registro de `Dizimista` e o `nomeGanhadorExibicao` nos sorteios vinculados, preservando os lançamentos contábeis de devolução de forma anônima (Cân. 1284).
- O módulo integra a portabilidade de dados do titular (`GET /api/v1/meu-perfil/portabilidade`) sob a chave `dizimo`.

### RN-DIZ-07: Aniversariantes do Mês com Duplo Opt-in
- A lista litúrgica de aniversariantes (natalício e matrimônio) exige duplo consentimento ativo: `Dizimista.autorizarIntencaoAniversario = true` e `Fiel.permitirDivulgacaoAniversario = true`.
- O contrato expõe exclusivamente `dia`, `mes`, `nomeExibicao`, `tipoAniversario` e `unidadeNome`; jamais expõe ano de nascimento, idade, CPF ou valores financeiros.

### RN-DIZ-08: Sorteio Mensal Auditável (`ElegibilidadeSorteioPolicy`)
- Os sorteios utilizam `java.security.SecureRandom` exclusivamente entre dizimistas `ATIVO` com `autorizarParticipacaoSorteio = true`.
- Critério padrão: `COM_DEVOLUCAO_NA_COMPETENCIA` (selecionável com `TODOS_ATIVOS_AUTORIZADOS`).
- A janela padrão de rodízio é de `12` meses (`excluirGanhadoresMeses`), evitando repetição recente de ganhadores.
- O resultado é gravado com o total de elegíveis na urna, auditoria completa e controle de entrega (`PENDENTE_ENTREGA` → `ENTREGUE`).

### RN-DIZ-09: Relatórios Oficiais (Sintético vs. Gerencial)
- **Relatório Sintético (Cân. 1287 §2):** 100% agregado e anônimo (evolução mensal, totais por tipo, meio e comunidade, contribuintes únicos e ticket médio), destinado à prestação de contas comunitária.
- **Relatório Gerencial (Cân. 537 / LGPD):** restrito exclusivamente a `PAROCO`, `BISPO_DIOCESANO`, `SECRETARIA_PAROQUIAL` e `MEMBRO_CONSELHO_ECONOMICO` (CAEP). Toda leitura é auditada e a exportação carrega o carimbo *"USO INTERNO RESTRITO — LGPD / CAEP"*.

---

## 4. Fluxos Operacionais e Casos de Uso
1. **Cadastro e Ciclo de Vida:** adesão vinculada a um `Fiel` existente mediante consentimento LGPD; quando a pessoa ainda não é fiel cadastrada, quem tem permissão de cadastro de fiéis a cadastra ou corrige no próprio fluxo, pelo módulo `fiel` (o `dizimo` guarda apenas o `fielId`; os demais perfis são orientados a procurar a Secretaria Paroquial); pausa, reativação ou encerramento registram motivo opcional e auditoria.
2. **Registro e Estorno de Devolução:** lançamento gera recibo anual sequencial (`DZ-AAAA-NNNNNN`); eventual estorno preserva o registro original marcado como `ESTORNADA`.
3. **Acompanhamento de Assiduidade:** consulta por competência e comunidade destaca quantos e quais dizimistas ainda não registraram devolução no mês, permitindo lançamento rápido.
4. **Aniversariantes e Sorteio Mensal:** extração litúrgica exportável (CSV/PDF/DOCX), pré-visualização da urna de elegíveis, execução aleatória criptográfica e confirmação de entrega da lembrança.
5. **Autoatendimento (`Meu Dízimo`):** o fiel autenticado consulta exclusivamente seu próprio cadastro, grade de 12 meses, comprovantes e o resumo sintético anônimo da paróquia, além de gerenciar/revogar seus próprios opt-ins de intenção de aniversário e sorteio (`PATCH /api/v1/dizimo/meu-dizimo/preferencias`). A revogação do consentimento geral no Portal desliga automaticamente esses opt-ins (`ConsentimentoRevogadoEvent`).

---

## 5. Integrações com outros Bounded Contexts
- **`fiel`:** consulta de dados resumidos via porta `ConsultaFielResumoPort`, contribuição à portabilidade via `ProvedorPortabilidadeTitularPort` e reação ao `FielAnonimizadoEvent`.
- **`iam`:** resolução do `fielId` do usuário autenticado via `ConsultaFielDoUsuarioPort`.
- **`membro`:** identificação de vínculos ativos na Pastoral do Dízimo via `ConsultaVinculoMembroPort`.
- **`organizacao`:** nomes e hierarquia das unidades territoriais via `OrganizacaoRepository` e `UnidadeTerritorialOperacoesPort`.
- **`support`:** resolução de ator (`ResolvedorAtorPort`), normalização de autoridade (`AutoridadeNormalizer`) e trilha de auditoria (`AuditoriaPort`).

---

## 6. Privacidade & Segurança (LGPD e RBAC/ABAC)

| Perfil / Papel | Cadastro & Devoluções | Estorno | Valores & Relatório Gerencial | Aniversariantes | Sorteio |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`ADMIN` (técnico)** | Negado (403) | Negado (403) | Negado (403) | Negado (403) | Negado (403) |
| **`PAROCO` / `BISPO_DIOCESANO`** | Pleno (toda paróquia) | Qualquer competência | Sim (auditado) | Sim | Executar e entregar |
| **`SECRETARIA_PAROQUIAL`** | Pleno (toda paróquia) | Somente mês corrente | Sim (auditado) | Sim | Executar e entregar |
| **`MEMBRO_CONSELHO_ECONOMICO` (CAEP)** | Somente leitura | Não | Sim (auditado) | Não | Não |
| **Pastoral do Dízimo (membro)** | Escopo da comunidade (sem valores) | Não | Não | Escopo da comunidade | Somente consulta |
| **Pastoral do Dízimo (`COORDENADOR`)** | Escopo da comunidade (sem valores) | Não | Não | Escopo da comunidade | Executar na comunidade |
| **`VIGARIO` / `DIACONO_PAROQUIAL`** | Não | Não | Não | Sim (oração) | Somente consulta |
| **`FIEL` comum** | Somente *Meu Dízimo* | Não | Somente Sintético anônimo | Não | Não |
