# Трассируемость решений D-01—D-65 для vNext

Дата: 2026-08-07; аудит статусов обновлён 2026-08-11
Статус: обязательная карта реализации и приёмки; data v3 stable, UI beta

Источник решений —
[продуктовое интервью](./PORTAL_PRODUCT_INTERVIEW_20260807.md), проверенное в
[критике интервью](./PORTAL_INTERVIEW_CRITIQUE_20260807.md). Пути ниже являются
обязательными целевыми артефактами. Строка не считается выполненной до появления
указанного файла и воспроизводимого evidence; наличие документа с планом не
равно реализации.

Сокращения: `C` — schema/contract, `D` — derived data, `UI` — page/component,
`T` — automated test, `R` — owner/design review.

| Решение | Проверяемое требование | Целевой артефакт | Evidence при приёмке | WP |
|---|---|---|---|---:|
| D-01 | Портал ставит развитие AgroTool в центр | `src/pages/[lang]/development/`, home map | flow «история»; link/build test | 4–5 |
| D-02 | Автоматизация обрабатывает только разрешённые события | v3 manifest + snapshot validators | reject unsourced/runtime harvest input | 1, 3 |
| D-03 | Редкость создаёт typed candidate, не «пустоту» | `gap_candidates` C/UI | negative wording/schema tests | 1, 6 |
| D-04 | Четыре линии связаны, но независимы | component/state C; map UI | independent-line fixture assertions | 1, 4 |
| D-05 | Software Release меняет только software line | state derivation | applicability unit test | 3 |
| D-06 | Первый слой оптимизирован для нового читателя | Open Design brief; home | owner five-minute review | 2, 4 |
| D-07 | Главная даёт карту AgroTool | overview component view | desktop/mobile/no-JS flow | 2, 4 |
| D-08 | Нет verified synthesis без human approval | evidence overview contract | reject `verified` machine result | 1, 3 |
| D-09 | Stable components отделены от release mappings | components/mappings C | mapping/reference tests | 1 |
| D-10 | Release обновляет mappings, не ontology автоматически | mapping event rules | split/module negative fixture | 1, 3 |
| D-11 | Software mappings принимаются из manifest snapshot | mapping C + issue/release snapshot | manifest allowlist validation | 1 |
| D-12 | Нет единого maturity score | component detail line states | UI assertion; no composite field | 4 |
| D-13 | Отсутствие данных показывается как unknown | state derivation/UI vocabulary | no-record fixture | 3–4 |
| D-14 | Старое состояние маркируется last known | state event derivation | stale/last-known time test | 3–4 |
| D-15 | Historical stage требует доказанного изменения | historical_stages v3 C/UI | evidence/applicability negative tests | 1, 4 |
| D-16 | Терминологическое совпадение остаётся кандидатом | candidate mapping/status | reject fact/verified promotion | 1, 3 |
| D-17 | Противоречия показываются с границами | state conflict model/UI | competing evidence fixture | 1, 3–4 |
| D-18 | Открытая работа ведёт в публичный GitHub | open-work page | allowlisted URL/link test | 6 |
| D-19 | Все open Issues — только «открытая работа» | issue snapshot UI copy | forbidden-readiness text test | 6 |
| D-20 | Название — «кандидат открытого направления» | gap UI vocabulary | locale assertions | 4, 6 |
| D-21 | Gap algorithm использует matrix component × line | deterministic gap builder | algorithm/input hash fixture | 3, 6 |
| D-22 | Candidate видим после fail-closed release gates | gap status/lifecycle | positive and critical-negative gates | 1, 6 |
| D-23 | Поиск начинает с краткого overview и sources | search UI/index | five scenario tests | 5 |
| D-24 | Overview не выдаётся за verified claim | evidence overview label/provenance | copy/schema negative test | 3, 5 |
| D-25 | На главной compact map, не full graph | home + expert route | initial bundle assertion | 4, 7 |
| D-26 | Full scientific graph отсутствует в first screen | lazy graph boundary | no Cytoscape/home chunk test | 7–8 |
| D-27 | Expert graph начинается с clusters | cluster manifest | scale/browser initial-state test | 7 |
| D-28 | Выбор даёт focus и context card | graph island + accessible equivalent | mouse/keyboard/table parity | 7 |
| D-29 | URL восстанавливает semantic graph state | graph URL codec | round-trip/stale URL tests | 7 |
| D-30 | Пять эталонных вопросов имеют positive/ambiguous/no-answer | search fixtures/spec | 15 scenario assertions × locales | 5 |
| D-31 | Public workflow не изобретает component entities | release diff validator | reject derived new component | 1, 3 |
| D-32 | Event применяется по version applicability | state derivation | old-version/newly-found fixture | 3 |
| D-33 | Authority выше простой даты | evidence hierarchy config | newer-low/older-high conflict test | 1, 3 |
| D-34 | Каждая линия имеет свою evidence hierarchy | v3 config/schema | cross-line inheritance negative test | 1, 3 |
| D-35 | Immutable snapshot и live activity различимы | release UI/architecture | no live read; snapshot timestamp | 1, 4 |
| D-36 | External Releases/Issues поступают snapshot package | issue/mapping snapshot C | source identity/hash/licence tests | 1 |
| D-37 | Person roles разделены и evidence-backed; metrics не становятся ranking | person_role_assertions C/UI + aliases/sources/metrics presentation | author-order/centrality/no-ranking negative tests | 1, 6 |
| D-38 | Algorithmic group всегда hypothesis; lineage/evidence/run details не скрыты | group page vocabulary + sources/layers/lineage + published run ledger | status/label/parameter/source/zero-state locale tests | 6 |
| D-39 | Contact не inferred; участие через Issue | group/open-work UI | no email/inferred-contact scan | 6 |
| D-40 | Readiness новичка не оценивается | open-work card | forbidden copy/property test | 1, 6 |
| D-41 | Gaps разделены по семантическим типам | gap_candidates C/UI | enum and no-composite-score tests | 1, 6 |
| D-42 | Опровергнутый candidate архивируется с причиной | gap lifecycle | resolved/rejected/reclassified fixtures | 1, 3, 6 |
| D-43 | Gates не создают verified domain truth | v3 status vocabulary | reject invalid status transition | 1 |
| D-44 | Краткий ответ — reproducible evidence overview | overview builder/UI | algorithm/input/limitation assertions | 3, 5 |
| D-45 | Public builder только выбирает allowlisted fields | overview builder | output token/source subset test | 3 |
| D-46 | Update trigger — explicit package/commit/tag/dispatch | workflows/governance | no schedule/API harvest audit | 8 |
| D-47 | Critical schema/provenance/privacy/licence errors block | v3 release validator | one negative fixture per gate | 1, 8 |
| D-48 | Приёмка проверяет понимание, задачу, доказательство | owner acceptance checklist | signed dated review | 2, 4, 8 |
| D-49 | UX принимается владельцем, без внешней validation claim | design/release limitations | owner review + limitation text | 2, 8 |
| D-50 | Архитектура выдерживает минимум 10× | scale fixture | CI scale report | 1, 5, 7–8 |
| D-51 | Full graph использует aggregation и lazy details | cluster/chunk manifests | network/bundle scale assertions | 7–8 |
| D-52 | Основной сценарий работает без graph/JS | static routes/tables/SVG | no-JS browser suite | 4–8 |
| D-53 | Original content, labels и fallback/status видимы | i18n/search/UI | locale/enum/fallback/title tests | 4–5, 8 |
| D-54 | Геофункциональность отсутствует в scope | product brief/non-goals | source/dependency review | 0, 8 |
| D-55 | Первый slice содержит 3–5 evidence-rich components | production v3 package | end-to-end component trace test | production |
| D-56 | Full graph находится в expert section | route/nav/home | link and initial-load test | 4, 7 |
| D-57 | Gates проверяют contract, но не выбирают ontology | ADR/schema docs | conflicting-valid-views fixture | 0–1 |
| D-58 | Несколько component views доступны одновременно | component_views C/UI | two-view fixture and comparison route | 1, 4 |
| D-59 | Default не выбирается по размеру | portal config | larger-nondefault fixture | 1, 3 |
| D-60 | Config содержит ровно один valid default view | portal config validator | missing/multiple/dangling negative tests | 1 |
| D-61 | Pilot выбирается по сквозной доказанности | release selection report | completeness matrix and no-fabrication gate | production |
| D-62 | Expert default — A+B verified | expert graph config | default projection contract test | 7 |
| D-63 | Строгие non-goals не реализуются скрыто | brief, dependency/source audit | accounts/backend/crawl/generative scan | 0, 8 |
| D-64 | Mobile выполняет полную задачу | responsive UI/graph | mobile flow, reflow and budget tests | 2, 4–8 |
| D-65 | Computation fact отделён от domain interpretation | status C/UI | computation/candidate wording tests | 1, 3–6 |

