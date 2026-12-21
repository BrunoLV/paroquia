# Changelog - Projeto Paróquia

Todas as alterações notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado no [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/), e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

---

## [Unreleased]

## [0.14.0] - 2026-12-20

### Adicionado
- **Banco & Seed (`V044__modulo_dizimo.sql`):** criação de `calendario.dizimistas`, `calendario.devolucoes_dizimo` e `calendario.sorteios_dizimo` com constraints, índices sargáveis e `COMMENT ON` em tabelas e colunas; massa de dados idempotente em `gestao-paroquia/docker/seed-data.sql` (dizimistas assíduos, pausado, sem devolução no mês, atenção pastoral 3+ meses, vínculo Pastoral do Dízimo e sorteio entregue).
- **Backend — Bounded Context `dizimo` (CIC 1983, CNBB Doc. 106 e LGPD):**
  - Domínio puro com agregados `Dizimista`, `DevolucaoDizimo` (imutável, sem `DELETE` físico — estorno formal auditado) e `SorteioDizimo`, Value Object `ConsentimentoDizimo` (LGPD Art. 11, I) e vocabulário pastoral não punitivo.
  - Policies stateless: `PoliticaAssiduidadeDizimista` (janela de 6 meses elegíveis + grade de 12 meses), `PoliticaAcessoDizimo` (bloqueio estrito do `ADMIN` técnico; estorno pleno `PAROCO`/`BISPO_DIOCESANO` e mês corrente `SECRETARIA_PAROQUIAL`; leitura gerencial CAEP; escopo comunitário da Pastoral do Dízimo sem valores nem relatório gerencial) e `PoliticaElegibilidadeSorteio` (`SecureRandom`, padrão `COM_DEVOLUCAO_NA_COMPETENCIA` e rodízio de `12` meses).
  - API REST em `/api/v1/dizimo` (`DizimoController` + `DizimoExceptionHandler`) cobrindo dizimistas, devoluções/estorno, assiduidade, aniversariantes com duplo opt-in (sem ano/idade/CPF/valores), sorteios e entrega, relatório sintético anônimo (Cân. 1287 §2), relatório gerencial auditado (Cân. 537 / LGPD) e autoatendimento `Meu Dízimo`.
  - Integrações desacopladas: `PortabilidadeDizimoAdapter` (`ProvedorPortabilidadeTitularPort` sob chave `dizimo` em `GET /api/v1/meu-perfil/portabilidade`), `AnonimizarDizimistaAoAnonimizarFielListener` reagindo a `FielAnonimizadoEvent` disparado por `AgendadorAnonimizacaoCadastroFielJob` (preservando construtores congelados de `GerenciarCicloVidaFielUseCase`), e portas `ConsultaFielResumoPort` e `listarOrganizacoesAtivasDoFiel`.
  - Testes unitários, `DizimoIntegrationTest` (Testcontainers PostgreSQL 16) e atualização de `SeedDataSqlIntegrityTest` (`42` migrações Flyway) e `HexagonalArchitectureTest` (`dizimo.application..` no gate estrito).
- **Frontend — Módulo `/dizimo` (`gestao-paroquia-ui/src/contextos/dizimo/`):**
  - Página orquestradora `Dizimo.tsx` com `SavingsIcon` (MUI Filled) sob *Vida pastoral* (`navigation.ts`), rota lazy `/dizimo` (`AppRoutes.tsx`, `Acesso.tsx`) e predicados em `permissions.ts` (`ADMIN` bloqueado; `FIEL` direcionado ao `MeuDizimoView`).
  - Componentes: `AssiduidadeTab` (4 KPIs clicáveis destacando *Sem devolução no mês*, barra de cobertura e lançamento rápido), `DizimistasTab`, `DevolucoesTab`, `AniversariantesSorteiosTab` (lista litúrgica + prévia e execução de sorteio + entrega), `RelatoriosDizimoTab` (sintético com `BarChart` Recharts + gerencial restrito), `MeuDizimoView`, `GradeAssiduidade12Meses`, modais (`DizimistaFormModal`, `DizimistaViewModal`, `DizimistaStatusDialog`, `DevolucaoFormModal`, `EstornoDevolucaoDialog`, `ReciboDevolucaoModal`) e exportação CSV/PDF/DOCX (`dizimoExport.ts`).
  - Testes unitários e de página (`dizimoSchemas.test.ts`, `DizimistaFormModal.test.tsx`, `DevolucaoFormModal.test.tsx`, `Dizimo.test.tsx`) e atualização de `SidebarNavigation.test.tsx` e `navigation.test.ts`.
- **Living Documentation & Grafo:** criação de `docs/business-rules/dizimo.md`, atualização de `docs/business-rules/README.md` e `docs/business-rules/lgpd.md`, e reconstrução do grafo `graphify-out/` (`16.791` nós, `51.113` arestas, `574` comunidades).

### Corrigido
- **Backend (`FielMapper.toResponse`):** proteção contra `unidadeTerritorialId` nulo ao montar resposta de perfil/portabilidade (`GET /api/v1/meu-perfil/portabilidade`), evitando `InvalidDataAccessApiUsageException` (HTTP `503`).

## [0.13.6] - 2026-12-20

### Adicionado
- **Frontend — Componentes compartilhados reutilizáveis:** criação de `EmptyState`, `ConfirmDialog` e promoção de `InfoField` para `src/shared/presentation/components/` (com suítes unitárias dedicadas).
- **Frontend — Preferência de tema do sistema e feedback acessível:** modo `system` em `ThemeModeContext` com sincronização sem FOUC (`color-scheme`, `[data-theme]`, `prefers-color-scheme`), fila FIFO em `NotificationContext` (`5000ms` padrão, `7000ms` para erros), toggle de visibilidade de senha (`aria-pressed`) e `autoComplete`/`inputMode` semânticos em `Acesso`, `FielFormModal` e `ClerigoFormModal`, `document.title` dinâmico por rota e estado da sidebar persistido em `localStorage` (`Layout`).
- **Harness — Gate arquitetural de UI (AST):** adição de `src/shared/presentation/components/dialogArchitecture.test.ts` validando `<DialogTitle>` limpo, `<DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>`, `<form noValidate>`, `<TextField size="small">` em diálogos, ausência de `<Button>`/`<IconButton>` crus fora de `shared/presentation/components/` e proibição de `window.confirm`/`window.alert`.

