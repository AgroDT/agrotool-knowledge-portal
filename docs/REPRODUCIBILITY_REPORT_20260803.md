# Отчёт воспроизводимости первой стабильной версии

Дата проверки: 2026-08-03  
Проверяемый выпуск: `1.0.0+20260803`  
Итоговый статус: **HOLD — локальный release candidate прошёл проверки, публичная публикация ещё не подтверждена**

## 1. Граница утверждений

Этот отчёт подтверждает воспроизводимость экспортера, публичного пакета и
портала в проверенных локальных средах. Он не подтверждает абсолютную полноту
корпуса, научное качество исследователей, лидерство, руководство или наличие
«научных школ». Алгоритмические сообщества остаются рабочими гипотезами.

Stable tag, GitHub Release и GitHub Pages нельзя создавать, пока не подтверждены
Linux CI, публикация Pages и состав GitHub Release. Критические release gates
работают fail closed; исключения не применялись.

## 2. Идентичность источника и выпуска

| Поле | Значение |
| --- | --- |
| Canonical release ID | `1.0.0+20260803` |
| Snapshot date | `2026-08-02` |
| Private source commit | `254a2a3bd7a23720fda793d93bf7501e0c6e027b` |
| Private source tag | `portal-source-v1.0.0-20260803-final` |
| Public payload commit | SHA записан в `release.json`; это предпоследний commit release tag |
| Public metadata commit | Release tag должен указывать на следующий metadata-only commit |
| Release manifest SHA-256 | Записан в `public/data/current.json` и проверяется автоматически |
| Schema versions | `1.0.0` для всех публичных сущностей и release manifest |
| Exporter/community/layout versions | `1.0.0` |

Два последних release-коммита имеют строгую семантику:

1. commit A добавляет только `public/data/releases/1.0.0+20260803/**`;
2. commit B изменяет только `release.json`, `checksums.sha256` и
   `public/data/current.json`, записывая SHA commit A.

## 3. Состав allowlist-пакета

| Сущность | Количество |
| --- | ---: |
| Works | 1 222 |
| Persons | 808 |
| Sources | 1 290 |
| Organizations | 4 |
| Topics | 20 |
| Groups / group versions | 20 / 20 |
| Memberships | 262 |
| Person relations | 3 077 |
| Evidence summaries | 24 |
| Routes | 5 |
| Metrics | 328 |
| Graph projections | 125 |

Пакет содержит 544 файла JSON, CSV, GraphML, SVG, PNG, HTML tables,
`release.json`, changelog и checksums. Raw/private artifacts, полные internal
evidence cards, локальные пути, контакты и неразрешённые личности исключены.

## 4. Воспроизводимость private export

Экспорт выполнен из отдельного private source commit с включённой повторной
генерацией и побайтовой сверкой (`--verify-determinism`). Два независимых
прохода сформировали одинаковый кандидат. После изменения только release notes
повторно прошёл focused private suite: **16 passed**.

Зафиксированные версии среды private pipeline:

- Python `3.13.13` по image digest;
- `uv 0.11.16`;
- Node `24.18.0` по image digest;
- все Python- и Node-зависимости закреплены lock-файлами.

Private pipeline запускается только по явному tag или manual dispatch; schedule
запрещён. Передача из private проекта односторонняя. Public CI не читает private
corpus и не содержит private credentials.

## 5. Чистая Windows-проверка

Проверка выполнена в новом клоне, не использующем рабочие `node_modules` или
`dist`, точными Node `v24.18.0` и npm `11.18.0`:

```powershell
npx --yes --package node@24.18.0 --package npm@11.18.0 --call `
  "node --version && npm --version && npm ci && `
  node_modules\.bin\playwright.cmd install chromium && npm run check"
