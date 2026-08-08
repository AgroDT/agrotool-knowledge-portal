# Статус итерации vNext «Карта и доказательства»

Дата: 2026-08-07

Ветка: `feat/portal-vnext-map-evidence`

Статус production: **fail-closed; текущий public release v2 не изменён**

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

## Production-блокеры

Production v3 запрещено публиковать до одновременного выполнения следующих
условий:

1. получен реальный deterministic allowlisted v3 package с manifest, source
   commit, schema/algorithm versions, hashes, licence/provenance и 3–5
   evidence-rich components;
2. package проходит все critical validators и не содержит synthetic records;
3. search и graph production artifacts проходят scale, parity и budget gates;
4. владелец выполняет dated five-minute flow review по D-48/D-49;
5. release PR отдельно показывает immutable payload commit и code commit;
6. только после этого меняется `public/data/current.json` и проверяется GitHub
   Pages.

До выполнения этих условий production остаётся на `2.0.0+20260807`; synthetic
v3 доступен только через test build mode и не может стать `current`.

## Команды воспроизведения

```powershell
npm run fixture:v3:check
npm run fixture:v3:scale:check
npm run fixture:v3:portal:check
npm run check
```

На Windows production build текущего большого v2 payload может занимать больше
двух минут. Ограничение времени оболочки не является падением gate; итог
фиксируется только после завершившейся команды с exit code 0.