### Corrigido
- **Frontend (`Organograma` / Vite 8 + Rolldown):** desembrulhamento seguro do export CJS/ESM de `@dabeng/react-orgchart` (`resolveOrganizationChartComponent`), preservando `React.forwardRef` (`$$typeof`) e eliminando `Minified React error #130` em produção.
- **Frontend (`AppErrorBoundary` / `AppRoutes`):** inclusão de `resetKey={pathname}` para limpar automaticamente o estado de erro ao navegar para outra rota, evitando que uma falha isolada bloqueie as demais telas até recarregar a página.
- **Backend & Docker (`APP_CPF_PEPPER`):** mapeamento da propriedade obrigatória `app.security.cpf-pepper` (exigida desde a `0.13.0` sem valor padrão) em `application.yml`, `application-dev.yml`, `docker-compose.yml`, `.env.example` e `DOCKER.md`.
- **Frontend (`Calendário` / eventos pendentes de criação):** bloqueio de chamadas a `/eventos/{id}/observacoes` e `/reservas?eventoId=...` para IDs sintéticos `pending-creation-` em `DialogDetalhesEvento`, `ObservacoesEvento` e `AtivosAlocadosSection`, exibindo aviso informativo até a aprovação definitiva do evento.
- **Frontend & Assets (Logos, Favicon, Semântica Eclesial e Família MUI Filled):** substituição dos resíduos CRA (`favicon.ico`, `logo192.png`, `logo512.png`), otimização de `logo-paroquia-claro.png` (`412 → 124 KB`) e `logo-paroquia-escuro.png` (`102 → 52 KB` com contraste elevado `#7BA7E7`), remoção de `logo-paroquia.png` duplicado, criação do helper `parishLogo.ts` (sem loop de `onError`), correção de cache-bust/cleanup de `ObjectURL` em `LogoUploadCard`, criação do mini-set eclesial Filled (`HostiaIcon`, `AliancasIcon`, `CruzPastoralIcon`, `EstolaDiaconalIcon`), alinhamento semântico de Clero/Diácono/Matrimônio/Crisma/Solenidade/Sacrário/Serviço Paroquial/Patrimônio/Fiéis/Organograma, eliminação dos `17` imports `Outlined` restantes e novo gate AST em `dialogArchitecture.test.ts`.

### Modificado
- **Frontend — Tema, contraste WCAG e shell responsivo:** ajuste de contraste WCAG AA/AAA na paleta `secondary` (`dark: '#9A7719'`, `contrastText: '#172033'`, seletores MUI 9 `&.MuiButton-colorSecondary`), suporte a `prefers-reduced-motion` e `forced-colors` em `theme.ts` e `index.css`, remoção de fontes não utilizadas (`Merriweather`) em `index.html`, `PageHeader` com `component="h1"`, `AppBar` sticky com nome dinâmico da paróquia e `SearchField` com `role="search"`, `type="search"`, `aria-label` e botão limpar imediato.
- **Frontend — Padronização de diálogos, formulários, ações e tokens:** `<DialogTitle>` com `<Typography>` (`7 → 0`), `<DialogContent>` sem `dividers`/`DIALOG_CONTENT_SCROLL_SX` (`9 → 0`), `<form>` sem `noValidate` (`7 → 0`), `<TextField>` sem `size="small"` em `<Dialog>` (`1 → 0`), `<Button>`/`<IconButton>` crus fora de `shared/presentation/components/` (`3 arquivos → 0`), `<span>` cru (`4 arquivos → 0`), `window.confirm` (`1 → 0`), fallbacks `#F8F9FA` (`6 arquivos → 0`), `InfoField` duplicado (`4 → 1` compartilhado), adoção de `EmptyState` em `CatalogoOficialTab` e `Notificacoes`, e migração de `[...arr].sort()` para `.toSorted()` (`legacy-scan: 4 → 0` achados em `327` arquivos).
- **Documentação técnica & Grafo de conhecimento:** atualização de `gestao-paroquia-ui/DESIGN_SYSTEM.md`, `gestao-paroquia-ui/AGENTS.md`, `.agents/rules/frontend-design-system.md`, `.github/pull-request.instructions.md` (`Grid2` → `Grid`, MUI 9, WCAG 2.2 AA e `dialogArchitecture.test.ts`) e `graphify-out/` (`16.009` nós, `48.381` arestas, `575` comunidades).

## [0.13.5] - 2026-12-20

