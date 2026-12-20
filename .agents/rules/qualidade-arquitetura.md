# Regra Mandatória: Qualidade e Arquitetura (DRY, KISS, YAGNI e SOLID)

Esta regra é **ALWAYS-ON (PERMANENTE)** e é a fonte única de verdade para DRY, KISS, YAGNI e SOLID no monorepo Paróquia (Backend e Frontend). Qualquer agente de IA ou desenvolvedor deve aplicá-la em planejamentos, novas entregas e refatorações.

---

## 1. DRY — Reúso Real pelo Núcleo Correto

### Backend (`gestao-paroquia/`)
* **Shared Kernel de Segurança (`support/`):** Normalização de autoridades (`ROLE_`) e resolução do ator autenticado usam exclusivamente:
  * `support.domain.security.AutoridadeNormalizer`
  * `support.domain.security.AtorContexto`
  * `support.application.port.out.ResolvedorAtorPort`
* **Proibido** duplicar parsing de `GrantedAuthority`/`ROLE_` ou importar `calendario.infrastructure.security.*` fora de `calendario`.
* **Auditoria desacoplada:** Controllers e casos de uso que precisam registrar auditoria consomem a porta `support.application.port.out.AuditoriaPort`; é proibido injetar `AuditoriaPersistenceService` fora de `observabilidade`.

### Frontend (`gestao-paroquia-ui/`)
* **Formulários e modais unificados:** Criação e edição da mesma entidade compartilham um único componente parametrizado (`*FormModal`), hook customizado (ex.: `use<Entidade>Form`) e schema Zod unificado (`<entidade>FormSchema`). **Proibido** manter pares duplicados `*CreateModal.tsx` / `*EditModal.tsx`.
* **Helpers puros centralizados:** Cálculos, formatações e validações reutilizadas residem em `schemas/`, `utils/` do contexto ou `src/shared/utils/`, nunca copiados entre componentes.

---

## 2. KISS & SRP — Baixa Complexidade e Coesão

### Backend (`gestao-paroquia/`)
* **Limites:** Classes/interfaces ≤ **500 linhas**; métodos ≤ **20 linhas**.
* **Exportadores e geradores complexos:** Separe responsabilidades de apresentação em colaboradores coesos do mesmo pacote (estilo, grade, cartões/blocos, listener de paginação).
* **Orquestração limpa:** UseCases coordenam portas e delegam decisões ramificadas ou variações de negócio a `*Policy` puras em `domain/policy/`.

### Frontend (`gestao-paroquia-ui/`)
* **Telas orquestradoras finas:** Páginas densas delegam abas, tabelas, seções e drawers para subcomponentes em `components/` adjacentes e a lógica/estado para hooks customizados.
* **Efeitos previsíveis (`useEffect`):** Derivar dependências primitivas (ex.: IDs ou flags booleanas) em vez de incluir arrays ou objetos recriados a cada render na lista de dependências.

---

## 3. YAGNI — Zero Abstração Fantasma e Zero Dívida Tolerada

* **Proibição de interfaces fantasma (`domain/policy/`):** Não crie pares interface + implementação única (`Padrao*Policy` ou `*Impl`). Políticas sem polimorfismo real devem ser `public final class <NomePolicy>`.
* **Quando usar interface:** Apenas para **Portas Hexagonais** (`*Port`/`*Repository` em fronteira de I/O ou entre Bounded Contexts) ou **polimorfismo comprovado** (2+ estratégias concretas).
* **Zero código morto e zero supressão de dívida real:**
  * Proibido código morto, `catch` inútil (`no-useless-catch`) e imports/variáveis sem uso.
  * **SpotBugs dívida real = 0:** Proibido adicionar entradas em `config/spotbugs/spotbugs-filter.xml` para ocultar bugs reais de nulidade ou segurança; entradas de cabeçalho/parâmetro HTTP devem ser sanitizadas explicitamente.

---

## 4. SOLID & Gates Executáveis

* **SRP:** Um módulo/classe atende a um único ator/motivo de mudança.
* **OCP:** Variações fechadas usam `sealed interface` + `switch` exaustivo (Java 25); variações abertas usam Strategy/composição.
* **LSP:** Implementações preservam pré/pós-condições e invariantes (sem retornar `null` inesperado nem lançar `UnsupportedOperationException`).
* **ISP:** Interfaces mínimas e orientadas ao papel do consumidor (`@FunctionalInterface` quando aplicável).
* **DIP & Isolamento Hexagonal:**
  * **Backend (ArchUnit estrito):** As 3 regras descongeladas — `domain` puro (sem camadas externas/frameworks), `api` sem `*JpaRepository` e `@RestController` sem `@Entity` — falham o build em qualquer regressão. As regras ainda congeladas em `archunit_store` só podem **encolher**, nunca crescer.
  * **Backend (YAGNI automatizado):** `DomainPolicyArchitectureTest` bloqueia nomes `Padrao*` e `*Impl` em `..domain..policy..`.
  * **Frontend (ESLint estrito):** `npm run lint` executa `eslint . --max-warnings=0` (`0` erros e `0` warnings), com fronteiras DDD em `no-restricted-imports` e regras `no-empty` (sem `allowEmptyCatch`), `no-explicit-any`, `no-unused-vars`, `no-useless-catch` e `jsx-a11y/no-autofocus` como `error`.

