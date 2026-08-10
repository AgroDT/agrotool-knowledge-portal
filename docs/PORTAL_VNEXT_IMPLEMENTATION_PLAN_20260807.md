# План итерации vNext «Карта и доказательства»

Дата: 2026-08-07
Статус: исторический план vNext; после production-аудита продолжен планом
`PORTAL_V3_REMEDIATION_PLAN_20260810.md`
Рабочая ветка: `feat/portal-vnext-map-evidence`
Production baseline: `main` `55e2a25ab7df7470fd974ef7ac08d3f71a22c054`,
public release `2.0.0+20260807`
Production Pages: <https://agrodt.github.io/agrotool-knowledge-portal/>

## 1. Цель и правила выполнения

Цель — выпустить следующий стабильный портал, в котором новый читатель за пять
минут получает понятную карту AgroTool, прослеживает доказанные изменения,
проверяет состояние компонентов, находит источники и открытую работу, а эксперт
исследует полный граф отдельно.

Работа выполняется последовательно по пакетам WP0–WP8. Переход к следующему
пакету разрешён после выполнения exit gate предыдущего либо после отдельного
документированного решения о безопасном параллельном выполнении.

Обязательные инварианты:

- production v2 immutable и остаётся рабочим до отдельного v3 release;
- v3 включается feature detection по manifest/schema, а не по предположению;
- новые scientific facts поступают только в allowlisted package;
- synthetic fixture никогда не становится production data;
- отсутствие данных означает `unknown`;
- public workflow не читает private corpus или внешний model repository;
- Open Design используется для проектирования, но не становится зависимостью
  runtime/build/release;
- core pages, evidence и navigation работают без Cytoscape и без JavaScript.

Нормативные документы:

- [техническое задание](./TECHNICAL_SPECIFICATION.md);
- [проектные решения](./PROJECT_DECISIONS.md);
- [контракт публичных данных](./PUBLIC_DATA_CONTRACT.md);
- [архитектура](./PORTAL_ARCHITECTURE.md);
- [методика графа](./RESEARCH_GRAPH_METHOD.md);
- [управление выпусками](./RELEASE_GOVERNANCE.md);
- [продуктовый бриф vNext](./PORTAL_VNEXT_PRODUCT_BRIEF.md);
- [ADR-0004](./ADR-0004-PORTAL-VNEXT-KNOWLEDGE-MODEL.md);
- [трассируемость D-01—D-65](./PORTAL_VNEXT_REQUIREMENTS_TRACEABILITY.md).

## 2. Базовые контрольные точки

| Контрольная точка | Зафиксированное состояние |
|---|---|
| Public GitHub | `https://github.com/AgroDT/agrotool-knowledge-portal` |
| Main на старте | `55e2a25ab7df7470fd974ef7ac08d3f71a22c054` |
| Stable data | `2.0.0+20260807` |
| Pages | `https://agrodt.github.io/agrotool-knowledge-portal/` |
| Package manager | npm, lockfile обязателен |
| Runtime baseline | Node 24.18.x, npm 11.18.x, Astro 7.1.4 |
| Graph runtime | Cytoscape.js 3.34.0, только lazy expert island |
| Локали | `ru`, `en`, `es`, `zh-Hans` |
| Scale target | минимум 12 220 works и 8 080 persons |

Любое утверждение о drift-prone GitHub/Pages состоянии перепроверяется перед
публикацией и отражается в датированном reproducibility report.

## 3. WP0 — согласование продукта, требований и границ

### Задачи

1. Создать ветку `feat/portal-vnext-map-evidence` от синхронизированного main.
2. Зафиксировать исходные main SHA, stable release, Pages URL и CI state.
3. Добавить в репозиторий аудит, карту доказательств, интервью и его критику.
4. Создать этот план и
   [продуктовый бриф](./PORTAL_VNEXT_PRODUCT_BRIEF.md).
5. Принять
   [ADR-0004](./ADR-0004-PORTAL-VNEXT-KNOWLEDGE-MODEL.md) о четырёх линиях,
   нескольких component views, mappings, evidence hierarchy и разделении
   immutable/live.