### Modificado
- **Backend — Purificação do Shared Kernel (`support/`), `AuditoriaPort` e quebra de ciclos:** criação de `PrincipalAutenticado` em `support.domain.security` (implementado por `UsuarioDetails`), removendo acoplamento de `BaseExceptionHandler`, `AuditoriaPersistenceService` e `AcaoRastreamentoFilter` com `iam`; promoção de `AuditoriaPort` para `support.application.port.out` com remoção da duplicata em `observabilidade` e migração de `BaseExceptionHandler`, suas 10 subclasses, `AuthController` e publicadores/serviços cross-context; criação de `AuditoriaOperacaoItem` em `observabilidade.domain.model` (mapeamento movido para `AuditoriaEventoController`) e `OperacaoPatrimonioProibidaException` em `patrimonio.domain.exception` (HTTP `403` em `PatrimonioExceptionHandler`).
- **Backend — Inversão de dependência hexagonal entre Bounded Contexts:** criação de `VerificadorUsoLocalEventosPort`, `VerificadorReservasLocalPort` e `VerificadorEventosOrganizacaoPort` com adaptadores ACL em `calendario` e `reserva`; criação de `RegistroConsentimentoPort` em `support.application.port.out` com `RegistroConsentimentoAdapter` em `governanca`, eliminando acesso direto de `clero` e `fiel` ao `HistoricoConsentimentoJpaRepository`.
- **Backend — Saneamento de `observabilidade.application` e `reserva.application`:** criação de `AuditoriaOperacaoRegistro`, `AuditoriaOperacaoRepositoryPort` e `AuditoriaOperacaoRepositoryAdapter`; extensão de `ReservaRepository` e criação de 5 portas de leitura puras no contexto proprietário (`ConsultaNomeUsuarioPort`, `ConsultaNomeLocalPort`, `ConsultaNomeAtivoPort`, `ConsultaNomeOrganizacaoPort`, `ConsultaTituloEventoPort`) com adapters JPA em `infrastructure/persistence/adapter/`; fatiamento de `GlobalDomainExceptionHandler` em `LocalExceptionHandler`, `OrganizacaoExceptionHandler` e `IamExceptionHandler` (eliminando 100% das dependências de `support/` para bounded contexts).
- **Frontend — Isolamento estrito de `apiClient`:** migração dos 5 acessos diretos em `presentation/` (`useCalendarData`, `useEventoCrud`, `AuthContext`, `useDashboardEventoModal`, `Relatorios`) para adapters em `infrastructure/http/` e bloqueio de `@/shared/infrastructure/http/client` via `no-restricted-imports` em `eslint.config.js` (`0` erros e `0` warnings).
- **Harness & Gates estritos (ArchUnit + documentação):** adição de duas regras ArchUnit descongeladas — `ModularMonolithArchitectureTest.support_nao_deve_depender_de_bounded_contexts` e `HexagonalArchitectureTest.application_de_contextos_saneados_nao_deve_depender_de_api_nem_de_persistencia` (`observabilidade`, `reserva`) — e nova seção **6. Clean Architecture & Hexagonal Architecture** em `.agents/rules/qualidade-arquitetura.md`, referenciada em `AGENTS.md` (raiz, backend e frontend), `.github/copilot-instructions.md` e `.github/pull-request.instructions.md`.
- **Redução medida nos stores ArchUnit:** `e8896aec` (ciclos mútuos): `21 → 13` (`-8`); `ea6d3ee8` (acesso interno cross-context): `1.260 → 1.103` (`-157`); `75106a87` (`application` → `api`/persistência concreta): `3.936 → 3.848` (`-88`); `0` violações em `support/`, `observabilidade.application` e `reserva.application`.
- **Grafo de conhecimento:** atualização de `graphify-out/` (`15.990` nós, `48.311` arestas, `571` comunidades).

## [0.13.4] - 2026-12-20

### Modificado
- **Backend — Decomposição de funções, guard clauses e argumentos:** refatoração de `EventoActorContextResolver.resolveRequired` (tabela declarativa `MAPEAMENTOS_PAPEL_GLOBAL`), `MotorLiturgico.calcularAnoLiturgico`, `EnriquecedorReservaService.enriquecer`, `AtualizarFielUseCase.execute`, `ReexecutarAprovacaoUseCase.reexecutar`, `DecidirSolicitacaoAprovacaoUseCase` (`557 → 497` linhas com `AprovacaoTelemetria` livre de JPA), `AtualizarEventoUseCase` (`516 → 488` linhas com `MudancasEvento`), `ProvisionamentoLiturgicoService`, `PeriodoOperacionalPolicy` e `TransicionarProjetoUseCase`; substituição dos 27 parâmetros posicionais de `UnidadeTerritorial.atualizar(...)` por `UnidadeTerritorialComando` + `normalizarTexto(String)`; achatamento de aninhamento (`≤ 3`) em `RegraRecorrencia`, `LeitorArquivoImportacao`, `BatismoRequisitosPolicy`, `ReservaSecurityAdapter`, `ParoquiaConfiguracaoInitializer` e `ObterLogoParoquiaUseCase`. Refreeze controlado do ArchUnit (`BRAND_NEW_CLASSES=[]`, `ea6d3ee8`: `1.267 → 1.260`).
- **Backend — Error Handling e PMD Clean Code:** eliminação de todos os `catch` vazios em produção (`ValidadorDatasEvento`, `ExportadorCalendarioExcel`, `ExportadorCalendarioPdfPaginaListener` x4, `ExportadorCalendarioPptx`, `ImportacaoLinhaExecutor` x2, `PatrimonioNumeracaoAnualSeeder`, `RegraRecorrencia` x2 e `ObterLogoParoquiaUseCase`); remoção de 3 `@SuppressWarnings("null")` em `EventoController.java`, `DE_MIGHT_IGNORE` em `spotbugs-filter.xml` e 6 depreciações `isUnprocessableEntity()` → `isUnprocessableContent()` em `AtaReuniaoControllerIntegrationTest.java`; reativação de 8 regras Clean Code em `config/pmd/pmd.xml` (`UseCollectionIsEmpty`, `PreserveStackTrace`, `CollapsibleIfStatements`, `SimplifiedTernary`, `SimplifyBooleanReturns`, `ClassWithOnlyPrivateConstructorsShouldBeFinal`, `UnusedNullCheckInEquals` e `EmptyCatchBlock`) com correção de todas as 24 violações na origem.
- **Frontend — Error Handling, zero `eslint-disable` e modularização:** eliminação dos `11` `catch {}` vazios (com migração de `loadProjects` em `Aprovacoes.tsx` para `useProjetos()`), ativação de `'no-empty': 'error'` (sem `allowEmptyCatch`) em `eslint.config.js`, remoção dos `4` `eslint-disable-next-line react-hooks/exhaustive-deps` (`ObservacoesEvento`, `Ativos`, `Projetos`, `SearchField`), memoização de callbacks em `NotificationContext` e remoção do comentário boilerplate residual em `src/app/index.tsx`; fatiamento de `exportUtils.ts` (`export/exportCsv.ts`, `exportPdf.ts`, `exportDocx.ts`) e `types.ts` (`fiel.ts`, `organizacao.ts`, `calendario.ts`, `dashboard.ts`, `patrimonio.ts`, `clero.ts`, `reserva.ts`) mantendo re-exports retrocompatíveis.
- **Frontend — Decomposição de telas monolíticas:** `Projetos.tsx` (`717 → 419` linhas), `Relatorios.tsx` (`614 → 431` linhas), `Organograma.tsx` (`564 → 223` linhas) e `UnidadesTerritoriais.tsx` (`531 → 336` linhas) convertidas em orquestradoras finas com subcomponentes em `components/`.
- **Harness — Diretrizes e gates de Clean Code:** nova seção **5. Clean Code** em `.agents/rules/qualidade-arquitetura.md` e referências atualizadas em `AGENTS.md` (raiz, backend e frontend), `.github/copilot-instructions.md` e `.github/pull-request.instructions.md`.
- **Grafo de conhecimento:** atualização de `graphify-out/` (`15.810` nós, `48.092` arestas, `579` comunidades).

