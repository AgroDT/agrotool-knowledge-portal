# План remediation v3: UI beta → accepted stable

Дата: 2026-08-10
Статус: этапы A–B и design/labels follow-up реализованы в PR #26; этап C ожидает внешние gates
Начальная ветка: `feat/portal-ui-v3.1-remediation`
Data baseline: immutable `3.0.0+20260808`

Дополнительное evidence от 2026-08-11:
[design/labels/group parameters completion](./PORTAL_V3_1_DESIGN_LABEL_COMPLETION_20260811.md).

## 1. Цель и неизменяемые решения

Цель — закрыть разрыв между формальными release gates и пятью реальными
пользовательскими задачами, не меняя историю stable data release и не ослабляя
научную/public границу.

- data release и UI release получают независимые статусы;
- beta публикуется как `portal-ui-v3.1.0-beta.N`;
- accepted UI публикуется как `portal-ui-v3.1.0` только после owner review;
- новый scientific/default version context принимается только allowlist-пакетом;
- core navigation, catalogues, evidence и D-30 routes работают без graph/JS;
- critical UX budgets fail closed;
- работа выполняется только в публичном checkout и GitHub repository.

## 2. Публичные контракты

### UI build identity

`/portal-build.json` содержит schema/UI version, channel, acceptance status,
data release ID, exact source commit/timestamp, acceptance report и known
limitations. `stable` допустим только вместе с `accepted` и непустой ссылкой на
датированный acceptance report.

### Component version context и resolution

Новый allowlisted `component_version_contexts` задаёт component, line, target
version, сравнимую version scheme, localized label, default, evidence/source и
limitations. Для каждой активной пары component × line существует хотя бы один
контекст и ровно один default.

Derived `component_state_resolutions` содержит status
`last_known | conflict | unknown`, applicable/selected/excluded events,
decision trace, resolver/hierarchy versions и input IDs/hashes.

Порядок resolver: lifecycle/component/line → version applicability → authority
внутри line → дата внутри одного evidence class → сохранение применимых
conflicts. Opaque range не сравнивается неявно и блокирует выпуск.
Несовместимые одинаково применимые состояния без взаимной conflict-связи,
non-reciprocal conflict и context scope mismatch также являются ошибкой
пакета, а не публикуемым `unknown`. Допустимые причины `unknown` ограничены
отсутствием контекста или применимого evidence.

### Evidence-aware search

Canonical route — `/[lang]/evidence/`; `/search/` использует тот же engine.
Build создаёт locale/release manifest, query shards и пять prepared answer
artifacts. Answer states: `positive`, `partial`, `ambiguous`, `no_answer`.
Overview является extractive и всегда содержит algorithm version, input IDs,
limitations и точечные evidence/source links.

### Локализация

Presentation helper возвращает `{ text, usedLocale, status }`. Русский fallback
на другой locale получает `lang="ru"`, видимый `fallback_ru` и никогда не
стилизуется как approved translation.

## 3. Порядок pull requests

### PR 1 — governance и честный beta status

- сохранить оценку аудита и reproducibility report;
- обновить authoritative contracts, status/traceability и superseded reports;
- добавить `/portal-build.json`, UI version и beta strip на всех страницах;
- развернуть beta без изменения immutable v3 payload/current pointer.

Exit: ни один maintained artifact не называет UI принятым; v3 hashes неизменны.

### PR 2 — schemas, resolver и localization

- schemas/tests/generated types добавляются до новых public fields;
- synthetic fixtures покрывают version contexts и resolution traces;
- build-time resolver заменяет browser/date-only выбор;
- live data без нового context показывает честное `unknown`, а не выдуманный
  default;
- structured localization сохраняется до presentation layer.

Exit: negative tests покрывают неприменимую новую версию, более сильное старое
evidence, reciprocal conflict, unlinked incompatible states, missing event,
opaque range и cross-line leak; package-invalid outcomes останавливают build.

### PR 3 — evidence и единый search

- search и пять вопросов помещаются в первый viewport;
- evidence summary, claim type, source, locator, applicability и limitations
  видимы пользователю;
- works переходят в отдельный paginated catalogue;
- prepared question routes обеспечивают no-JS acceptance;
- один index/engine заменяет две расходящиеся реализации.

Exit: не менее 15 D-30 cases на каждую locale покрывают четыре answer states;
summary присутствует в видимом `textContent`.

### PR 4 — catalogues, community, open work и mobile

- collection cards получают локализованные названия;
- works поддерживает FR-002 filters, pagination и shareable URL;
- no-JS сохраняет paginated catalogue и single-facet routes;
- community показывает 30 verified persons на страницу, provisional — opt-in;
- person/group pages показывают evidence-backed roles/memberships/limitations;
- open-work получает zero/scope/stale/archive states;
- raw enums заменяются централизованными human labels;
- mobile использует native disclosure navigation и компактный language menu.

