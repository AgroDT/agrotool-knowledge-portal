# Аудит переноса источника в preview v3

> Исторический source/preview audit. Production data v3 впоследствии был
> опубликован; UX-ограничения пунктов ниже не были закрыты и подтверждены
> независимым аудитом 2026-08-10. Актуальный статус:
> [PORTAL_V3_AUDIT_ASSESSMENT_20260810.md](./PORTAL_V3_AUDIT_ASSESSMENT_20260810.md),
> а последующая реализация —
> [PORTAL_V3_REMEDIATION_COMPLETION_AUDIT_20260810.md](./PORTAL_V3_REMEDIATION_COMPLETION_AUDIT_20260810.md).

Дата: 2026-08-08

Ветка: `release/v3-gitlab-source-preview`

Публичный кандидат: `3.0.0-rc.1+20260808`

Статус production: **не опубликован; `public/data/current.json` остаётся на
`2.0.0+20260807`**

## Решение

По явному разрешению владельца источником проверки выбран read-only снимок
репозитория `agrodt-lab/agrotool-knowledge-base`. Внешний репозиторий не
изменялся: ветки, теги, merge requests и pipelines не создавались и не
запускались.

Фраза «брать все данные» реализована как **полный учёт канонических сущностей,
прошедших публичный allowlist**, а не как копирование каждого байта приватного
репозитория. Это различие обязательно по
[PUBLIC_DATA_CONTRACT.md](./PUBLIC_DATA_CONTRACT.md): PDF, HTML/full text, API
responses, внутренние отчёты, локальные пути и иные raw/private artifacts не
могут попадать в публичный checkout.

## Зафиксированный источник

| Поле | Значение |
|---|---|
| source commit | `7c03f1ed605670aaa4a49785736a5f973741a132` |
| source commit date | `2026-08-01T23:53:52+03:00` |
| source tag | `corpus-wave6-final` |
| tracked files | 9 106 |
| canonical works | 1 222 |
| canonical persons | 812 |
| canonical sources | 1 336 |
| work relations | 816 |
| evidence cards | 1 728 |
| model modules | 20 |
| screening: included | 944 |
| screening: needs full text | 278 |

Из 9 106 файлов 7 726 относятся к данным, 594 — к скриптам, 461 — к отчётам,
272 — к тестам и 10 — к готовым exports. Наличие файла в исходном репозитории
не является лицензией или разрешением на его публичное копирование.

## Сверка с публичным базовым выпуском

Базой preview служит immutable release `2.0.0+20260807`. Проверена ID-полнота
между каноническими таблицами источника и публичным выпуском.

| Таблица | Источник | Публично | Исключение |
|---|---:|---:|---|
| works | 1 222 | 1 222 | нет |
| persons | 812 | 808 | 4 записи `unresolved_full_name` |
| sources | 1 336 | 1 290 | 44 HTTP URL и 2 локальные library-audit записи |

Других потерь ID в этих трёх таблицах не выявлено. Дополнительно зафиксированы
две ожидаемые нормализации публичного контракта:

- 231 языковое значение `en_abstract` приведено к публичным кодам `en`/`ru`;
- 278 screening/body состояний разделены на независимые публичные claims о
  релевантности и доступности тела.

Пять списков персон фильтруют те же четыре неразрешённые личности. Два
исключённых HTTPS-источника — локальные записи аудита библиотеки, а не
публикуемые библиографические источники.

## Детерминированный v3-срез

Замороженный вход находится в
[`release-inputs/portal-v3-allowlist-20260808.json`](../release-inputs/portal-v3-allowlist-20260808.json).
Он содержит только идентификаторы, публичные названия/определения, версионные
токены и правила выбора; сборщик
[`build-v3-allowlist-preview.mjs`](../scripts/build-v3-allowlist-preview.mjs)
не обращается к сети или к внешнему checkout.

Алгоритм `component-line-evidence-selection-1.0.0` ранжирует 20 исходных
модулей по полноте четырёх независимых линий, затем по числу A/B-публикаций и
стабильному `module_id`. Получены пять наиболее насыщенных компонентов:

1. `CMPCALIBRATION` — идентификация и валидация;
2. `CMPSOILWATER` — почвенная вода;
3. `CMPBIOMASS` — биомасса и урожай;
4. `CMPFORECASTING` — прогнозирование и поддержка решений;
5. `CMPEXPERIMENTAL` — экспериментальная основа.