## [0.13.3] - 2026-12-20

### Modificado
- **Backend — Arquitetura Hexagonal e ArchUnit:** criação de `ObservadorInconsistenciaEnum` em `calendario.domain.type` desacoplando 4 enums de `LegacyEnumInconsistencyPublisher`; remoção de acesso direto a repositórios e entidades JPA nos 7 controllers (`AnoParoquialController`, `MandatoCoordenacaoController`, `FielController`, `AjusteCadastralController`, `AuthController`, `ProjetoController`, `UnidadeTerritorialController`) e de `AuditoriaPersistenceService` em `AuthController` via portas puras de domínio (`ConsultaNomeFielPort`, `PreferenciasPrivacidadeFielPort`, `ConsultaVinculoMembroPort`, `ConsultaFielDoUsuarioPort`, `ConsultaCredencialUsuarioPort`, `ConsultaSolicitacaoProjetoPort`, `UnidadeTerritorialOperacoesPort`, `AuditoriaPort`). Descongeladas 3 regras ArchUnit (`domain` `9 → 0`, `api` `28 → 0`, `controllers` `52 → 0`).
- **Backend — Kernel Compartilhado de Segurança (`support/`):** promoção de `AutoridadeNormalizer`, `AtorContexto` e `ResolvedorAtorPort` para o shared kernel; reutilização em `EventoActorContextResolver`, `AtorAutenticadoAdapter` e `ReservaSecurityAdapter`; migração de 63 arquivos fora de `calendario` (store `ea6d3ee8`: `1.584 → 1.267`, `-20%`; ciclos `e8896aec`: `23 → 21`).
- **Backend — YAGNI e SpotBugs:** colapso de 8 pares interface/`Padrao*Policy` de implementação única em classes concretas `public final class <NomePolicy>`; remoção das 2 supressões reais de `spotbugs-filter.xml` (`GerenciarRelacionamentoFamiliarUseCase` e `CorrelationIdFilter`).
- **Backend — Decomposição SRP:** `ExportadorCalendarioPdf` (`632 → 124` linhas) dividido em `ExportadorCalendarioPdfEstilo`, `ExportadorCalendarioPdfGrade`, `ExportadorCalendarioPdfCartao` e `ExportadorCalendarioPdfPaginaListener`; `DecidirSolicitacaoAprovacaoUseCase` (`575 → 523` linhas) com extração de `DecisaoAprovacaoPolicy` e `AprovacaoAcaoPayload.herdarDadosDe`.
- **Frontend — DRY (`FielFormModal`) e ESLint estrito:** unificação de `FielCreateModal` + `FielEditModal` (`1.726` linhas) em `FielFormModal`, `useFielForm` e `FielFamiliaSection`, e unificação de `fielCreateSchema`/`fielEditSchema` em `fielFormSchema`; zerados os 53 warnings do ESLint com promoção de `no-useless-catch`, `jsx-a11y/no-autofocus`, `@typescript-eslint/no-explicit-any` e `@typescript-eslint/no-unused-vars` para `error`.
- **Frontend — Decomposição SRP:** `PrivacidadeDpoTab` (`862 → 16` linhas, 4 seções em `dpo/`), `Aprovacoes` (`1.168 → 457` linhas, 3 tabelas, 2 drawers e `aprovacaoUtils`) e `Configuracoes` (`1.301 → 151` linhas, 4 abas e `UsuarioVinculosModal`).
- **Harness — Reforço DRY, KISS, YAGNI e SOLID:** criação da regra ALWAYS-ON `.agents/rules/qualidade-arquitetura.md`; atualização de `AGENTS.md` (raiz, backend e frontend), `.github/copilot-instructions.md` e `.github/pull-request.instructions.md`; endurecimento de `npm run lint` com `eslint . --max-warnings=0`, novo hook `frontend-eslint` em `.pre-commit-config.yaml` e regra YAGNI em `DomainPolicyArchitectureTest` bloqueando `Padrao*` e `*Impl` em `..domain..policy..`.

### Corrigido
- **Backend (`CorrelationIdFilter`):** sanitização explícita por whitelist (`StringBuilder`) eliminando apontamento `HRS_REQUEST_PARAMETER_TO_HTTP_HEADER` no SpotBugs.
- **Frontend (`LocalFormModal` / `Organograma`):** eliminação de loop potencial de `useEffect` via primitiva `primeiraUnidadeId` em `LocalFormModal.tsx` e tipagem estrita `OrganogramaChartNode` em `Organograma.tsx` (além da declaração genérica de `@dabeng/react-orgchart`).

## [0.13.2] - 2026-12-20

### Segurança / LGPD
- **Frontend (`npm audit`: `29 → 0` vulnerabilidades, sem `--legacy-peer-deps`):** eliminação das `6` vulnerabilidades críticas, `9` altas e `14` moderadas via atualização de `axios` (`1.22.0`), `zod` (`4.6.7`), `react-router-dom` (`7.18.4`), upgrade coordenado de `vite` (`8.4.4`) + `@vitejs/plugin-react` (`6.3.1`) + `vitest` (`5.1.2`) + `@vitest/coverage-v8` (`5.1.2`) + `@types/node` (`22.15.0`) e `overrides` de `jspdf` (`$jspdf`) e `dompurify` (`^3.5.1`) para transitivas de `@dabeng/react-orgchart`.