Exit: FR-002/003/004 и mobile/no-JS flows проходят browser assertions.

### PR 5 — cluster-first graph, scale и budgets

- production builder использует тот же deterministic shard/chunk code, что
  scale fixture;
- graph index начинает с cluster manifest и lazy details;
- projection IDs остаются вторичным полем, старые URLs совместимы;
- graph/table/text/SVG/PNG используют один semantic state;
- downloads и большие accessible tables paginated;
- machine-readable route budget report блокирует regressions.

Exit: FR-022, URL round-trip, parity и 10× maintained-template tests проходят.

### PR 6 — accepted stable

- принят новый allowlist input с version contexts;
- при изменении data schema выпускается новый immutable data release, не
  переписывающий `3.0.0+20260808`;
- полный Windows/Linux `npm run check` зелёный;
- владелец подписывает пять flows на 1440×900 и 390×844;
- tag `portal-ui-v3.1.0`, GitHub Release и Pages указывают на exact commit;
- финальный reproducibility report связывает CI, hashes, acceptance и limits.

## 4. Fail-closed budgets

| Route class | Raw/gzip HTML | DOM | Focusable | Initial rows | Initial height |
|---|---:|---:|---:|---:|---:|
| Core/index/catalogue | 250/80 KiB | 2 000 | 80 | 50 | 12 viewports |
| Detail/graph | 500/150 KiB | 3 500 | 120 | 100 | 24 viewports |

Дополнительно:

- primary task полностью находится в первом viewport на 1440×900 и 390×844;
- после skip link primary control достигается не более чем за три Tab;
- home JS ≤150 KiB gzip;
- component map, evidence и graph index JS ≤100 KiB gzip;
- lazy graph workbench JS ≤250 KiB gzip;
- cluster manifest/detail/search shard ≤500/250/750 KiB gzip;
- проверки выполняются для RU/EN/ES/ZH и блокируют merge/release.

## 5. Финальная приёмка

Owner checklist фиксирует exact commit, UI/data versions, дату и pass/block для
истории, состояния компонента, методов/публикаций, людей/групп и открытой
работы. Для каждого flow проверяются понимание, завершение задачи, переход к
evidence/source, mobile, stable URL и no-JS equivalent. Любой critical block
оставляет UI в beta.

Отдельная NVDA/JAWS-сессия, GitHub App, live GitHub fetch, GitLab и внешний
biography crawl не являются gate или частью реализации.

## 6. Статус выполнения на 2026-08-10

Code commit `e3063ea1b5953ed1ccfe8ec137e9ef00bec2b091` завершает автоматизируемую
часть этапов A–B. Полный локальный `npm run check` прошёл с exit code `0` за
647,3 секунды. Детальное сопоставление результата с этим планом сохранено в
[PORTAL_V3_REMEDIATION_COMPLETION_AUDIT_20260810.md](./PORTAL_V3_REMEDIATION_COMPLETION_AUDIT_20260810.md).

Проверенный PR head `ba90d03d1f6210128728ae9f90eb75cd2c78f43e` прошёл обе exact-head
GitHub Actions matrices: push run `31414456087` и PR run `31414461159` имеют
`SUCCESS` на Ubuntu и Windows; PR #26 имеет merge state `CLEAN`. Следующий
gate — разрешённый merge и live-проверка Pages beta.

Этап C не начат и не может быть объявлен выполненным до одновременного
появления нового allowlist package с `component_version_contexts` и подписанной
датированной D-48/D-49 owner acceptance. До этого интерфейс остаётся
`3.1.0-beta.1 / not_accepted`; stable tag/release не создаётся.

Обновление 2026-08-11: consumer-side v4 inventory, schemas, generated types,
semantic gates и точная процедура внешней поставки подготовлены в
[COMPONENT_VERSION_CONTEXTS_INTAKE.md](./COMPONENT_VERSION_CONTEXTS_INTAKE.md).
Это снимает неопределённость формата приёма, но не заменяет сам production
allowlist package и не закрывает D-48/D-49.

Обновление 2026-08-11: stable activation path теперь требует
machine-readable D-48/D-49 record, public GitHub owner evidence, exact reviewed
beta commit и metadata-only diff. Процедура зафиксирована в
[UI_ACCEPTANCE_ACTIVATION.md](./UI_ACCEPTANCE_ACTIVATION.md). Это подготавливает
gate, но не заменяет фактическое решение владельца.

Обновление 2026-08-11: повторный Stage C audit обнаружил, что executable
activation gate не проверял обязательную связь stable UI с полным production
v4 context release. Branch `fix/stable-ui-v4-context-gate` добавляет
fail-closed schema/count/inventory check; подробности и актуальная матрица C1-C6
зафиксированы в
[PORTAL_V3_1_STAGE_C_READINESS_AUDIT_20260811.md](./PORTAL_V3_1_STAGE_C_READINESS_AUDIT_20260811.md).
