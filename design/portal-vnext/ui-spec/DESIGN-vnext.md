# AgroTool Knowledge Portal vNext — дизайн-система

## Назначение

`agrotool-portal-vnext-prototype.html` — исторический самостоятельный
high-fidelity прототип итерации **Map and Evidence**. Он использует только
синтетические сущности и не описывает реальную AgroTool, реальных людей или
научные результаты. Поддерживаемая реализация — Astro UI
`portal-ui-v3.1.0-beta.1`; при расхождении с прототипом действуют раздел ниже,
`../TRANSFER_DECISIONS.md` и `../STATE_MATRIX.md`.

Главное изменение относительно v1: портал открывается не каталогом и не графом, а устойчивой картой компонентов. Любой маршрут от карты ведёт к четырём независимым линиям доказательств: `scientific_model`, `software`, `data`, `validation`. Интерфейс не вычисляет composite maturity score.

## Maintained v3.1 remediation overlay

- На каждой странице независимо показаны стабильность data package и beta /
  acceptance status интерфейса.
- Evidence — claim-first: поиск и пять подготовленных вопросов находятся до
  десяти SSR-записей; произвольный поиск читает детерминированные locale shards.
- No-JS контракт evidence — первая paginated-страница и пять статических
  question routes, а не многотысячный полный список.
- Resolver выполняется при сборке: version applicability → evidence hierarchy →
  date within authority → reciprocal conflicts. Отсутствующий context даёт
  `unknown`; структурная неоднозначность блокирует package.
- Community показывает 30 verified персон на страницу. Provisional — отдельный
  opt-in, несколько membership не сводятся к primary.
- Group-version раскрывает опубликованные run parameters; отсутствующие
  параметры не реконструируются.
- Graph index — cluster-first, detail chunks адресуемы и грузятся лениво.
  Projection ID остаётся вторичным техническим полем и compatibility URL.
- Узкая навигация — native disclosure без JS. Все primary enum values получают
  локализованную подпись; raw code показывается только как audit metadata.
- Реальные RU/EN/ES/ZH routes ограничены fail-closed бюджетами HTML/gzip, DOM,
  focusables, initial rows, height, JS и artifact size.

## Визуальная система

Сохранён характер v1: почти бумажный светлый фон, редакционная serif-типографика для смысловых заголовков, системный sans-serif для интерфейса, mono для stable IDs, тонкие правила вместо теней и один кирпично-красный акцент. Связь с агрономией выражена небуквальными зелёными и почвенными оттенками, а не иллюстративным декором.

### Базовые токены

```css
--bg: oklch(98% 0.004 95);
--surface: oklch(100% 0.002 95);
--fg: oklch(20% 0.018 70);
--muted: oklch(48% 0.012 70);
--border: oklch(90% 0.006 95);
--accent: oklch(52% 0.10 28);

--font-display: 'Iowan Old Style', 'Charter', Georgia, serif;
--font-body: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
--font-mono: 'Cascadia Mono', 'SFMono-Regular', Consolas, monospace;
```

### Семантические токены

| Токен | Значение | Назначение |
|---|---|---|
| `--green` | `oklch(42% 0.075 150)` | известное применимое состояние |
| `--blue` | `oklch(43% 0.075 235)` | evidence disclosure и перевод |
| `--amber` | `oklch(47% 0.08 75)` | рабочая гипотеза или candidate |
| `--red` | `oklch(46% 0.10 25)` | competing evidence / conflict |
| `--focus` | `oklch(38% 0.12 250)` | заметный `:focus-visible` |
| `--strong` | `oklch(94% 0.008 95)` | выбранные строки и мягкая подложка |

Цвет всегда дублируется текстом и формой:

- known: круг, `✓`, текст состояния;
- unknown: штриховка, пунктир, `?`, «Нет сведений»;
- conflict: квадрат, `≠`, две сохранённые записи;
- candidate / working hypothesis: ромб или угловатый badge, `◇`, явная подпись.

## Типографика и сетка

- Display: редакционные заголовки, `clamp(2.4rem, 5vw, 5.7rem)` для H1.
- Body: 16px / 1.55; интерфейс не полагается на сверхмелкий текст.
- Mono: stable ID, release, параметры URL, evidence IDs.
- Desktop: контейнер до 1440px; основной Map workspace — карта + inspector.
- Tablet: содержимое перестраивается в одну колонку там, где боковая панель перестаёт помогать.
- Mobile: настоящая вертикальная композиция; навигация сворачивается, CTA занимают ширину, таблицы получают локальный горизонтальный скролл, а страница — нет.
- Touch targets: минимум 44px.

## Информационная архитектура

1. **Карта** — `CVOVERVIEW`, release passport, компоненты и безопасные входы.
2. **Развитие** — четыре линии и именованный этап `HSTEST001`.
3. **Evidence** — claim-first search, пять prepared questions, visible summaries,
   version applicability и paginated registry.
4. **Поиск** — единый sharded extractive engine, partial, ambiguous и no-answer
   без генеративного научного синтеза.
5. **Люди и группы** — роли, членства, evidence, provisional opt-in.
6. **Открытая работа** — gap candidates и snapshot Issue без readiness/priority inference.
7. **Экспертный граф** — cluster-first index, lazy addressable chunks и
   совместимые projection routes; verified и A+B остаются default,
   SVG/table/text equivalents обязательны.
8. **Методика** — resolver, ограничения, выгрузки, локализация, correction contract.

## Компоненты

### Site header и release strip

