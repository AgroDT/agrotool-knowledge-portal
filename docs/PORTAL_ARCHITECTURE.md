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
детерминизма и только затем разрешает outbound transfer.

## 3. Передача private → public

Этот раздел определяет внешний интерфейс producer → consumer, но не даёт
полномочий работать с private repository или GitLab. В рамках public project
автоматизированный участник принимает только явно одобренный allowlist package
или release PR и независимо валидирует его. Настройка, запуск и диагностика
private pipeline выполняются вне этого repository scope и требуют отдельного
явного поручения пользователя.

Передача запускается только явным release action: tag или manual pipeline.
Периодические schedules не используются.

Предпочтительный порядок:

1. приватный pipeline получает source commit и release version;
2. строит release package во временном каталоге;
3. запускает критические gates;
4. создаёт checksums и changelog;
5. явно уполномоченный человек переносит готовый package в отдельную release
   branch или pull request публичного GitHub-репозитория; первый bounded commit
   добавляет immutable payload в `public/data/releases/<version>` с
   `public_commit: null`;
6. metadata-only commit записывает SHA первого commit в manifest, пересчитывает
   checksums и обновляет `public/data/current.json`;
7. публичный CI повторно валидирует package и оба commit;
8. merge в `main` запускает Pages build, а release tag указывает на
   metadata-only commit.

Portal build разрешает release через `public/data/current.json`: JSON Schema,
совпадение `release_id`/`release_path`, hash manifest и стабильность канала
проверяются до чтения данных. Preview pointer допустим только на feature/release
ветке и не является стабильной публикацией.

Для первого выпуска допустим protected release branch и pull request, чтобы
сохранить публичный review. Прямая запись в `main` не требуется архитектурой.

## 4. Ручная GitHub-only передача

Текущий режим не использует GitHub App, PAT, deploy key или иной producer
credential. После внешней детерминированной сборки явно уполномоченный человек
переносит allowlist package только в отдельную ветку или pull request
`AgroDT/agrotool-knowledge-portal`. Public CI повторно выполняет fail-closed
валидацию до merge.

- ручной перенос не разрешает public workflow читать private corpus;
- package нельзя передавать прямо в `main` или обходить required checks;
- private credentials, логи и пути не попадают в GitHub;
- transport не заменяет deterministic rebuild, checksums, allowlist и review;
- GitHub App или иной автоматизированный outbound допускается только после
  нового явного решения владельца и отдельного изменения этого контракта.

Из public repository запрещено создавать или извлекать private credentials,
менять private CI variables либо проверять их наличие. Публичному GitHub
Actions не выдаётся credential к private producer.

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