### Modificado
- **Backend (`gestao-paroquia`):** Gradle Wrapper `9.6.1 → 9.9.4` (com verificação SHA256), `spring-boot-plugin` `4.1.0 → 4.2.0`, `spotbugs-plugin` `6.4.8 → 6.5.15`, `springdoc-openapi` `3.0.3 → 3.3.0`, `flyway-plugin` `13.11.1 → 13.15.0`, `apache-poi` `6.0.0 → 6.0.1`, `archunit` `1.4.2 → 1.5.1`, `testcontainers` `1.20.4 → 1.21.4`, `caffeine` `3.2.4 → 3.3.1` e `junit-jupiter` `6.1.0 → 6.1.3`.
- **Frontend (`gestao-paroquia-ui`):** consolidação dos 21 pacotes minor/patch (`@mui/* 9.6.0`, `react 19.3.1`, `react-dom 19.3.1`, `@tanstack/react-query 5.108.7`, `docx 9.17.0`, `recharts 3.11.3`, `react-hook-form 7.93.0`, `typescript-eslint 8.76.0`, `prettier 3.10.3`, etc.), `web-vitals 6.2.3`, `vite.config.ts` atualizado com `import.meta.dirname`, `testTimeout: 25000` e recalibração dos pisos de `@vitest/coverage-v8@5.x` (`statements: 60`, `lines: 61`, `branches: 52`, `functions: 49`). `eslint 9.39.5` mantido devido a peer dependency de `eslint-plugin-jsx-a11y@6.10.2`.

### Corrigido
- **Backend (Spring Boot 4.2 / Jackson 3 / SpotBugs 6.5.15):** migração de `com.fasterxml.jackson.databind.ObjectMapper` para `tools.jackson.databind.json.JsonMapper` em `ClerigoControllerTest`, `LogClienteControllerTest` e `ParoquiaConfiguracaoControllerTest`; correção dos 21 avisos `NP_NULL_ON_SOME_PATH_FROM_RETURN_VALUE` (JSpecify `@Nullable`) em `EventoActorContextResolver`, `AtorAutenticadoAdapter` e `ImportacaoService`.
- **Frontend (MUI 9.6 / React 19.3 / Vitest 5):** ajuste de tipagem `Snackbar.onClose` (`event?: ... | null`) em `NotificationContext.tsx`, `waitFor` em `IdoneidadeModal.test.tsx` e remoção de 3 diretivas `@ts-expect-error` obsoletas em `App.test.tsx` e `Relatorios.test.tsx`.

## [0.13.1] - 2026-12-19

### Adicionado
- **Migração `V043__conformidade_canonica_liturgica.sql`:** alargamento de `assento_participantes.condicao_canonica` (`VARCHAR(32)`), coluna `regra_transferencia` em `tb_solenidade_liturgica`, solenidades `SEXTA_SANTA` e `NOSSA_SENHORA_APARECIDA` (Calendário Próprio da CNBB), `numero_decreto_provisao`/`data_decreto_provisao` em `encargos_clericais` e `instituto_religioso` em `clerigos` (todos com `COMMENT ON`).
- **Policies litúrgicas puras:** `RegraTransferenciaLiturgica`, `CalendarioLiturgicoCnbbPolicy` (transferências dominicais da CNBB, Epifania e Batismo do Senhor no Brasil) e `PrecedenciaLiturgicaPolicy` (GNLYC n. 59).
- **Novas categorias canônicas:** averbações `ADOCAO`, `MUDANCA_RITO` e `DISSOLUCAO_MATRIMONIO`; operação `CONSULTAR_HISTORICO` para visita pastoral (Cânn. 397 e 535 §4); estados civis `CASADO_RELIGIOSO_E_CIVIL`, `DIVORCIADO_NOVA_UNIAO` e `MATRIMONIO_DECLARADO_NULO`; vocação `CATECUMENO` (Cân. 206).
- **Testes canônicos:** `CalendarioLiturgicoCnbbPolicyTest`, `RequisitosAssentoPolicyCanonicoTest` e `DesincorporacaoPatrimonioPolicyTest`.

### Modificado
- **Seed (`docker/seed-data.sql`):** preservação das tabelas litúrgicas institucionais (`anos_liturgicos`, `tb_ciclo_liturgico`, `tb_solenidade_liturgica`) no `TRUNCATE`, alinhamento dos ciclos `ano % 3`, inclusão de `regra_transferencia` CNBB + `NOSSA_SENHORA_APARECIDA` (`ON CONFLICT DO NOTHING`) e inclusão de `PAI`/`MAE` no assento homologado de Confirmação `5a000000-0000-0000-0000-000000000005` (Cân. 895).
- **Frontend (`gestao-paroquia-ui`):** espelhamento das alçadas curiais (`ORDEM` e `RESERVADO` exclusivos de `BISPO_DIOCESANO`), precedência/transferências CNBB em `liturgicalCalendar.ts`, vocação `CATECUMENO`, campos de decreto/instituto religioso no cadastro de clérigos, terminologia "Unidade de custódia" no patrimônio e ajuste do ROPA em `PrivacidadeDpoTab.tsx` (sem "legítimo interesse" para dado religioso sensível).
- **Living Documentation (`docs/business-rules/`):** atualização em tempo presente de `sacramento.md`, `calendario.md`, `clero.md`, `fiel.md`, `membro.md`, `patrimonio.md`, `lgpd.md`, `conselho.md` e `organizacao.md`.
- **Testes de backend:** `out-of-order: true` exclusivamente em `src/test/resources/application.yml` para determinismo de ordem `@DataJpaTest`/`@SpringBootTest` frente à migração Java `V041` (produção mantém `out-of-order: false`); remoção de FQCNs inline em `AprovacaoIntegrationTest` e refreeze controlado dos 2 stores legados do ArchUnit (zero novos acoplamentos).