6. Обновить ТЗ, решения, архитектуру, public contract и release governance.
7. Связать D-01—D-65 со schemas, pages, scripts и tests в отдельной матрице.
8. Зафиксировать правило feature detection v3 и неизменность production v2.

### Результаты

- все продуктовые решения имеют единственную актуальную интерпретацию;
- данные, интерфейс и приёмочные tests связаны до написания v3-кода;
- отсутствуют незафиксированные решения, меняющие schema или основной UX.

### Проверка

- Markdown links не имеют битых локальных целей;
- `git diff --check` проходит;
- документация не обещает реальные component IDs до allowlisted v3 package;
- private/GitLab действия и GitHub Apps отсутствуют в плане выполнения.

### Exit gate

WP0 завершён после bounded documentation commit и review согласованности всех
авторитетных документов.

## 4. WP1 — public data contract v3, типы и fixtures

### 4.1. Схемы v3

Создать неизменяемый namespace `schemas/v3` и schemas:

- `components.schema.json`;
- `component_views.schema.json`;
- `component_mappings.schema.json`;
- `component_state_events.schema.json`;
- `person_role_assertions.schema.json`;
- `gap_candidates.schema.json`;
- `issue_snapshots.schema.json`;
- `portal_config.schema.json`;
- `historical_stages.schema.json` v3;
- `public-data.schema.json` v3.

Обновить manifest contract так, чтобы v3 release явно перечислял версии новых
таблиц и algorithms. v1/v2 schemas не изменять.

### 4.2. Семантические инварианты

Validators должны проверять:

- stable IDs, unique IDs и referential integrity;
- component split/merge/deprecation history без переиспользования ID;
- существование view и каждого referenced component;
- совместимость mapping с line, version range и source/evidence;
- ровно один существующий default view в portal config;
- state event применим только к явно названной line/component/version;
- отсутствие evidence не превращается в отрицательный статус;
- evidence classes и priority rules разделены по линиям;
- conflict не стирает competing evidence;
- person role не выводится из author order или network metric;
- issue snapshot имеет allowlisted repository identity и `captured_at`;
- gaps имеют тип, algorithm/version/input hashes и archive reason;
- privacy, licence, provenance, URL и denylist правила fail closed.

### 4.3. Типы и loaders

`scripts/generate-public-types.mjs` должен генерировать TypeScript declarations
для v3. Loader не должен читать новые файлы до успешной проверки v3 bundle.

### 4.4. Fixtures

Создать:

- малый synthetic v3 fixture с 3–5 вымышленными компонентами, минимум двумя
  views, mappings, independent states, conflict, unknown, role, gap и Issue;
- negative fixtures на каждое критическое правило;
- deterministic scale fixture: 12 220 works, 8 080 persons и пропорциональные
  связи/chunks без реальных private records.

Fixtures генерируются скриптом из стабильного seed; большие generated files не
обязаны коммититься, если CI воспроизводимо строит их локально.

### Проверки

- schema positive/negative tests;
- reference, version-applicability и evidence hierarchy tests;
- denylist/privacy/licence/provenance tests;
- double-build byte parity;
- generated TypeScript compile;
- v1/v2 regression suite.

### Exit gate

WP1 завершён, когда synthetic v3 release проходит все gates, каждый negative
fixture отклоняется ожидаемой причиной, а production v2 проходит без diff.

## 5. WP2 — Open Design и UX specification

### 5.1. Preflight

1. Проверить доступность Open Design MCP в текущей сессии.
2. При отсутствии MCP открыть установленное desktop-приложение.
3. Не блокировать репозиторную работу на интеграции: обязательный результат —
   экспортированные артефакты, а не конкретный канал управления приложением.

### 5.2. Артефакты

Создать `design/portal-vnext/`:

```text
design/portal-vnext/
  README.md
  brief.md
  flows/
  wireframes/
    desktop/
    mobile/
    no-js/
  prototypes/
  ui-spec.md
  assets/svg/
  assets/png/
  decision-log.md
```

Обязательные flows соответствуют пяти вопросам D-30. Для каждого flow нужны
happy path, ambiguous/partial и no-answer или stale state.

### 5.3. Экраны и состояния

Спроектировать:

- home/component map;
- model development timeline;
- component status/detail;
- evidence-aware search;
- people and group-hypothesis pages;
- open work and gap candidates;
- expert graph with focus/context card;
- loading, empty, unknown, conflict, stale, archived и invalid URL;
- desktop, mobile, keyboard and no-JavaScript variants.

### 5.4. Design-system constraints

Сохранить существующую визуальную основу портала и уточнить tokens, typography,
spacing, navigation, breadcrumbs, status grammar, evidence disclosure, cards,
filters, tables, focus states и reduced-motion behaviour. Статусы различаются
текстом/формой/паттерном, а не только цветом.

### Проверка и exit gate

- links из design brief ведут к продуктовым решениям и требованиям;
- SVG/PNG exports читаемы без Open Design;
- UI spec достаточно точен для реализации без скрытых решений;
- владелец принимает flows и ключевые desktop/mobile прототипы;
- Open Design отсутствует в `package.json`, runtime bundle и CI requirements.

## 6. WP3 — deterministic v3 loader и derived knowledge layer

### Задачи

1. Реализовать manifest-driven feature detection:
   - v1/v2 продолжают использовать текущие страницы;
   - v3 включает новые routes и компоненты;
   - неполный или несовместимый v3 блокирует build.
2. Построить deterministic indexes:
   - component by ID;
   - view membership and hierarchy;
   - mappings by component/line/version;
   - state events by applicability;
   - roles by person/component/period;
   - gaps by type/status;
   - issue snapshots by state and capture time.
3. Реализовать расчёт `last_known`:
   - сначала version applicability;
   - затем line-specific evidence priority;
   - дата сравнивается только внутри сопоставимого класса;
   - competing evidence сохраняется;
   - отсутствие применимого события возвращает `unknown`.
4. Реализовать extractive evidence overview:
   - только существующие allowlisted fields;
   - deterministic selection and ordering;
   - algorithm version, input IDs/hashes, limitations;
   - без генеративного текста и verified-label.
5. Реализовать lifecycle gap candidates и issue snapshots без GitHub API.

### Проверки

- unit tests на applicability, hierarchy, conflict и unknown;
- byte-stable derived outputs;
- отсутствие новых scientific records по сравнению с входом;
- v1/v2 loader regression;
- invalid partial-v3 fixture fail closed.

### Exit gate

Одинаковый v3 fixture дважды даёт одинаковые indexes/overviews; UI может
получить все необходимые состояния, не читая raw JSON произвольно.

## 7. WP4 — основная информационная архитектура и страницы

### 7.1. Исправления текущего UX

- восстановить человеко-понятные названия карточек каталогов;
- заменить стабильное «кандидат выпуска» корректным release-aware текстом;
- добавить поиск в основную навигацию;
- локализовать raw enum values;
- добавить breadcrumbs и контекстные переходы;
- перенести schema IDs, hashes и диагностику в раскрываемый expert block.

Эти исправления должны работать и для текущего v2.

### 7.2. Новые v3 routes

Для каждой локали создать static routes:

- `/map/` — обзорный component view;
- `/development/` — многолинейная история;
- `/components/` и `/components/<id>/`;
- `/component-views/` и `/component-views/<id>/`;
- `/people/` и role-aware person detail;
- `/groups/` с обязательной hypothesis-маркировкой;
- `/open-work/`;
- `/gaps/` и archived candidates;
- `/expert-graph/`;
- обновлённые `/search/`, `/status/`, `/provenance/`.

При production v2 новые data-dependent routes показывают честный
feature-unavailable state или не генерируются согласно единому проверенному
правилу; никакие фиктивные данные не отображаются.

### 7.3. Карта и компонент

Home map показывает 3–5 pilot components, четыре линии и видимые состояния
`known`, `last_known`, `unknown`, `conflict`. Component detail связывает views,
mappings, timeline, evidence, publications, roles, gaps и open work.

### Проверки и exit gate

- locale/link/build tests;
- semantic heading and breadcrumb tests;
- mobile/reflow/keyboard/axe smoke;
- no-JS core navigation;
- v2 and v3 screenshot/state assertions;
- владелец принимает основной пяти-минутный flow.

## 8. WP5 — evidence-aware static search

### Задачи

1. Построить versioned weighted index с типами entity и controlled field
   weights.