Для каждого компонента выбрана по одной проверяемой публикации/связи для
`scientific_model`, `software`, `data` и `validation`: всего 20 selections.
Выбор воспроизводим stable-sort правилами из frozen input; все выбранные
`work_id`, `source_id`, topic membership, relation type, HTTPS URL и version
token проверяются до сборки.

## Семантические границы

- `implements` означает только, что публикация описывает или объявляет
  программную реализацию; это не утверждение о доступности актуального кода.
- `validates` и `compares` означают опубликованный результат в указанных
  условиях; это не независимая полевая валидность всей модели.
- библиографическое авторство не превращается в лидерство, вклад или
  руководство;
- пять components и пять views — проектные представления корпуса, а не
  универсальная онтология AgroTool;
- gap candidate фиксирует отсутствие high-tier manifest в выбранном срезе, но
  не доказывает отсутствие исследований в полном корпусе.

## Состав immutable preview

Пакет находится в
[`public/data/releases/3.0.0-rc.1+20260808`](../public/data/releases/3.0.0-rc.1+20260808)
и содержит 575 файлов. `public_commit` намеренно равен `null`: это признак
release candidate до отдельного finalize-коммита.

| Сущность | Количество |
|---|---:|
| works / persons / sources | 1 222 / 808 / 1 290 |
| organizations / topics | 4 / 20 |
| groups / group versions / memberships | 20 / 20 / 262 |
| person relations | 3 077 |
| evidence summaries | 117 |
| graph projections | 126 |
| components / views / mappings | 5 / 5 / 20 |
| component state events | 20 |
| bibliographic role assertions | 60 |
| evidenced historical stages | 8 |
| bounded gap candidates | 5 |
| open GitHub issue snapshots | 0 |

На 2026-08-08 публичный GitHub-репозиторий не имеет открытых Issues; четыре
существующие записи закрыты. Поэтому preview не создаёт фиктивную активность и
оставляет `issue_snapshots` пустым.

## Выполненные проверки

| Gate | Результат |
|---|---|
| double-build byte equality | pass |
| v3 schemas, references, hashes, provenance and licences | pass |
| forbidden raw/private fields and non-HTTPS source URLs | pass |
| component × four-line completeness | pass |
| static portal build for four locales | pass |
| component, development, evidence, community, open-work and graph routes | pass |
| internal link check | pass |
| home/component-map JavaScript gzip budgets | pass |
| real-source WCAG A/AA automated routes | pass |
| no-JavaScript map/evidence/graph path | pass |
| fixture-marker absence in rendered preview | pass |

Команды воспроизведения:

```powershell
npm run release:v3:preview:check
npm run release:v3:preview:portal:check
```

## Что ещё не является доказанным

1. Preview не прошёл dated five-minute owner review из D-48/D-49.
2. Испанский и китайский интерфейс не имеют редакторского human approval.
3. Maintained UI ещё не переключён на полный sharded query runtime и
   cluster-first graph loader; текущие реальные страницы используют
   статическую генерацию, extractive progressive enhancement и 126
   существующих проекций.
4. Автоматизированный axe-анализ не заменяет ручную usability-проверку.
5. Публикация требует отдельного immutable payload/finalize commit, review PR и
   явного разрешения изменить `public/data/current.json`.

До этих действий preview не должен называться production v3 и не должен
подменять стабильный GitHub Pages выпуск.

## Связанные документы

- [Техническое задание](./TECHNICAL_SPECIFICATION.md)
- [Контракт публичных данных](./PUBLIC_DATA_CONTRACT.md)
- [Метод исследовательского графа](./RESEARCH_GRAPH_METHOD.md)
- [Архитектура портала](./PORTAL_ARCHITECTURE.md)
- [ADR-0004](./ADR-0004-PORTAL-VNEXT-KNOWLEDGE-MODEL.md)
- [План vNext](./PORTAL_VNEXT_IMPLEMENTATION_PLAN_20260807.md)
- [Трассируемость требований](./PORTAL_VNEXT_REQUIREMENTS_TRACEABILITY.md)
- [Статус реализации](./PORTAL_VNEXT_IMPLEMENTATION_STATUS_20260807.md)
- [Release governance](./RELEASE_GOVERNANCE.md)
