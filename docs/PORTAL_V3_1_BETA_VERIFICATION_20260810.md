# Проверка beta-кандидата AgroTool Knowledge Portal 3.1

Дата: 2026-08-10

Статус: **automated GO для публикации UI beta; NO-GO для accepted/stable UI**

Проверяемая реализация: commit
`7758ae97e3ab9d852d7feb3d9f91978a6f012d1d`

UI/data identity: `3.1.0-beta.1` / immutable `3.0.0+20260808`

## Итог

Release-blockers и критические UX-дефекты из независимого аудита устранены в
maintained implementation настолько, насколько это возможно без нового
allowlist-пакета и ручного решения владельца. Data payload, current pointer и
исторический data tag не изменялись.

Beta остаётся `not_accepted`, потому что:

1. D-48/D-49 owner review пяти flows ещё не заполнен;
2. data v3 не содержит explicit component version contexts, поэтому production
   resolver честно показывает `unknown` вместо выдуманного last-known state;
3. broad-audience usability и human approval ES/ZH не заявляются.

## Реализованные исправления

| Область аудита | Проверяемый результат |
|---|---|
| Governance | data stable и UI beta разделены в `/portal-build.json`, release strip и authoritative docs |
| Evidence | search расположен до результатов; summary, claim type, source, locator, applicability и limitations видимы |
| FR-019 | единый deterministic engine имеет positive/partial/ambiguous/no-answer, 15 cases × 4 locales и пять prepared no-JS routes |
| FR-018 | resolver применяет lifecycle/component/line, version applicability, line-specific authority, date и reciprocal conflicts |
| Localization | `usedLocale`/status доходят до presentation; fallback получает `lang="ru"` и `fallback_ru` |
| Catalogues/community | collection labels, FR-002 filters, shareable URL, single-facet no-JS routes и pagination |
| Open work | явные zero/count/scope/snapshot/archive states без live GitHub claim |
| Mobile | native disclosure navigation; primary task измеряется на 390×844 |
| Graph | 21 overlapping algorithmic clusters, no-primary semantics, lazy addressable chunks, human H1 и совместимые projection URLs |
| Scale | evidence/download/community/graph tables paginated; facets вынесены из HTML |
| Regression gates | machine-readable `/portal-route-budgets.json` блокирует превышения до Pages deployment |

## Единый локальный gate и кроссплатформенное уточнение

Команда:

```powershell
npm run check
```

Базовая реализация на exact head `aab132c126b26f2e76809247ff38ff1cb207a4e6`
прошла эту команду с exit code `0` за 654,6 секунды.

- Vitest: 118/118 tests в 12 files;
- production Playwright: 41/41;
- v2 contract: 8/8;
- v3 synthetic contract: 17/17;
- v3 allowlist-preview contract: 12/12;
- scale fixture: 12 220 works, 8 080 persons, 12 220 edges;
- secret scan, public policy, schemas, provenance, release determinism и link
  integrity прошли;
- production build: 36 361 HTML pages и 1 298 593 локальных ссылочных
  разрешения.

Перед успешным полным прогоном один stable double-build дважды получил
transient `ENOENT` внутри синхронизируемого `tests/.tmp`. Отдельный clean retry
прошёл (`575` files, `573` payload files), затем весь `npm run check` завершился
с exit code `0`. Код gate не менялся без доказанной постоянной причины.

Первый GitHub Ubuntu run на этом PR выявил реальную platform-sensitive границу:
несколько mobile routes превышали 12 viewport на 0,04–0,66, а evidence/graph
primary control оказывался ниже 844 px. Gate не ослаблялся. Commit
`5d5969a2099100790b5705445d38a416883fd0bf` уменьшил catalogue page size с 50
до 40, evidence page size с 12 до 10 и создал устойчивый mobile first-task
запас. Повторный Ubuntu run подтвердил исправление высоты и evidence, но
выявил ещё один узкий запас: только русский legacy projection URL переносил
длинный H1 и оставлял legend ниже первого viewport. Commit
`7758ae97e3ab9d852d7feb3d9f91978a6f012d1d` сделал раннюю cluster-first ссылку
реальной primary task вторичной technical projection page. На 390×844 её
локальный `primaryTop` равен 560 px для RU и 437–544 px для других локалей;
после skip link она достигается одним Tab. После исправлений отдельно прошли:

- `npm run build`, включая route budgets и link integrity;
- format, lint и Astro typecheck: 0 errors/warnings/hints;
- Vitest: 118/118;
- production Playwright: 41/41.

Новая production-сборка содержит 36 781 HTML pages и 1 310 701 локальное
ссылочное разрешение. Exact-head Linux/Windows повтор выполняет GitHub CI.

## Maintained-route budgets

Источник: сгенерированный production `/portal-route-budgets.json`, status
`pass`; 64 комбинации route × locale × viewport.

| Метрика | Максимум | Budget |
|---|---:|---:|
| Core HTML raw/gzip | 135 220 / 26 098 bytes | 250 / 80 KiB |
| Detail HTML raw/gzip | 387 874 / 70 633 bytes | 500 / 150 KiB |
| Home initial JS gzip | 328 bytes | 150 KiB |
| Evidence initial JS gzip | 1 930 bytes | 100 KiB |
| Graph index initial JS gzip | 1 162 bytes | 100 KiB |
| Largest lazy JS asset gzip | 136 475 bytes | 250 KiB |
| Cluster manifest gzip | 3 371 bytes | 500 KiB |
| Largest cluster chunk gzip | 11 420 bytes | 250 KiB |
| Largest graph facet gzip | 69 070 bytes | 250 KiB |
| Largest search index gzip | 223 218 bytes | 750 KiB |

DOM, visible focus targets, initial rows, page height, first-viewport task и
не более трёх Tab после skip link также прошли для RU/EN/ES/ZH на 1440×900 и
390×844.

## Public/private и научная граница

- `public/data/**` не изменён;
- cluster/search artifacts детерминированно производятся только из уже
  опубликованного allowlisted public release;
- GitLab/private corpus/live API/GitHub App не читались и не вызывались;
- overlapping group memberships не превращены в primary group или leadership;
- component state `unknown` не повышается до availability, validation или
  maturity claim;
- browser budgets и automated WCAG не выдаются за пользовательскую приёмку.

## Оставшиеся gates

1. GitHub CI должен повторить `npm run check` на Windows и Linux для exact PR
   head.
2. После merge требуется развернуть Pages как `3.1.0-beta.1` и проверить
   `/portal-build.json`, `/portal-route-budgets.json` и пять live routes.
3. Владелец заполняет
   [PORTAL_V3_1_OWNER_ACCEPTANCE_20260810.md](./PORTAL_V3_1_OWNER_ACCEPTANCE_20260810.md).
4. Accepted component states требуют нового allowlist release с explicit
   version contexts; immutable v3 нельзя переписывать.

До выполнения пунктов 1–3 UI остаётся beta. Пункт 4 не блокирует честный beta
интерфейс с `unknown`, но блокирует заявление о version-resolved production
состоянии компонентов.
