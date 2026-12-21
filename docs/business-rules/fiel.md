# Regras de Negócio e Fluxos: Módulo Fiel (`fiel`)

O módulo de Fiel gerencia os dados de pessoas físicas católicas vinculadas à Paróquia: fiéis leigos, famílias, catequizandos e voluntários, sob conformidade rigorosa com a LGPD (Lei 13.709/2018).

---

## 1. Visão Geral e Propósito
Manter o livro de registro pastoral, sacramental e cadastral dos membros da comunidade paroquial, protegendo a intimidade e a privacidade de dados civis e de convicção religiosa.

---

## 2. Agregados, Entidades e Value Objects Principais
- **`Fiel` (Raiz de Agregado):** identificado por UUID. É a pessoa física (o paroquiano), independente de qualquer credencial de acesso. Possui dados civis (nome, CPF ou documento estrangeiro, data de nascimento, sexo, estado civil, contato, endereço), a vocação (`Vocacao`), as preferências de comunicação, o consentimento LGPD e, para menor de idade, o nome e o CPF do responsável.
- **`VidaSacramental` (Value Object):** o registro de Batismo, Primeira Comunhão, Crisma e Matrimônio, com as referências aos livros paroquiais. Os assentos com fé pública pertencem ao módulo `sacramento`.
- **`ConsentimentoLgpd` (Value Object):** termo de consentimento ou base legal aplicável (consentimento específico e destacado para dado religioso sensível — Art. 11, I —, cumprimento de obrigação legal/canônica — Art. 11, II, "a" — ou execução de contrato/vínculo quando couber), data do aceite e finalidade.
- **`Dependente` e `TipoRelacionamentoFamiliar`:** os vínculos familiares entre fiéis, com `Parentesco` (`FILHO`, `ENTEADO`, `TUTELADO` e `OUTRO`) e o cônjuge.
- **`EstadoCivil` (Enum):** `SOLTEIRO`, `CASADO_IGREJA`, `CASADO_CIVIL`, `CASADO_RELIGIOSO_E_CIVIL`, `VIUVO`, `DIVORCIADO`, `DIVORCIADO_NOVA_UNIAO`, `MATRIMONIO_DECLARADO_NULO` e `UNIAO_ESTAVEL`.
- **`Vocacao` (Enum):** `LEIGO`, `CATECUMENO` (Cân. 206), `SACERDOTE`, `DIACONO` e `RELIGIOSO`.

---

## 3. Regras de Negócio Invariantes

### RN-FIE-01: Proteção e Blindagem de PII (LGPD Privacy-by-Design)
- **Zero PII em Logs:** É estritamente proibido imprimir nomes completos, CPF, e-mail, telefone ou endereço de fiéis em logs de aplicação (`INFO`, `DEBUG`, `WARN`, `ERROR`). Utilize apenas identificadores opacos (`fielId`).
- **Criptografia em Repouso:** Dados civis identificadores (como CPF e endereços) devem ser protegidos contra acesso direto desautorizado.
- **Prevenção contra IDOR:** Todo acesso a dados de fiel exige validação de permissão no backend antes de expor os dados.

### RN-FIE-05: Visão da Consulta por Papel
- **Registro completo e sem limite de organização:** Pároco, Bispo Diocesano e Secretaria Paroquial — um vínculo pastoral que eles tenham não restringe a consulta.
- **Nome e contato, só do próprio grupo:** o coordenador vê os membros ativos de sua organização; sem organização, não recebe fiel algum.
- **Somente identificador e nome:** `ADMIN` técnico (sem acesso a PII civil, LGPD Art. 6º, III), papéis consultivos (secretário e membros de conselho, vigário) e qualquer outro papel não previsto; quando o papel tem organização, a consulta fica restrita aos membros dela.
- **Escrita:** restrita a Pároco, Bispo Diocesano, Vigário e Secretaria Paroquial (`ADMIN` não cria, edita nem inativa fiéis).