### Corrigido
- **Sacramentos (CIC 1983 / CNBB):** `ORDEM` (Cân. 1053) e `RESERVADO` / matrimônio secreto (Cân. 1133) restritos exclusivamente a `BISPO_DIOCESANO`, invisíveis a `PAROCO` e `SECRETARIA_PAROQUIAL`; `RESERVADO` permitido apenas em `MATRIMONIO` e com bloqueio de notificação; ministros segregados por sacramento (`MINISTRO_EXTRAORDINARIO` no Batismo, bloqueio de `DIACONO` na Confirmação, `LEIGO_DELEGADO` no Matrimônio); certidão civil deixa de bloquear Batismo (Cân. 877 §1); filiação adotiva conforme CNBB Cân. 877 §3; exigência de `PAI`/`MAE` na Confirmação (Cân. 895); `RegistrarNotificacaoCanonicaUseCase` permite ao Bispo notificar a paróquia de batismo em `ORDEM` selada (Cân. 1054).
- **Calendário Litúrgico (GNLYC / IGMR / CNBB):** correção da letra do ciclo anual (`ano % 3`: `2026=A`, `2027=B`, `2028=C`), substituição da cor inválida `DOURADO` por `BRANCO` (IGMR n. 346), 7 ciclos GNLYC incluindo `TRIDUO_PASCAL` e `TEMPO_COMUM` (Parte I/II), remoção da novena hardcoded de Fátima e alçada de mutação manual ajustada (`BISPO_DIOCESANO` e `PAROCO`, bloqueando `VIGARIO`).
- **Clero, Membro e Patrimônio:** provisão de `BISPO_DIOCESANO`, `PAROCO` e `ADMINISTRADOR_PAROQUIAL` restrita a `BISPO_DIOCESANO` (Cânn. 523 e 539); termo de proteção de menores estendido a `SANTIFICACAO_LITURGIA` (*Vos estis lux mundi* / CNBB); desincorporação patrimonial restrita a `PAROCO` e `BISPO_DIOCESANO` (Cânn. 532, 1171, 1284 e 1291–1295).

### Segurança / LGPD
- **Minimização de dados (`fiel`):** perfil `ADMIN` passa a receber apenas `Visao.NOME` (zero PII civil, LGPD Art. 6º, III) e perde acesso de escrita em `FielController`.

## [0.13.0] - 2026-10-26

### Adicionado
- `PATCH /api/v1/reservas/{id}/finalizar` e ação "Finalizar Uso" na tela de reservas (RN-RES-06).
- **Fronteiras arquiteturais protegidas por ArchUnit:** regras de encapsulamento entre contextos (um contexto não acessa `application`/`infrastructure` de outro; `support` é o núcleo compartilhado), de dependência mútua entre contextos e de proibição de chamar setters de auditoria fora das entidades. O legado é congelado com `FreezingArchRule` em `app/src/test/resources/archunit_store`; qualquer violação nova falha o build.
- **Qualidade do Frontend:** ESLint (flat config com `typescript-eslint`, `react-hooks`, `jsx-a11y`) e Prettier, scripts `lint`, `format:check` e `typecheck:tests`; regra `no-restricted-imports` impedindo React/MUI/TanStack/Zod/Axios em `contextos/*/domain` e `application` e Axios fora de `infrastructure`. Regras legadas ruidosas (`no-explicit-any`, `no-unused-vars`, `no-autofocus`, `no-useless-catch`) ficam como `warn` documentado em `eslint.config.js`.
- **Testes:** cobertura mínima para `membro`, `projeto`, `patrimonio` e `importacao`; piso de cobertura no Vitest (statements/lines 70%, branches 66%, functions 45%).
- **CI:** lint e Prettier do frontend, type-check informativo dos testes, `npm audit` e dependency review informativos, job de build das imagens Docker (sem push) e `.github/dependabot.yml` (gradle, npm, github-actions, docker, docker-compose).
- **Gradle:** `distributionSha256Sum` no wrapper; `spring-boot-starter-quartz` no `libs.versions.toml`.

### Segurança / LGPD
- **Segredos obrigatórios:** `APP_CRYPTO_KEY` e `APP_CONSENT_SECRET` (>= 32 caracteres) deixam de ter valor padrão; a API aborta o boot sem eles. Perfil `dev` (`application-dev.yml`, ativado por `./manage.sh dev`) traz valores explícitos de desenvolvimento.
- **Login e reset de senha:** limite de tentativas por IP + usuário (5 falhas/15 min no login; 3 pedidos/15 min no reset) com resposta 429 e `Retry-After`.
- **Superfície pública reduzida:** `/actuator/metrics`, OpenAPI e Swagger exigem ADMIN (Swagger/OpenAPI desligados fora do perfil dev); `/actuator/prometheus` aceita ADMIN ou token Bearer dedicado (`APP_METRICS_SCRAPE_TOKEN`); `POST /api/v1/observabilidade/logs` exige autenticação e neutraliza caracteres de controle (log forging).
- **Sessão e cabeçalhos:** cookie `SameSite=Lax`, `HttpOnly` e `Secure` (configurável por `SESSION_COOKIE_SECURE`), CSP, HSTS e Referrer-Policy.
- **Política única de senha** (`@SenhaValida`: mín. 8 caracteres, máx. 72 bytes) em criação, alteração e redefinição; UI alinhada.
- **Correlation id:** `X-Correlation-Id` recebido só é ecoado se for token seguro (`[A-Za-z0-9._-]{1,64}`); caso contrário gera UUID.
- **Rate limit atrás de proxy:** `app.security.rate-limit.trusted-proxies` (`APP_TRUSTED_PROXIES`); default usa só o IP da conexão.
- **Flyway:** `baseline-on-migrate` desligado fora do perfil dev.
- **Cifra e blind index:** `EncryptedStringConverter`/`CryptoUtils` passam a AES-256/GCM com prefixo de versão de chave (`v1:`), leem o formato CBC legado e lançam erro (em vez de devolver o ciphertext) quando a decifragem falha. O `cpf_hash` troca SHA-256 puro por HMAC-SHA256 com pepper (`app.security.cpf-pepper`, **obrigatória e sem valor padrão**); clérigos ganham o mesmo blind index e a busca pública por CPF deixa de decifrar todos os clérigos.
- **PII do DPO e da trilha de consentimento cifrada** (`solicitacoes_dpo`, `historico_consentimentos`); a consulta pública do protocolo devolve nome/e-mail/CPF mascarados. Corrigida a coluna `fieis.responsavel_menor_cpf`, que era cifrada em `VARCHAR(14)`.
- **Portal de consentimento:** máximo de 3 pedidos de código por 15 minutos, resposta anti-enumeração idêntica, contador de tentativas efetivamente persistido (antes revertia junto com a exceção), token de consentimento de uso único, revogação força autorizações a `false`, CPF do responsável do menor validado e IP de origem sem confiar em `X-Forwarded-For`.
- **E-mail real** do código OTP e do comprovante via `spring-boot-starter-mail` (`app.mail.enabled`, `app.mail.remetente`, `spring.mail.*`); por padrão nada é enviado.
- **Anonimização completa** do fiel (CPF hash, nascimento, sexo, dependentes, relações, trilha, conta) e nova anonimização do clérigo com job diário; trilha de consentimento *append-only* por gatilho.
- **DSAR e incidentes:** máquinas de estado, protocolo `DPO-AAAAMMDD-XXXXXXXXXXXX`, prazos de 15 dias e de 3 dias úteis sinalizados; `IncidenteSeguranca` de domínio em uso.
- **Pedidos de OTP atômicos** (advisory lock por titular), **recifragem CBC→GCM** na subida (fiéis, dependentes, clérigos e DPO), **feriados nacionais** no prazo de 3 dias úteis do incidente e portal de consentimento sem revelar o e-mail mascarado (anti-enumeração).
- **Migrações:** V040 (expansão), V041 (migração Java de dados: cifra e rehash, idempotente) e V042 (gatilho append-only).
- **Reserva e Local:** retirada e devolução de ativo restritas a solicitante, coordenador e administração; `ReservaSecurityAdapter` nega acesso (fail-closed) sem usuário autenticado em vez de assumir ADMIN; buffer legado acima de 240 min é limitado na leitura.
- `AuthContext` não persiste mais o `user` (PII) em `localStorage`; o cache legado é purgado no carregamento.

