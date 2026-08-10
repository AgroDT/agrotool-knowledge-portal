# Проверка beta-кандидата AgroTool Knowledge Portal 3.1

Дата: 2026-08-10

Статус: **automated GO для публикации UI beta; NO-GO для accepted/stable UI**

Проверяемая реализация: code commit
`e3063ea1b5953ed1ccfe8ec137e9ef00bec2b091`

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
| FR-019 | release-scoped manifest, 12 query shards и 20 prepared answers; единый engine имеет четыре answer states, 15 cases × 4 locales и combined URL filters |
| FR-018 | опубликованы schema входного version context и объяснимый `/component-state-resolutions.json`; resolver применяет lifecycle/component/line, applicability, authority, date и reciprocal conflicts; diagnostic `unknown` для невалидной неоднозначности не может попасть в публичный artifact |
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

Финальный локальный `npm run check` на code commit
`e3063ea1b5953ed1ccfe8ec137e9ef00bec2b091` завершился с exit code `0` за
647,3 секунды:

- Vitest: 126/126 tests в 13 files;
- production Playwright: 41/41;
- v2 contract: 8/8;
- production build: 36 789 HTML pages и 1 311 461 локальное ссылочное
  разрешение;
- resolver artifact: 20/20 component-line записей имеют честные
  `unknown / version_context_unavailable`, input manifest hash
  `b2cfd540e6d8ad7d163838dd093b365ae183440890ccc35fc7d90f4d91fd061c`
  и state-events hash
  `d23dc973476ca6238732209d869295ac9350c97e75610b9aaaa08a14f9e82eab`.

Дополнительный негативный gate различает допустимый `unknown` и невалидный
пакет: `version_context_unavailable` и отсутствие применимого evidence можно
опубликовать как честное неизвестное состояние; `ambiguous_unlinked_state`,
`invalid_conflict_link`, `context_scope_mismatch` и
`unresolvable_version_range` останавливают build до публикации. Public artifact
schema также не разрешает эти диагностические причины.

Exact-head GitHub CI завершён на проверенном PR head
`ba90d03d1f6210128728ae9f90eb75cd2c78f43e`, включающем проверенный code
commit и документацию:

- push run
  [`31414456087`](https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/31414456087):
  Ubuntu `SUCCESS`, Windows `SUCCESS`;
- PR run
  [`31414461159`](https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/31414461159):
  Ubuntu `SUCCESS`, Windows `SUCCESS`;
- после этих runs GitHub сообщил для PR #26 `mergeStateStatus: CLEAN`.

### Fidelity follow-up: planned routes and community page size

Дополнительная построчная сверка с исходным remediation-планом закрыла два
расхождения:

1. commit `53c9889b17a42f88732b8ca6cf86cce450c0dba2` добавил совместимый
   `/[lang]/evidence/questions/history/`, использующий тот же canonical
   prepared answer, что `development-history`;
2. commit `b178768d29e0383586c545d789895dcbd40663bc` восстановил требуемые
   30 verified persons на community page вместо 15.

Чтобы 30 карточек не нарушали initial-load budget, secondary memberships и
evidence-backed roles помещены в нативный keyboard/no-JS disclosure. Основные
имя, verified status и переход к полной карточке остаются видимыми сразу.

`npm run check` на `b178768d29e0383586c545d789895dcbd40663bc`
завершился с exit code `0` за 655,4 секунды. Production Playwright:
42/42. Build: 36 721 HTML pages и 1 309 513 локальных ссылок. Community
budget: максимум 630 DOM nodes, 80 focusable, 9,27 viewport height и один Tab
до primary task. Пороговые значения не менялись.

### Fidelity follow-up: accepted UI tag path

Commit `83974c9a5f347465ecf3c78294f894eda413e9be` исправляет release-chain
разрыв: Pages workflow теперь принимает authoritative namespace
`portal-ui-v*`, а tag validator различает immutable data tags и UI tags.
Stable UI tag принимается только при одновременных условиях:

- stable SemVer без prerelease suffix;
- `channel=stable` и `acceptance_status=accepted`;
- непустой dated acceptance report;
- `source_commit` совпадает с exact commit, включая корректное разрешение
  annotated tag через `^{commit}`.

Beta-tag fail-closed integration check вернул `UI_BETA_TAG_BLOCKED`, прежний
data tag — `DATA_RELEASE_TAG_OK v3.0.0-20260808`. Полный
`npm run check` прошёл за 635,6 секунды; Vitest: 134/134 в 14 files,
production Playwright: 42/42.

### Fidelity follow-up: invalid resolver outcomes block publication

Commit `95dcacd07b7013496ccd06d47c92f9e2b13b3cc6` закрыл оставшийся разрыв
между диагностикой resolver и release semantics. Resolver по-прежнему создаёт
объяснимый diagnostic result, однако artifact builder завершает сборку ошибкой
для `ambiguous_unlinked_state`, `invalid_conflict_link`,
`context_scope_mismatch` и `unresolvable_version_range`. Публичная schema не
допускает эти причины, поэтому их нельзя обойти подстановкой готового JSON.

