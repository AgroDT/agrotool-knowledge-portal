# Архитектура AgroTool Knowledge Portal

## 1. Принцип

Приватный корпус — система учёта научных данных. Публичный GitHub-репозиторий —
система публикации. Они имеют разные модели доверия и не синхронизируются как
зеркала.

```text
Приватный канонический корпус
  canonical/review/raw
          |
          v
  exporter + graph analysis
          |
  schema / provenance / license /
  privacy / determinism gates
          |
          v
  immutable public release package
          |
          v
Публичный GitHub repository
  Astro + public data + documentation
          |
  build/test/accessibility gates
          |
          v
       GitHub Pages
```

## 2. Компоненты приватной стороны

### Public export builder

Читает канонические JSONL и формирует только сущности из публичного контракта.
Он не копирует private files напрямую.

### Relation extractor

Преобразует доказательные сигналы в кандидаты person relations. Направленные
академические связи требуют явного источника.

### Graph analysis

Строит проекции, веса, метрики, Louvain/Leiden runs, consensus и diagnostics.

### Translation preparation

Формирует source/fallback тексты и машинные черновики с provenance. Перевод не
меняет оригинальные заголовки.

### Release gate

Валидирует полный public payload, пересобирает повторно для проверки
детерминизма и только затем формирует candidate package. Его transport не
входит в архитектуру или release gates публичного проекта.

## 3. Передача private → public

Этот раздел определяет внешний интерфейс producer → consumer, но не даёт
полномочий работать с private repository или GitLab. В рамках public project
автоматизированный участник принимает только явно одобренный allowlist package
или release PR и независимо валидирует его. Настройка, запуск и диагностика
private pipeline выполняются вне этого repository scope и требуют отдельного
явного поручения пользователя.

Public project не определяет, не запускает и не требует доказательства
producer-to-GitHub transport. Если в будущем появляется новый внешний
allowlist package, он принимается только как bounded branch/PR и независимо
валидируется. Это событие не является обязательным этапом текущего release
process.

Текущий путь для representation-only выпуска полностью локален публичному
репозиторию и описан в разделе 4. Периодические schedules не используются.

Portal build разрешает release через `public/data/current.json`: JSON Schema,
совпадение `release_id`/`release_path`, hash manifest и стабильность канала
проверяются до чтения данных. Preview pointer допустим только на feature/release
ветке и не является стабильной публикацией.

Protected release branch и pull request сохраняют публичный review. Прямая
запись в `main` не требуется архитектурой.

## 4. Public-only derivation без transport

Для изменений представления портал использует repository-local builder. Его
вход — только immutable stable release из `public/data/releases`; private
producer, outbound и ручной перенос package не участвуют.

1. builder проверяет исходный manifest и hash;
2. неизменённые allowlisted scientific tables переносятся byte-for-byte;
3. графы, GraphML, SVG и PNG строятся детерминированно offline;
4. одинаковый input дважды даёт одинаковое дерево файлов;
5. payload commit A добавляет immutable каталог;
6. metadata-only commit B записывает A в manifest и обновляет current pointer;
7. public CI независимо повторяет critical gates.

Такой builder не создаёт новые scientific facts. Для новых канонических
записей нужен отдельный внешний allowlist input, но его transport/runtime не
является release gate публичного портала. GitHub App, PAT, deploy key и private
producer credential не используются. Public workflow запрещено читать private
corpus, менять private variables или автоматически превращать Issue в data.

## 5. Публичный репозиторий

Предлагаемая структура после bootstrap:

```text
src/
  components/
  layouts/
  pages/
  i18n/
  lib/
  styles/
public/
  data/releases/
  static-graphs/
schemas/
scripts/
tests/
docs/
.github/
```

Data release следует хранить как immutable каталоги. Если объём станет
существенным, стратегия GitHub Releases assets оценивается отдельно; LFS не
включается автоматически без проверки Pages/build behaviour.

## 6. Web-слои

### Astro static pages

Статически генерирует overview, catalogues, entity pages, routes, methodology и
download pages. Это основное доступное содержимое.

### Client islands

Cytoscape.js и сложные фильтры подключаются только на страницах исследования.
Отказ JavaScript не лишает пользователя каталога и доказательств.

### Data loader

Читает только validated release manifest. Нельзя выбирать произвольный
incoming-файл. Схема и версия проверяются при build.

### Search

Статический индекс создаётся во время build из public entities. В индекс не
попадают скрытые/private поля.

## 7. URL и локали

Основной язык — русский. Поддерживаются `ru`, `en`, `es`, `zh-Hans`.