### Modificado
- **Docker:** compose sem credenciais padrão (`.env` obrigatório, `${VAR:?}`), portas de infraestrutura em `127.0.0.1`, `db-seeder` e `ui-dev` apenas no perfil `dev`; `Dockerfile.ui` agora gera build estático servido por nginx sem privilégios (alvo `dev` separado); Loki com retenção de 7 dias; Prometheus autenticado por token; comentário "Spring Boot 3" corrigido. `DOCKER.md` e `docs/guide/docker.md` atualizados.
- **TypeScript:** `target` ES2022; `tsconfig.test.json` checa os arquivos de teste; shim de tipos do Vitest substituído por tipos reais.
- **SpotBugs bloqueante:** `ignoreFailures=false`, com baseline por classe/padrão em `config/spotbugs/spotbugs-filter.xml` (débitos reais sinalizados: `GerenciarRelacionamentoFamiliarUseCase` e `CorrelationIdFilter`).
- **Node 22** alinhado entre CI, READMEs, `engines` e `Dockerfile.ui`; `AGENTS.md` raiz ajustado: Convention Plugins em `build-logic` só ao surgir o segundo módulo Gradle.
- `Projetos.tsx` passa a usar adapter e hooks do contexto `projeto`; detecção de erro HTTP em `errorUtils`/`useEventoCrud` sem importar Axios.

### Corrigido
- **Autorização e escalonamento de privilégios (backend):**
  - `iam`: redefinição administrativa de senha restrita a `ADMIN` (qualquer conta) e `PAROCO` (apenas contas sem papel global); coordenador não redefine mais senhas.
  - `organizacao`: remoção de vínculo valida que o vínculo pertence ao fiel da rota e que o ator coordena a organização dele (IDOR). Vínculo administrativo: coordenação só pelo Pároco/Bispo e com idoneidade; membros de conselho só por Pároco/Admin.
  - `clero`: conferir ou mudar a função de um clérigo exige Pároco ou Bispo; reenviar a mesma função não fecha/reabre o encargo; um único Pároco/Administrador Paroquial ativo.
  - `membro`: `/membros` não atribui mais `COORDENADOR` nem papéis de conselho (nem reativa vínculos de liderança); promoção a coordenador só pelo Pároco/Bispo e com limite de um coordenador ativo por organização.
  - `aprovacao`: decisão só aceita `APROVADA`/`REPROVADA`; reprovação exige parecer; payload ilegível ou verificação de conflito impossível bloqueia a aprovação (falha fechada); Bispo Diocesano reconhecido como aprovador; listagens restritas a quem decide ou ao solicitante, sem detalhe técnico de falha para os demais.
  - `calendario`: `EventoActorContextResolver` nega acesso a principal sem papel reconhecido em vez de assumi-lo coordenador.
  - `membro`/`organizacao`: vice-coordenação (secretário de grupo) passa a exigir idoneidade (RN-MEM-04) na promoção e no vínculo administrativo e deixa de ser atribuível em `/membros`; homologar, vetar e encerrar mandato de coordenação é só do Pároco (RN-ORG-05), o Bispo apenas propõe.
  - `fiel`: auditoria de relacionamento familiar não falha mais quando a origem não tem unidade territorial (NPE apontado pelo SpotBugs).
  - `fiel`: consulta por papel (completa, contato do grupo ou somente id e nome) e papéis globais não são mais limitados pela organização do vínculo.