Допустимые `version_context_unavailable` и `no_applicable_evidence` остаются
честными `unknown`. На текущем immutable v3 production artifact содержит ровно
20/20 `unknown / version_context_unavailable`. Полный `npm run check` завершён
с exit code `0` за 636,9 секунды; Vitest: 136/136 в 14 files, все release,
schema, privacy, determinism, build, link, budget, accessibility и browser
stages прошли.

### CI follow-up: deterministic rendered route budgets

На exact head `5ce19801c80d6bef460ff670766c1b0007c06640` push run
[`31427842699`](https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/31427842699)
дал Ubuntu `SUCCESS`, но Windows `FAILURE`: четыре community measurement
получили 81 focusable при budget 80. Одновременный PR run
[`31427852533`](https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/31427852533)
на том же exact head завершился `SUCCESS` на Ubuntu и Windows. Различие между
двумя одинаковыми Windows inputs подтвердило race измерителя, а не изменение
HTML или ослабление budget.

Причина: checker снимал focus/geometry на `DOMContentLoaded`, когда внешний CSS
мог ещё не скрыть неактивный desktop/mobile navigation variant. Commit
`986768c76734e627828bf9115f9873a2cdc3cd22` ждёт `load`, то есть измеряет
отрисованный интерфейс. Порог 80 не изменён, ссылки не удалялись. Два
последовательных route-budget прогона прошли для 36 721 HTML pages и 64
route/locale/viewport cases; затем полный `npm run check` прошёл с exit code
`0` за 635,9 секунды, Vitest 136/136.

## Maintained-route budgets

Источник: сгенерированный production `/portal-route-budgets.json`, status
`pass`; 64 комбинации route × locale × viewport.

| Метрика | Максимум | Budget |
|---|---:|---:|
| Core HTML raw/gzip | 135 220 / 26 098 bytes | 250 / 80 KiB |
| Detail HTML raw/gzip | 387 874 / 70 633 bytes | 500 / 150 KiB |
| Home initial JS gzip | 328 bytes | 150 KiB |
| Evidence initial JS gzip | 3 057 bytes | 100 KiB |
| Graph index initial JS gzip | 1 162 bytes | 100 KiB |
| Largest lazy JS asset gzip | 136 475 bytes | 250 KiB |
| Cluster manifest gzip | 3 371 bytes | 500 KiB |
| Largest cluster chunk gzip | 11 420 bytes | 250 KiB |
| Largest graph facet gzip | 69 070 bytes | 250 KiB |
| Largest search query shard gzip | 10 728 bytes | 750 KiB |

DOM, visible focus targets, initial rows, page height, first-viewport task и
не более трёх Tab после skip link также прошли для RU/EN/ES/ZH на 1440×900 и
390×844.

## Public/private и научная граница

- `public/data/**` не изменён;
- cluster/search artifacts детерминированно производятся только из уже
  опубликованного allowlisted public release;
- evidence query URL сохраняет `q`, entity, year, language, document type,
  author, layer, component и status; facet joins используют только stable IDs
  из публичных mappings/roles/works;
- GitLab/private corpus/live API/GitHub App не читались и не вызывались;
- overlapping group memberships не превращены в primary group или leadership;
- component state `unknown` не повышается до availability, validation или
  maturity claim;
- browser budgets и automated WCAG не выдаются за пользовательскую приёмку.

## Оставшиеся gates

1. После разрешённого merge требуется развернуть Pages как `3.1.0-beta.1` и проверить
   `/portal-build.json`, `/portal-route-budgets.json` и пять live routes.
2. Владелец заполняет
   [PORTAL_V3_1_OWNER_ACCEPTANCE_20260810.md](./PORTAL_V3_1_OWNER_ACCEPTANCE_20260810.md).
3. Accepted component states требуют нового allowlist release с explicit
   version contexts; immutable v3 нельзя переписывать.

До выполнения пунктов 1–2 UI остаётся beta. Пункт 3 не блокирует честный beta
интерфейс с `unknown`, но блокирует заявление о version-resolved production
состоянии компонентов.

## Follow-up: design/labels/group parameters, 2026-08-11

После основной beta verification дополнительно проверены maintained Open Design
handoff, raw public enum values и FR-004 algorithm parameters. Commit
`330d916591dc466c089c14fb62e9fc0cb0502b13` добавляет единый четырёхъязычный
слой labels, показывает воспроизводимые параметры allowlisted community runs и
добавляет browser/unit regressions. Публичные data artifacts не изменены.

Полный `npm run check` завершился с exit code `0` за 644,1 секунды; Vitest —
140/140 в 15 files. После order-only hardening graph-ledger fallback отдельно
прошли format check и 13/13 targeted tests. Полный разбор и обновлённые design
links находятся в
[PORTAL_V3_1_DESIGN_LABEL_COMPLETION_20260811.md](./PORTAL_V3_1_DESIGN_LABEL_COMPLETION_20260811.md).

Этот follow-up не закрывает D-48/D-49 и не разрешает stable UI release.