На bootstrap необходимо выбрать и протестировать единообразную URL-схему.
Рекомендуется явный prefix для всех языков, включая русский, чтобы release и
ссылки были симметричными:

```text
/ru/
/en/
/es/
/zh-Hans/
```

Если используется project Pages URL, Astro `site` и `base` должны учитывать
`https://agrodt.github.io/agrotool-knowledge-portal/`. Внутренние ссылки должны
использовать helper, а не hard-coded root paths.

## 8. Graph rendering

Cytoscape.js получает уже подготовленные public graph projections. Browser не
должен заново выполнять научную кластеризацию: это ухудшает воспроизводимость и
создаёт разные результаты на клиентах.

Клиент отвечает за:

- выбор проекции;
- фильтрацию разрешённого набора;
- layout presentation;
- focus/ego mode;
- synchronized table;
- URL state;
- экспорт текущего SVG/PNG с manifest metadata.

Научные assignments, веса и group versions приходят из offline release.

Контракт v2 дополнительно передаёт allowlisted `historical_stages` и готовые
контекстные узлы/рёбра. Клиент выбирает этап по стабильному ID, синхронно
обновляет Cytoscape, таблицу, резюме и URL и открывает статическую карточку
этапа. Клиент не вычисляет границы или названия исторических этапов.

## 9. Статические альтернативы

Для каждого подготовленного маршрута и группы offline/public build создаёт SVG,
PNG и HTML table. Статический файл содержит версию и фильтр. Он не является
скриншотом без происхождения.

## 10. CI публичного репозитория

### Pull request checks

- dependency install from lockfile;
- formatting/lint/type checks;
- unit tests;
- public schema validation;
- link and locale checks;
- build;
- accessibility smoke;
- secret scan;
- generated-data diff policy.

### Main/Pages

После успешных проверок создаётся Pages artifact и выполняется deployment в
environment `github-pages` с минимальными `pages: write` и `id-token: write`.

### Release

Tag проверяет совпадение version, manifest, current pointer и release assets.
Релиз не запускает поиск или изменение приватного корпуса.

## 11. Наблюдаемость

Нет внешнего клиентского tracking. CI logs, Pages deployment status и
обезличенная статистика платформы достаточны. Научная воспроизводимость
обеспечивается manifest, а не пользовательской телеметрией.

## 12. Отказы

- invalid public package: reject before merge;
- missing translation: build succeeds with visible fallback warning;
- missing graph projection: relevant page shows table/methodology and release
  warning, stable release gate decides критичность;
- unavailable external source URL: сохранить citation/provenance, показать link
  status, не удалять утверждение автоматически;
- changed private HEAD: require new source baseline and release ID;
- nondeterministic graph: block transfer and preserve diagnostics privately.

## 13. Версии зависимостей

Bootstrap 2026-08-03 использует Node `24.18.0` LTS, npm `11.18.0`, Astro
`7.1.4` и `package-lock.json`. Cytoscape.js `3.34.0` подключается только на
этапе интерактивных графов. Patch/minor upgrades выполняются отдельным bounded
PR после проверки совместимости, а не неявно при сборке.

## 14. Архитектура vNext «Карта и доказательства»

### 14.1. Version boundary

V1/v2 loaders и immutable releases сохраняются. Build сначала валидирует
`current.json` и release manifest, затем выбирает consumer по полному набору
schema versions. V3 включается только при наличии и успешной проверке всех
обязательных v3 tables. Частичный v3 package блокирует build и не смешивается с
v2 records.

Public-data v4 является аддитивным полным inventory поверх v3 и добавляет
обязательную таблицу `component_version_contexts`. Он принимается только по
[COMPONENT_VERSION_CONTEXTS_INTAKE.md](./COMPONENT_VERSION_CONTEXTS_INTAKE.md);
наличие одной таблицы без полного v4 bundle, manifest и hashes блокирует release.

Production v2 остаётся текущим до отдельного двухкоммитного v3 release.
Synthetic v3 fixture доступен только tests/development и имеет блокирующий
synthetic provenance marker.

### 14.2. Knowledge layers

```text
immutable allowlisted v3 package
  components + views + mappings
  state events + stages + roles
  gap candidates + issue snapshots
                 |
                 v
          strict v3 validator
                 |
                 v
 deterministic indexes and extractive overviews
                 |
        +--------+---------+
        |                  |
        v                  v
 static Astro pages   versioned search/graph chunks
        |                  |
        +--------+---------+
                 v
     progressive client enhancement
```