### RN-FIE-02: Paridade Clérigo/Fiel
- Clérigos (padres, diáconos, bispos) e leigos recebem **exatamente o mesmo nível de proteção de privacidade**. Dados civis de clérigos não podem ser expostos publicamente em listagens de pastoral ou governo, ficando restritos a modais de governança/RH autorizados.

### RN-FIE-03: Unicidade Cadastral e Documento Civil
- Não existe mais de um fiel com o mesmo CPF: a unicidade é garantida no banco pelo blind index do CPF (HMAC-SHA256 com chave própria), sem decifrar a base.
- O brasileiro tem **CPF obrigatório e válido** (dígito verificador); o estrangeiro informa RNE/RNM ou passaporte. O país de origem segue a norma ISO-3166 (três letras).

### RN-FIE-04: Relacionamentos Familiares
- Uma pessoa não se relaciona consigo mesma, os cônjuges têm sexos distintos e os dois envolvidos têm sexo definido.
- Para o menor de idade, o cadastro guarda o nome e o CPF do responsável.

---

## 4. Fluxos Operacionais e Casos de Uso
1. **Cadastro Pastoral de Fiel:** registro civil, sacramental e termo de consentimento.
2. **Relacionamentos Familiares:** vínculo entre fiéis (filiação, tutela e cônjuge).
3. **Pendência de Informação Sacramental:** sacramento declarado em inscrição de catequese e ainda não comprovado gera marca de pendência no fiel (`pendencias_sacramentais_fiel`, visível apenas a `PAROCO`, `BISPO_DIOCESANO` e `SECRETARIA_PAROQUIAL`). Batismo e Confirmação se resolvem pelo assento selado do módulo `sacramento` (o fiel continua sem espelhar `VidaSacramental`); a Primeira Eucaristia, pelo assento selado do livro facultativo (Cân. 535 §1) ou, se a paróquia não o mantém, por confirmação manual com ator e data registrados.
4. **Ajuste Cadastral:** o fiel solicita a correção de seus dados por meio de uma solicitação, analisada e aplicada se aceita; uma solicitação já analisada não se analisa de novo.
5. **Ciclo de Vida:** desativação, reativação e anonimização do cadastro (LGPD), que limpa os dados pessoais em um único ponto: dados civis, blind index do CPF, nascimento, sexo e consentimento, além de eliminar dependentes e vínculos familiares, anonimizar IP e responsável legal na trilha de consentimento e desativar a conta de acesso (ver `lgpd.md`, RN-LGP-06).

---

## 5. Integrações com outros Bounded Contexts
- **`membro`:** o fiel é vinculado como membro em uma ou mais organizações.
- **`clero`:** o clérigo tem cadastro **próprio**, não é um fiel; os dois cadastros não se confundem.
- **`sacramento`:** os assentos sacramentais (livro paroquial com fé pública) pertencem ao módulo `sacramento`; o `Fiel` é apenas um ponteiro opcional e tardio dos participantes, sem sincronização com `VidaSacramental`.
- **`conselho`:** a presença das atas identifica as pessoas pelo cadastro de fiéis, e a busca de fiéis para a presença devolve só identificador e nome.
- **`painel`:** cálculo do indicador executivo "Fiéis ativos" e contagem de "novos fiéis no mês".

## 6. Atualizações LGPD (Art. 6º, III, Art. 8º § 2º e Art. 14 § 1º)
- Criação e edição cadastral de fiéis são exclusivas de `PAROCO`, `BISPO_DIOCESANO` e `SECRETARIA_PAROQUIAL` (`VIGARIO` removido da escrita).
- Consentimento de menor de 18 anos exige nome e CPF estritamente válido do responsável legal; sem consentimento, opt-ins opcionais são zerados e o ato presencial é gravado em `historico_consentimentos` (`SECRETARIA`/`PRESENCIAL`).
- Anonimização (automática ou sob demanda via DPO) remove também solicitações de ajuste cadastral residuais (`LimparAjustesAoAnonimizarFielListener`).