Header поддерживает общую навигацию, native mobile disclosure и выбор локали.
Release strip раздельно сообщает data release/channel и UI version/channel /
acceptance. В fixture-сборке он дополнительно сообщает синтетическую границу.

### Component map

`CMPAGRO` — корень. `CMPWATER`, `CMPSOIL`, `CMPCROP`, `CMPWEATHER` — дочерние компоненты в `CVOVERVIEW`. Переключение на `CVSCIENTIFIC` сообщает альтернативную иерархию без изменения сущностей и evidence.

Component node показывает четыре компактных маркера линий. Выбор узла обновляет inspector и URL-параметр `component`.

### Evidence ledger

Одна строка на одну линию. Каждая строка содержит:

- stable ID события;
- нормализованное состояние;
- derivation status;
- дату и version applicability;
- mapping и evidence disclosure;
- визуально и текстово различимый результат.

Conflict сохраняет обе записи `CSEWATERVALA` и `CSEWATERVALB`; unknown не заменяется отрицательной формулировкой.

### Publication title pair

Оригинальное название выводится первым и не изменяется. Перевод — отдельный блок со статусом. Для `WTEST002` интерфейс честно показывает отсутствие перевода и не создаёт `fallback_ru`.

### Person и group cards

Карточка персоны не содержит внешней биографии, лидерборда или неразрешённой контактной информации. Роли отделены от членств. У `PTEST001` два членства: сегментированный контур дублируется текстом.

Алгоритмическая группа всегда подписана «Предполагаемая рабочая группа» и «Рабочая гипотеза».

### Open work card

Карточка показывает lifecycle, наблюдение, limitation и snapshot time. Она не добавляет priority, owner, newcomer readiness или научную оценку.

### Expert graph: cluster-first index and workbench

Индекс сначала показывает человекочитаемые cluster cards и их ограничения,
после выбора загружает один проверяемый chunk. Совместимый projection workbench
содержит:

- режимы исследования;
- A–D layers с A+B по умолчанию;
- verified identity по умолчанию;
- provisional opt-in, который честно добавляет 0 узлов для `GPTEST001`;
- выбор именованного этапа;
- node search;
- zoom, fit и focus;
- выбранный узел и evidence inspector;
- синхронизированная таблица;
- текстовое резюме;
- семантическое URL-состояние.

Интерактивная поверхность — SVG, а не единственный путь навигации. Без JavaScript SVG, таблица и текст остаются читаемыми.

## Доступность и progressive enhancement

- Skip-link появляется при фокусе.
- Все интерактивные элементы имеют labels и `:focus-visible`.
- Узлы SVG доступны по Tab, Enter/Space и стрелкам.
- Статусы не кодируются только цветом.
- `prefers-reduced-motion` отключает движение.
- При отключённом JavaScript остаются native `details`, GET/facet routes,
  server pagination, первая evidence-страница, пять prepared answers, graph
  table/text/static alternatives. Произвольный sharded search и canvas честно
  обозначены как enhancement.
- Reflow не требует горизонтального скролла страницы. Широкая graph table прокручивается внутри собственного контейнера.
- Print stylesheet раскрывает все экраны и убирает управляющий chrome.

## Локализация

Архитектура предусматривает `ru`, `en`, `es`, `zh-Hans`. Прототип меняет только визуальное состояние локали: полный перевод не выдумывается поверх fixture. Контракт публикации должен хранить оригинал, перевод и translation status раздельно. `fallback_ru` всегда отображается как fallback, а не approved translation.

## Историческая схема переноса в Astro без React/Vue

Ниже сохранена исходная рекомендуемая структура прототипа. Фактическая
maintained-структура шире и зафиксирована в `../TRANSFER_DECISIONS.md`:

```text
src/
  components/
    ComponentMap.astro
    ComponentNode.astro
    EvidenceLedger.astro
    EvidenceDisclosure.astro
    PublicationTitlePair.astro
    PersonCard.astro
    GroupCard.astro
    GraphWorkbench.astro
    GraphEquivalentTable.astro
    StatusBadge.astro
  layouts/PortalLayout.astro
  pages/[lang]/index.astro
  pages/[lang]/components/[id].astro
  pages/[lang]/people/[id].astro
  pages/[lang]/groups/[id].astro
  pages/[lang]/graph.astro
  pages/[lang]/methodology.astro
```

Правила переноса:

1. Генерировать основной HTML на build time из allowlisted public release.
2. Не переносить fixture-данные в JS-бандл, если они уже отрисованы сервером.
3. Добавить маленькие vanilla JS islands только для map selection, graph selection и URL synchronization.
4. Дублировать каждое интерактивное состояние ссылкой или формой GET.
5. Валидировать query params по allowlist и возвращать безопасный default.
6. Не добавлять analytics, trackers, runtime API или генеративный scientific summary.
7. Сохранить `data-od-id` как мост между дизайном, тестами и реализацией.

## Контроль перед интеграцией

- Все entity IDs существуют в публичном synthetic fixture.
- Нет составного maturity score.
- Нет real-world научных утверждений.
- Original title и перевод различимы.
- Unknown, last known, conflict и candidate не смешиваются.
- Verified A+B остаётся default для графа.
- Table/text/static SVG доступны без canvas.
- Коррекция не меняет scientific JSON автоматически.
- Публичный export не содержит локальных путей или приватных полей.
- Search и prepared answers используют один release-scoped artifact contract.
- Component resolver не публикует invalid ambiguity как UI state.
- Cluster-first graph не требует загрузки projection-wide HTML.
- Mobile menu, empty/error states и real-route budgets проверены в Playwright.
- D-48/D-49 owner review остаётся отдельным gate для stable UI.