Scientific facts остаются во входном package. Derived layer может только
индексировать, сортировать, агрегировать и связывать allowlisted records,
сохраняя input IDs, hashes, algorithm version и limitations.

### 14.3. Component state resolver

Resolver строит indexes по component, line и version. Для каждого запроса он:

1. отбрасывает неприменимые версии;
2. выбирает line-specific evidence hierarchy;
3. сохраняет competing applicable evidence;
4. использует дату только внутри сопоставимого evidence class;
5. возвращает `known`, `last_known`, `conflict` или `unknown`.

Software Release не изменяет другие линии. Browser не выполняет resolution
самостоятельно; он получает deterministic prepared result и provenance links.

### 14.4. Information architecture

Главная загружает static overview map одного configured component view и 3–5
pilot components. Она не импортирует Cytoscape или expert graph data.

Основные static sections:

- map and component views;
- multi-line development and historical stages;
- component status/details;
- evidence-aware search and static discovery routes;
- people and group hypotheses;
- open work and gap candidates;
- separate expert graph;
- methodology, data and provenance.

Core content работает без JavaScript. Client islands улучшают filtering,
search interaction и graph navigation, но не являются единственным путём к
evidence.

### 14.5. Search architecture

Build создаёт deterministic manifest и shards из allowlisted fields. Index
использует stable field weights, Unicode normalization, locale aliases и
`zh-Hans` bigrams. Snippets являются extractive. Query state сериализуется в
URL, invalid parameters безопасно нормализуются.

Static catalog/component/topic/person/open-work routes обеспечивают no-JS
эквивалент основных сценариев. Browser не обращается к server search API.

### 14.6. Expert graph at 10×

Offline build создаёт компактный cluster manifest и адресуемые SHA-256 chunks.
Initial expert view загружает только manifest. Node/edge details подгружаются по
focus, раскрытию cluster или search; stable chunk ID зависит от release и
semantic partition, а не от runtime layout.

URL хранит release, view/projection, filters, selection, focus depth и expanded
clusters. Layout coordinates не являются частью воспроизводимого состояния.
Cytoscape остаётся lazy client island. Synchronized tables, summaries и
prepared SVG/PNG используют тот же manifest.

### 14.7. Immutable snapshots, not direct integrations

External model Releases, mappings и Issues поступают только как allowlisted
snapshot records. Public workflow и browser не читают внешний model repository,
не вызывают GitHub API для обновления знания и не используют GitHub App/PAT.
`captured_at` и source identity всегда видимы.

Будущий live activity layer должен быть отдельным optional adapter с явной
маркировкой, error state и static fallback. Он не входит в первый vNext slice и
не меняет immutable state resolver.

### 14.8. Open Design boundary

Open Design формирует flows, wireframes, prototypes, responsive/no-JS states,
SVG/PNG exports и UI specification в `design/portal-vnext`. Runtime code не
импортирует Open Design package. Если MCP недоступен, desktop tool создаёт те же
repository artifacts; CI проверяет только сами exports и реализованный UI.

### 14.9. Performance enforcement

Production build публикует machine-readable budget report. CI блокирует home JS
выше 150 KiB gzip, overview map JS выше 100 KiB, cluster manifest выше 500 KiB,
detail chunk выше 250 KiB и search query shard выше 750 KiB. Scale tests
генерируют минимум 12 220 works и 8 080 persons из fixed seed.

### 14.10. UI release identity и acceptance boundary

Data и UI имеют независимые release identities. Immutable data сохраняет
`<semver>+<date>` и двухкоммитный protocol. UI использует `portal-ui-v<semver>`
и публикует `/portal-build.json`, детерминированный для exact source commit.

```text
current.json + release.json ---> validated data snapshot
             exact release ID ---> portal-build.json
Git commit + UI config --------> UI version/channel/acceptance
owner report ------------------> stable UI gate
```

`portal-build.json` не является scientific data и не входит в immutable data
payload. `channel: stable` требует `acceptance_status: accepted` и ссылку на
датированный owner report. Pages может публиковать stable data через beta UI,
но должен явно показывать оба статуса.

Stable consumer также читает одноимённый machine-readable acceptance record и
проверяет, что activation commit отличается от reviewed beta только разрешённым
metadata set. Детали: [UI_ACCEPTANCE_ACTIVATION.md](./UI_ACCEPTANCE_ACTIVATION.md).

Production route budget report измеряет raw/gzip HTML, DOM nodes, focusable
elements, initial rows, viewport height и primary-task visibility для четырёх
локалей. Synthetic scale artifacts не заменяют рендер maintained templates.
