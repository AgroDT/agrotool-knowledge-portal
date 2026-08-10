# Статус итерации vNext «Карта и доказательства»

> Исторический implementation status до production v3. Он не является текущим
> release-status документом. После аудита 2026-08-10 data v3 остаётся stable,
> UI — beta; см.
> [PORTAL_V3_AUDIT_ASSESSMENT_20260810.md](./PORTAL_V3_AUDIT_ASSESSMENT_20260810.md)
> и
> [аудит выполнения remediation](./PORTAL_V3_REMEDIATION_COMPLETION_AUDIT_20260810.md).

Дата: 2026-08-07

Ветка: `feat/portal-vnext-map-evidence`

Статус production: **fail-closed; текущий public release v2 не изменён**

Обновление 2026-08-08: собран и проверен real-source allowlist preview
`3.0.0-rc.1+20260808`. Подробная сверка источника, исключения и release gates
зафиксированы в
[PORTAL_V3_SOURCE_TRANSFER_AUDIT_20260808.md](./PORTAL_V3_SOURCE_TRANSFER_AUDIT_20260808.md).

## Назначение документа

Этот отчёт отделяет выполненный synthetic vertical slice от production v3.
План и критерии находятся в
[PORTAL_VNEXT_IMPLEMENTATION_PLAN_20260807.md](./PORTAL_VNEXT_IMPLEMENTATION_PLAN_20260807.md),
а связь с решениями D-01—D-65 — в
[PORTAL_VNEXT_REQUIREMENTS_TRACEABILITY.md](./PORTAL_VNEXT_REQUIREMENTS_TRACEABILITY.md).

## Выполнено

| Пакет | Проверяемый результат | Основные артефакты |
|---|---|---|
| WP0 | продуктовая модель, ADR, план и трассируемость зафиксированы | [product brief](./PORTAL_VNEXT_PRODUCT_BRIEF.md), [ADR-0004](./ADR-0004-PORTAL-VNEXT-KNOWLEDGE-MODEL.md), [детальный план](./PORTAL_VNEXT_IMPLEMENTATION_PLAN_20260807.md) |
| WP1 | fail-closed v3 schema/fixture contract | `schemas/v3/`, `tests/fixtures/public-release/0.0.0-synthetic-v3+20260807/`, `scripts/check-v3-synthetic-release.mjs` |
| WP2 | Open Design handoff и правила переноса | [design handoff](../design/portal-vnext/README.md), [state matrix](../design/portal-vnext/STATE_MATRIX.md), [transfer decisions](../design/portal-vnext/TRANSFER_DECISIONS.md) |
| WP3 | opt-in v3 fixture loader и deterministic state resolver | `src/lib/release-data.ts`, `src/lib/vnext-data.ts`, `scripts/prepare-v3-portal-fixture.mjs` |
| WP4 | question-led home, component map/views, four-line state, history | `VNextHome.astro`, `VNextComponentMap.astro`, `/components/`, `/development/` |
| WP5 slice | extractive evidence list/search, original title separation, no-answer UI | `/evidence/`, contract-browser tests |
| WP6 | verified people/roles, multiple groups, immutable Issues, typed gap lifecycle | `/community/`, `/open-work/` |
| WP7 slice | expert route with lazy Cytoscape, URL filters, inspector, table/text/SVG/PNG parity | existing `/graphs/` projection UI plus v3 fixture projection |
| WP8 synthetic | four-locale UI, no-JS core path, automated WCAG, deterministic 10× artifacts and gzip budgets | `vnext-copy.ts`, `tests/contract-v3/`, `build-v3-scale-fixture.mjs`, `check-v3-portal-budgets.mjs` |

## Зафиксированные измерения

- scale fixture: 12 220 works, 8 080 persons, 12 220 edges, 80 clusters;
- largest search query shard: 6 809 bytes gzip, budget 750 KiB;
- graph cluster manifest: 4 304 bytes gzip, budget 500 KiB;
- largest graph detail chunk: 6 034 bytes gzip, budget 250 KiB;
- home and overview-map initial JavaScript: 328 bytes gzip each, budgets 150/100 KiB;
- v3 portal: 193 static pages after adding the four localized development routes;
- v3 browser contract: WCAG A/AA routes, four locales, invalid URL, unknown/conflict,
  no-answer, people/open-work negative assertions, graph parity and no-JS path.

Числа относятся к synthetic fixture и проверяют архитектурный запас. Они не
доказывают usability на реальной базе и не заменяют production package gate.

## Частично выполнено

1. Weighted/sharded scale index имеет version, field weights, stable shards,
   hashes и budgets, но maintained small-fixture UI пока использует компактный
   extractive client filter. Полный query/entity shard runtime должен быть
   принят вместе с реальным v3 пакетом.
2. Cluster manifest и lazy detail chunks строятся offline и проверяются
   побайтно, но small-fixture expert route использует существующий единый
   projection JSON. Переключение maintained UI на cluster-first loader требует
   production graph package и его parity fixtures.
3. Автоматическая проверка локализации покрывает основной vNext UI и все четыре
   home routes. Полный редакторский review испанского и китайского текста не
   выполнялся и не должен считаться human translation approval.
4. Open Design и automated accessibility не являются внешней usability
   validation. Owner five-minute review остаётся отдельным приёмочным evidence.

## Real-source preview от 2026-08-08

Пункт 1 прежнего списка production-блокеров выполнен для release candidate:
зафиксирован source commit
`7c03f1ed605670aaa4a49785736a5f973741a132`, frozen allowlist input, пять
evidence-rich компонентов и 20 component-line selections. Пакет содержит весь
допустимый базовый публичный каталог: 1 222 works, 808 persons, 1 290 sources и
126 graph projections.

Пункт 2 выполнен для preview: deterministic double-build, v3 validation,
privacy/licence/provenance checks, static portal, internal links, JS budgets,
automated WCAG A/AA и no-JavaScript path проходят. Синтетические fixture-маркеры
в real-source страницах запрещены отдельным тестом.

`public/data/current.json` не изменён, `public_commit` preview равен `null`,
поэтому этот результат не является опубликованным production v3.

## Production-блокеры

Production v3 запрещено публиковать до одновременного выполнения следующих
условий:

1. maintained UI принимает полный sharded query runtime и cluster-first graph
   loader либо принимается явное решение оставить текущую static/progressive
   реализацию; scale fixtures и реальные JS budgets уже проходят;
2. владелец выполняет dated five-minute flow review по D-48/D-49;
3. release PR отдельно показывает immutable payload commit и finalize/code
   commit; `public_commit: null` заменяется точным commit hash;
4. испанский и китайский интерфейс получает human editorial approval либо
   release сохраняет явное предупреждение о fallback/machine draft;
5. только после этого меняется `public/data/current.json` и проверяется GitHub
   Pages.

До выполнения этих условий production остаётся на `2.0.0+20260807`; synthetic
v3 доступен только через test build mode и не может стать `current`.

## Команды воспроизведения

```powershell
npm run fixture:v3:check
npm run fixture:v3:scale:check
npm run fixture:v3:portal:check
npm run release:v3:preview:check
npm run release:v3:preview:portal:check
npm run check
```

На Windows production build текущего большого v2 payload может занимать больше
двух минут. Ограничение времени оболочки не является падением gate; итог
фиксируется только после завершившейся команды с exit code 0.