2. Нормализовать Unicode, aliases и локализованные terms без изменения
   canonical values.
3. Использовать deterministic Chinese bigrams для `zh-Hans`.
4. Разбить индекс на manifest + query/entity shards.
5. Реализовать snippets и подсветку только из разрешённых полей.
6. Добавить facets: entity type, component, line, A–D, year, identity,
   evidence/body/access status, open/archived.
7. Показать extractive overview, input version, limitations и source links.
8. Реализовать pagination и безопасные shareable query parameters.
9. Обеспечить статический/no-JS путь через prebuilt catalog/topic/component
   routes; без JS поиск не обязан выполнять произвольный client query, но все
   результаты эталонных сценариев должны быть достижимы.

### Acceptance scenarios

Для каждого вопроса D-30 нужны positive, ambiguous и no-answer fixtures. Тест
проверяет не конкретный рекламный текст, а порядок классов результата,
provenance, отсутствие недоказанного вывода и достижимость источника.

### Exit gate

Пять сценариев проходят во всех локалях с корректным fallback; query shard
укладывается в budget; одинаковый release создаёт byte-identical index.

## 9. WP6 — люди, группы, открытая работа и gaps

### Люди

- отделить bibliographic authorship от model/code/data/validation/support roles;
- показывать period, component, source, status и limitations каждой роли;
- выделять key works детерминированным объяснённым правилом;
- добавить хронологию без inference лидерства;
- сохранить provisional identity opt-in.

### Группы

- единый публичный label «Предполагаемая рабочая группа · Рабочая гипотеза» для
  algorithmic candidates;
- показывать algorithm/version, stability, periods, key works и limitations;
- не выводить official status, current activity, leader или contact;
- сохранить multiple membership и evidence layers.

### Открытая работа

- принимать только `issue_snapshots` из v3 package;
- показывать repository, issue number/title/state, labels, URL и `captured_at`;
- использовать текст «открытая работа», не «задача для новичка»;
- показывать stale snapshot warning;
- не вызывать GitHub API из build/browser.

### Gaps

- разделить coverage, research, engineering, data и validation types;
- явно показывать observations, algorithm/version/input release;
- не объединять типы в общий priority score;
- сохранять `resolved`, `rejected`, `reclassified` и
  `algorithm_or_corpus_changed` с archive reason.

### Exit gate

Role/group/open-work/gap negative assertions проходят; пользователь может из
component page дойти до evidence, source и GitHub Issue без inferred contact.

## 10. WP7 — интерактивный экспертный граф

### Архитектура данных

- offline deterministic cluster manifest;
- stable chunk IDs и SHA-256;
- отдельные chunks узлов/рёбер/summary;
- cluster-first initial state;
- lazy detail по раскрытию, focus и search;
- ограниченное соседство на один-два шага;
- browser не запускает scientific clustering.

### UX

- отдельный expert route;
- default A+B verified;
- понятные presets перед expert builder;
- focus + context card на первом выборе;
- видимые projection, filters, data version и uncertainty;
- synchronized accessible table/text summary;
- static SVG и PNG для подготовленных состояний;
- keyboard actions, mobile bottom sheet и reduced motion.

### URL contract

URL сериализует:

- release ID;
- component view/projection;
- filters and period;
- selected entity;
- expanded clusters;
- focus depth.

Координаты layout не сериализуются. Invalid/stale state деградирует к
проверенному default с объяснением.

### Exit gate

- URL round-trip и stale URL tests;
- graph/table/static parity;
- no initial Cytoscape/chunks on home;
- scale fixture остаётся интерактивным в зафиксированном performance budget;
- default graph не содержит C/D/provisional без явного параметра.

## 11. WP8 — scale, accessibility, localization и release readiness

### Performance budgets

| Объект | Максимум gzip |
|---|---:|
| Home JavaScript | 150 KiB |
| Overview component map JavaScript | 100 KiB |
| Expert cluster manifest | 500 KiB |
| Один detail chunk | 250 KiB |
| Один search query shard | 750 KiB |

CI измеряет budgets на production build. Превышение блокирует merge; изменение
budget требует отдельного решения и объяснения.

### Accessibility