```

Результат:

- `npm ci`: 412 packages, 0 vulnerabilities;
- `npm audit` точной npm `11.18.0`: 0 vulnerabilities;
- Prettier, ESLint и Astro typecheck: 0 errors;
- generated types, synthetic fixture и search index актуальны;
- public fixture и stable current release валидны;
- secret scan: `SECRET_SCAN_OK 1964 files`;
- dependency/workflow policy: `PUBLIC_POLICY_OK 512 dependencies, 2 workflows`;
- unit tests: 5 files, 34 tests passed;
- статическая сборка и внутренняя проверка ссылок прошли;
- accessibility/e2e: 23 tests passed.

После окончательного восстановления двухкоммитной release-истории этот же
полный набор выполняется ещё раз из нового клона; release tag разрешён только
при повторном нулевом коде возврата.

## 6. Доступность и прогрессивное улучшение

Core catalogues, profiles, evidence summaries, routes и navigation статически
генерируются и работают без интерактивного графа. У каждого graph view есть
keyboard-accessible table/text equivalent, детерминированные SVG и PNG.

Автоматически проверены axe, skip navigation, keyboard selection, синхронизация
графа/таблицы/summary, URL round-trip и reflow при 200% и 400%. Chromium
accessibility tree подтверждает структуру заголовков, landmark и accessible
names.

Ручная проверка NVDA/JAWS не установлена: доступный desktop accessibility tool
остановился до взаимодействия с приложением с ошибкой дублирования переменной
`Path`/`PATH`. Это не заменено заявлением об успешном screen-reader тесте.

## 7. Приёмочные критерии раздела 16 ТЗ

| № | Критерий | Статус | Проверяемое доказательство |
| ---: | --- | --- | --- |
| 1 | Сборка из clean clone по lockfile | PASS (Windows) / PENDING (Linux) | Полный `npm run check` в новом Windows-клоне; Linux CI ещё не запущен |
| 2 | Pages открывает четыре локали | PENDING | Все четыре локали собраны и link-checked локально; remote Pages не опубликован |
| 3 | Главная, каталоги, маршруты и четыре graph mode | PASS local | Static build, unit/e2e и accessibility suites |
| 4 | Default A+B verified соответствует manifest | PASS | Release validator и graph projection tests |
| 5 | C/D, provisional, peripheral только opt-in | PASS | URL-state, default-state и visibility tests |
| 6 | Динамические группы прошли consensus | PASS | Versioned consensus fields и release validation для 20 group versions |
| 7 | Группы имеют статус, период, доказательства, тематическое имя | PASS | Схемы, referential checks и group profile build |
| 8 | Множественное членство отображается и экспортируется | PASS | Membership schema/export, catalog/profile tests |
| 9 | Роли не выводятся из author order | PASS | Export policy, schemas и публичная документация |
| 10 | Метрики определены и не образуют рейтинг | PASS | 328 versioned metric rows, без leaderboard UI |
| 11 | JSON, CSV, GraphML согласованы | PASS | Full validator, checksums и referential integrity |
| 12 | Static images/tables отражают фильтры графа | PASS | Projection artifacts, filtered export и e2e sync tests |
| 13 | Privacy/provenance/license/reproducibility gates | PASS local | Validator, secret scan, policy gate и deterministic export |
| 14 | Issue templates доступны | PASS local | Versioned GitHub issue templates и policy check |
| 15 | Manifest и GitHub Release содержат version/commits | PARTIAL | Manifest PASS; GitHub Release ещё не создан |
| 16 | Ограничения описаны без claims абсолютной полноты | PASS | Specification, methodology, UI disclaimers, changelog и этот отчёт |

Итог acceptance: **13 PASS, 1 PASS/PENDING, 1 PENDING, 1 PARTIAL**. Поэтому
stable publication остаётся закрытой.

## 8. Security, privacy и лицензии

- Public workflow actions закреплены полными commit SHA.
- Public workflow имеет только минимальные permissions; deploy job отдельно
  получает `pages: write` и `id-token: write`.
- Workflow triggers ограничены commit, pull request, tag и manual dispatch;
  schedules отсутствуют.
- Policy gate проверяет все 512 lockfile package records по allowlist лицензий,
  boundary между Apache-2.0 кодом и CC BY 4.0 данными, отсутствие trackers,
  private infrastructure и common credential patterns.
- Data validator проверяет allowlist полей, hashes, schemas, identity/access/DOI/
  relevance/body/expert-review как независимые утверждения и referential
  integrity.

## 9. Известные ограничения выпуска

- Корпус не объявляется абсолютно полным; результаты ограничены зафиксированным
  snapshot и описанной поисковой методикой.
- Четыре unresolved identities исключены из публичного выпуска.
- 46 source records с не-HTTPS URL исключены без переписывания URL.
- Испанские и китайские научные narratives имеют completeness `0.0` и используют
  явно маркированный fallback; интерфейс локализован.
- Algorithmic communities — рабочие гипотезы. Centrality не является мерой
  качества, лидерства или вклада.
- Large-team sensitivity projection исключает 12 A+B works с десятью и более
  уникальными публичными авторами.
- Реальная ручная screen-reader проверка не выполнена.
- Linux clean build, remote GitHub Actions, Pages URLs и GitHub Release должны
  быть подтверждены после разрешённой публикации ветки.

## 10. Действия перед снятием HOLD

1. Опубликовать feature branch только после явного разрешения на передачу
   проверенных public bytes в GitHub.
2. Получить зелёные Ubuntu и Windows jobs на точном commit.
3. Проверить Pages для `/ru/`, `/en/`, `/es/`, `/zh-Hans/`, статические assets,
   download links и project base URL.
4. Создать tag `v1.0.0-20260803` на metadata-only commit B.
5. Создать GitHub Release с manifest, changelog, checksums и immutable data links.
6. Повторно проверить tag-to-commit, GitHub Release assets и Pages после deploy.

До завершения этих действий `current.json` является локальным кандидатом, а не
подтверждением доступности публичного stable release.