---

## 5. Clean Code — Funções, Erros, Nomenclatura e Modularidade

* **Funções pequenas e legíveis:**
  * Um único nível de abstração por método/função; prefira *guard clauses* (*early returns*) e aninhamento máximo **≤ 3**.
  * Cadeias repetitivas de `if`/`else` com mesma estrutura devem virar tabelas/mapas declarativos imutáveis (ex.: mapeamentos de papéis e aliases).
* **Argumentos enxutos:**
  * Máximo de **≤ 5 parâmetros posicionais** em métodos de domínio ou serviço. Acima disso, encapsule em um *Parameter Object* / `record` de comando imutável (ex.: `UnidadeTerritorialComando`).
* **Tratamento explícito de erros:**
  * **Zero `catch` vazio:** enforçado por PMD `EmptyCatchBlock` no backend e ESLint `'no-empty': 'error'` (sem `allowEmptyCatch`) no frontend.
  * **Preserve a causa raiz (`PreserveStackTrace`):** ao traduzir uma exceção em outra, passe sempre a exceção original como `cause`.
  * **Sem exceção como controle de fluxo:** valide diretamente quando existir API determinística (ex.: `YearMonth.lengthOfMonth()` antes de montar data).
  * **Logs *best-effort*:** falhas recuperáveis (ex.: renderização de logo, `sessionStorage`, logout remoto) registram `debug`/`warn` estruturado e **sem PII**.
* **Higiene estática e zero *workarounds*:**
  * Proibidos `@SuppressWarnings("null")`, `eslint-disable` para `react-hooks/exhaustive-deps` (use `useCallback`/`useMemo`/refs/deps primitivas), warnings de depreciação em build ou testes e comentários boilerplate/residuais.
  * **PMD Clean Code ativo (`gestao-paroquia/config/pmd/pmd.xml`):** `UseCollectionIsEmpty`, `PreserveStackTrace`, `CollapsibleIfStatements`, `SimplifiedTernary`, `SimplifyBooleanReturns`, `ClassWithOnlyPrivateConstructorsShouldBeFinal`, `UnusedNullCheckInEquals` e `EmptyCatchBlock`.
* **Modularidade e nomenclatura:**
  * Nomes revelam intenção na Linguagem Ubíqua; proibido acumular múltiplos domínios ou formatos em arquivos `*Utils` ou barris gigantes (**≤ 400 linhas**; fatiar por formato/domínio com barrel de re-export fino quando necessário).
  * Memoize funções expostas por React Contexts (`useCallback` + `useMemo`) para evitar loops de `useEffect` em consumidores e testes.

---

## 6. Clean Architecture & Hexagonal Architecture

* **Regra da Dependência (sentido único para dentro):** `api` / `infrastructure` -> `application` -> `domain`. O núcleo `domain` permanece Java/TypeScript puro, sem frameworks, DTOs HTTP ou entidades JPA.
* **Shared Kernel (`support/`) puro:** `br.com.nsfatima.gestao.support..` **nunca** pode depender de nenhum bounded context (contrato comum via interfaces puras como `PrincipalAutenticado`, `AuditoriaPort` e `RegistroConsentimentoPort`). Enforçado sem congelamento por `ModularMonolithArchitectureTest.support_nao_deve_depender_de_bounded_contexts`.
* **Colaboração inter-contextos exclusivamente por Portas e Adapters:**
  * Proibido injetar `*JpaRepository` ou `*Entity` de outro bounded context em `application/` ou `infrastructure/`.
  * Exponha portas puras no dono (`domain/port/`) ou no Shared Kernel (`support/application/port/out/`) e implemente em `infrastructure/acl/` ou `infrastructure/persistence/adapter/` do contexto proprietário.
  * **Zero ciclos bidirecionais:** não reintroduza dependências mútuas entre bounded contexts (`contextos_nao_devem_depender_mutuamente` só pode encolher).
* **Política de catraca (*ratcheting*) no ArchUnit:**
  * `HexagonalArchitectureTest.application_de_contextos_saneados_nao_deve_depender_de_api_nem_de_persistencia` bloqueia sem congelamento qualquer regressão em `observabilidade.application..` e `reserva.application..`.
  * Todo novo contexto cuja camada `application/` for saneada **DEVE** ser adicionado imediatamente a essa allowlist estrita.
* **Hexagonal no Frontend (`gestao-paroquia-ui/`):**
  * `presentation/` **nunca** importa `axios` nem `@/shared/infrastructure/http/client` (`apiClient`) diretamente — enforçado via ESLint `no-restricted-imports` (`eslint . --max-warnings=0`). Toda chamada HTTP reside em `infrastructure/http/` do contexto proprietário.