- **Reserva e Local (consistência):**
  - `POST /api/v1/reservas` não aceita mais `eventoId` nem `grupoRecorrenciaId`: qualquer solicitante se autoconfirmava informando um evento. Esses vínculos só nascem pela integração com eventos e pela série recorrente.
  - Dupla reserva: a criação passa a bloquear a linha do local/ativo antes de consultar conflitos (teste de concorrência com Testcontainers). A janela de busca deriva do buffer máximo (240 min, agora imposto pelo `IntervaloReserva`) em vez de ±4h fixas.
  - `ReservaCriacaoService` único para pedido avulso, série recorrente e eventos: valida existência/atividade/`reservavel` do item, conflito, janela de manutenção do ativo e publica `RESERVADO`. A integração com eventos deixou de gerar `UUID` aleatório para solicitante, operador e pastoral (falha de imediato) e a cascata não tenta mais cancelar reservas retiradas ou finalizadas.
  - Reserva `RETIRADO` não pode ser cancelada; transições de estado ilegais respondem 400 (antes 500).
  - Expiração de pendentes: uma transação por reserva, sem `catch (Exception ignored)`, e pedido feito com menos de 48 h de antecedência só expira no início.
  - Corrida manutenção × reserva: `EnviarAtivoParaManutencao` bloqueia a linha do ativo, a mesma tomada na criação de reservas.
  - Local: inativação/exclusão consideram reservas em aberto; removida a remoção física (`LocalRepository.delete`).
- **Importação em lote respeita as regras do domínio de destino:**
  - Eventos importados passam pelo caso de uso de criação do calendário (autorização, ano paroquial fechado, conflito e esteira de aprovação); o status deixa de vir da planilha.
  - Fim dos valores assumidos em silêncio (tipo de organização, organização responsável, organização-mãe, catálogo oficial, datas, categoria): a linha é rejeitada com mensagem clara.
  - O dry-run usa o mesmo parse e as mesmas validações da confirmação.
  - A confirmação grava cada linha em transação própria e devolve o total importado, o total enviado para aprovação e os erros por linha (corrige `UnexpectedRollbackException` e perda do lote); a UI exibe as linhas rejeitadas.
  - Importação de membros delega a `AdicionarVinculoUseCase` e nunca atribui coordenação, vice-coordenação nem papéis de conselho.
  - Entrada endurecida: corpo validado, limites de 2 MB e 1.000 linhas, sem ator padrão `system_admin`, sem PII em log.
  - Modelos de planilha corrigidos (papéis válidos; colunas de setor, subtipo e justificativa).
  - UI de importação deixa de oferecer o tipo "Usuários", inexistente no backend.
  - Chave de idempotência de evento excluído é descartada, permitindo reimportá-lo (antes o replay falhava).
  - `OrganizacaoService` audita com o principal autenticado (ou `sistema` sem autenticação) em vez do ator fixo `admin`.
  - **Contrato:** `POST /api/v1/importacao/confirmar` passa a receber `{ "itens": [{ "linha", "dados" }] }` e a responder `{ registrosImportados, enviadosParaAprovacao, erros[] }`.
- **Fuso horário único de negócio:** novo `RelogioNegocio` (relógio + `America/Sao_Paulo`, configurável em `app.timezone.output`) usado no ano paroquial de eventos e projetos, exportação mensal/anual, recorrência (dia civil e horário local preservados), janelas e métricas do painel, aniversariantes (29/02 comemora em 28/02 em ano não bissexto) e crons da recorrência anual e da ativação de projetos.
- **Recorrência anual:** as ocorrências materializadas passam pela detecção de conflito (as conflitantes não são geradas), herdam ativos e envolvidos e criam a reserva de local; a criação de uma série gera só a regra afetada e não há mais consulta por data.
- Rotina anual de recorrência: cada ocorrência em transação própria (falha isolada e registrada); fuso da paróquia também em `PeriodoProjetoVincularPolicy`, `AnoParoquialFechadoPolicy`, `MotorLiturgico` e nos serviços de ano paroquial (rollover com cron no fuso); cache de aniversariantes com o dia de negócio na chave.
- `CriarEventoUseCase` com construtor único e dependências obrigatórias (sem fallback que silenciava a detecção de conflito).
- **Painel:** eventos cancelados fora das métricas; "pendentes de aprovação" do projeto conta aprovações pendentes; escopo organizacional aplicado a fiéis e aprovações (resumo e pendências de homologação); engajamento exige fiel ativo; ocupação de ambientes derivada de reservas de local por organização responsável, com sobreposições unidas; consultas agregadas no lugar de `findAll()` e N+1 de projetos.
- **Projeto:** redefinir o período revalida os eventos vinculados (RN-PROJ-03); a transferência de responsável exige alçada sobre a organização de destino, existente e ativa; a ativação automática usa `Projeto.iniciar()`.
- **Sacramento:** a certidão anexa as ressalvas atestadas ao texto.
- **ArchUnit deixava de analisar o código (regras vacuosas):** o ArchUnit 1.4.0 não lê bytecode do Java 25 e importava 0 classes, então todas as regras passavam sem verificar nada (mascarado por `archRule.failOnEmptyShould=false`). Atualizado para ArchUnit 1.4.2 (`libs.versions.toml`) e `failOnEmptyShould=true`; regra sem classes analisadas agora falha.
- **Pureza do domínio:** a normalização de enums (`EnumRequestNormalizer`) passa para `support.domain` (função pura); `@JsonCreator`/`@JsonValue` saem dos 13 enums de domínio e o vínculo JSON fica em mix-ins `@JacksonMixin` por contexto na camada `api` (desserialização das requisições inalterada); a policy de gerenciamento de usuários do IAM lança `GerenciamentoUsuarioNegadoException` em vez da `AccessDeniedException` do Spring, mapeada para 403/`ACCESS_DENIED` no `SecurityExceptionHandler` (corpo idêntico).
- **Auditoria manual removida:** casos de uso, mappers e serviço de idempotência não preenchem mais `criadoEmUtc`/`atualizadoEmUtc`/`criadoPor`; os setters de `BaseAuditableEntity` são `protected` e os aliases `setCreatedAt`/`setUpdatedAt` foram removidos. Os construtores de reidratação das entidades mantêm o instante já persistido para o `merge`.
- **`@Order` dos advices:** segurança 1, contextos 2, validação 3, global `LOWEST_PRECEDENCE` explícito (substitui o `@Order()` vazio).
- `FielViewModal` e `ClerigoViewModal`: `useQuery` chamado após retorno antecipado (violação de rules-of-hooks).

---

## [0.12.1] - 2026-10-25