- WCAG 2.2 AA automated checks;
- полная keyboard navigation;
- accessibility tree и labels;
- 200% zoom/reflow и mobile viewport;
- reduced motion;
- status semantics не только цветом;
- graph table/text/static parity;
- основной flow без JavaScript.

Отдельная NVDA/JAWS-сессия не является release gate согласно действующему
решению, но может выполняться как необязательное UX research.

### Localization

- полная локализация UI для четырёх locales;
- original publication title неизменен;
- translation status и fallback видимы;
- search охватывает original, approved translation и aliases;
- machine draft никогда не становится approved автоматически.

### Exit gate

`npm run check`, scale suite, accessibility suite, locale/link tests и clean
production build проходят на Windows и Linux CI.

## 12. Production gate и выпуск v3

Production release запрещён, пока отсутствует реальный allowlisted v3 package
для 3–5 компонентов. Synthetic fixture позволяет завершить код и тесты, но не
закрывает data gate.

После получения package:

1. проверить provenance, source identity, capture time, licences и hashes;
2. прогнать schemas, references, applicability, privacy и semantic gates;
3. выбрать pilot components только по максимальной сквозной доказанности;
4. выполнить clean Windows и Linux builds;
5. выполнить owner UX acceptance по пяти flows;
6. собрать payload второй раз и подтвердить byte parity;
7. создать bounded payload commit A с `public_commit: null`;
8. создать metadata-only commit B с SHA commit A, checksums и current pointer;
9. открыть production PR и дождаться required checks;
10. после явного разрешения merge создать stable tag/GitHub Release;
11. проверить Pages на commit B и сохранить новый reproducibility report.

Current v2 release и tag не изменяются. Новый v3 release получает новый major
release ID согласно [release governance](./RELEASE_GOVERNANCE.md).

## 13. Последовательность pull requests

1. **PR 1 — documentation baseline:** WP0.
2. **PR 2 — v3 contract and fixtures:** WP1.
3. **PR 3 — Open Design artifacts:** WP2.
4. **PR 4 — loader, map, state and history:** WP3–WP4.
5. **PR 5 — evidence-aware search:** WP5.
6. **PR 6 — people, open work, gaps and expert graph:** WP6–WP7.
7. **PR 7 — production v3 release:** WP8 и production gate.

PR можно разделить дополнительно, если diff перестаёт быть обозримым, но нельзя
смешивать production payload с кодом/документацией до commit A.

## 14. Сквозная Definition of Done

Итерация завершена только при одновременном выполнении:

- каждое D-01—D-65 имеет артефакт и test/review evidence;
- feature-detected v3 работает, v1/v2 не регрессировали;
- реальный allowlisted vertical slice опубликован или goal честно остаётся
  заблокированным data gate, а не переопределён как synthetic demo;
- Open Design exports и реализованный UI согласованы;
- пять пользовательских сценариев доступны desktop/mobile/no-JS;
- source assertion, computation result, candidate, hypothesis, unknown и
  conflict визуально и семантически различимы;
- поисковый обзор не создаёт научную формулировку;
- expert graph lazy, shareable и имеет доступные эквиваленты;
- performance/accessibility/security/reproducibility gates зелёные;
- stable tag, GitHub Release, `current.json`, manifest и Pages указывают на один
  и тот же проверенный release.

## 15. Основные риски и реакции

| Риск | Реакция |
|---|---|
| Нет production v3 evidence package | Завершить schemas/UI на synthetic fixture; production gate оставить закрытым |
| Component view формально валиден, но непонятен | Default выбирает config; альтернативы видимы; owner review до UI merge |
| Open Issue воспринимается как приглашение | Только «открытая работа», `captured_at` и явное отсутствие readiness-оценки |
| Старый статус воспринимается как текущий | Дата, `last_known`, stale/unknown wording, никакого общего светофора |
| Search создаёт ложный синтез | Extractive-only builder, input IDs, no-answer и negative tests |
| Full graph не масштабируется | Cluster-first manifest, lazy chunks, budgets и 10× fixture |
| Open Design недоступен из Codex | Desktop fallback; экспортируемые артефакты остаются обязательными |
| Улучшение доказано только владельцем | Явно записать как ограничение; не заявлять внешнюю usability validation |