## Сквозные release gates

До stable v3 release каждая строка получает один из статусов:

- `automated-pass` — указанный тест прошёл на exact commit;
- `review-pass` — владелец принял датированный артефакт;
- `not-applicable` — только с публичным обоснованием;
- `blocked` — критерий не выполнен, stable release запрещён.

Итоговая заполненная матрица и ссылки на CI включаются в датированный
reproducibility report. Production data gate D-55/D-61 нельзя закрыть
синтетическим fixture.

## Проверка beta-кандидата после remediation от 2026-08-10

| Блок | Статус | Причина |
|---|---|---|
| Data contract/privacy/provenance | `automated-pass` | immutable v3 release и CI подтверждены |
| D-18/D-19 open-work semantics | `automated-pass` | нулевой snapshot имеет count, scope, immutable/stale explanation и archive state |
| D-23/D-24/D-30/D-44/D-45 search | `automated-pass` | release/locale manifests, query shards, visible summary, четыре answer states, 15 cases × 4 locales, combined URL filters и prepared no-JS routes |
| D-27/D-28/D-51 expert graph | `automated-pass` | production начинает с 21 overlapping clusters и загружает адресуемые chunks; projection URLs сохранены |
| D-32/D-33/D-34 resolver algorithm | `automated-pass` | schema v4, build-time `/component-state-resolutions.json`, input hashes и applicability → line-specific authority → date → conflicts покрыты negative unit tests |
| Production component version contexts | `external-blocked / receiver-and-protocol-rehearsed` | immutable data v3 не содержит нового allowlisted context; UI честно показывает `unknown`; полный synthetic v4 release/portal rehearsal проверяет inventory, determinism, validator, resolution, links, WCAG и no-JS по [intake report](./PORTAL_V3_1_V4_INTAKE_REHEARSAL_20260812.md), а [A/B protocol rehearsal](./PORTAL_V3_1_V4_RELEASE_PROTOCOL_REHEARSAL_20260812.md) проверяет preview selection, commit A identity, immutable payload и ровно три metadata paths commit B; production package всё ещё должен поступить отдельным external release PR |
| D-48/D-49 owner acceptance | `external-blocked / gate-ready` | signed dated review отсутствует; schema, exact-flow record, reviewed-commit ancestry и metadata-only activation gate готовы по [UI_ACCEPTANCE_ACTIVATION.md](./UI_ACCEPTANCE_ACTIVATION.md) |
| D-50 scale/maintained-route budgets | `automated-pass` | 10× artifacts и production HTML/DOM/focus/height/JS budgets fail closed |
| D-37 person evidence and metrics | `automated-pass` | profiles показывают aliases, works/memberships, evidence-backed roles, public sources и опубликованные graph metrics с definition/filters/projection; metrics явно не доказывают качество, вклад или лидерство и не образуют leaderboard |
| D-38 group semantics | `automated-pass` | group остаётся `working_hypothesis`; видимы sources, evidence layers, lineage и honest zero states; allowlisted run IDs разрешаются в ledger с algorithm, implementation, seed, resolution, thresholds, versions и input hash |
| D-53 locale fallback and labels | `automated-pass` | presentation сохраняет `usedLocale`, `lang` и видимый `fallback_ru`; raw enums имеют четырёхъязычные labels, неизвестные значения не повышают статус; ES/ZH editorial approval не заявлен |
| D-64 mobile | `automated-pass` | native disclosure, 390×844 first-task и route budgets проходят; owner mobile flow остаётся в D-48/D-49 |

`blocked` строки запрещают только accepted/stable UI classification. Они не
отзывают уже опубликованный immutable data package. Актуальный порядок
исправления задан в
[PORTAL_V3_REMEDIATION_PLAN_20260810.md](./PORTAL_V3_REMEDIATION_PLAN_20260810.md),
автоматическое evidence — в
[beta verification report](./PORTAL_V3_1_BETA_VERIFICATION_20260810.md), а
ручной gate — в
[owner acceptance checklist](./PORTAL_V3_1_OWNER_ACCEPTANCE_20260810.md).
Follow-up по maintained Open Design handoff, публичным labels и параметрам групп
зафиксирован в
[PORTAL_V3_1_DESIGN_LABEL_COMPLETION_20260811.md](./PORTAL_V3_1_DESIGN_LABEL_COMPLETION_20260811.md).
