# Stage C readiness audit: AgroTool Portal UI 3.1

Дата: 2026-08-11
Проверенный GitHub baseline: `6d7c0f755be0dbf9255e4c0e2629d60c85c3b417`
Data/UI: `3.0.0+20260808` / `3.1.0-beta.1`
Вердикт: **consumer и acceptance mechanism готовы; accepted stable остаётся
NO-GO до production v4 package и датированного решения владельца.**

## 1. Проверенное текущее состояние

- `main`, `origin/main` и live `/portal-build.json` указывают на `6d7c0f7`;
- PR #28 с v4 context receiver объединён как `83383e4`;
- PR #29 с owner-acceptance gate объединён как `6d7c0f7`;
- exact-head checks PR #29 прошли на Ubuntu и Windows;
- Pages run
  [31509815036](https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/31509815036)
  завершил build и deploy со status `success`;
- live UI имеет `beta / not_accepted`, null candidate/report и не изменяет
  immutable data v3;
- пять D-30 routes и новые v4/acceptance JSON contracts возвращают HTTP 200;
- 20 component-line resolutions имеют
  `unknown / version_context_unavailable`, что соответствует отсутствию v4
  input и не является отрицательным утверждением о модели.

## 2. Requirement-by-requirement состояние этапа C

| Пункт | Evidence | Статус |
|---|---|---|
| C1. Allowlist package с contexts | schemas, types, validator и handoff готовы; production package отсутствует | `external-blocked / receiver-ready` |
| C2. Новый immutable data release | data v3 текущий; payload A и metadata B для v4 не создавались | `external-blocked` |
| C3. Exact-head checks | PR #29 и Pages build для `6d7c0f7` успешны | `automated-pass` для beta; повтор нужен для v4/activation |
| C4. Пять owner flows | template/schema готовы; review после v4 beta не проводилась | `external-blocked / gate-ready` |
| C5. Signed D-48/D-49 record | Markdown/JSON pair и GitHub evidence отсутствуют | `external-blocked` |
| C6. Stable tag/Release/Pages | `portal-ui-v3.1.0` отсутствует до C1-C5 | `blocked-by-design` |

## 3. Найденный enforcement gap

[UI_ACCEPTANCE_ACTIVATION.md](./UI_ACCEPTANCE_ACTIVATION.md) запрещал stable UI
без production contexts, но build gate проверял только owner record, ancestry
и metadata-only diff. Искусственная конфигурация `stable / accepted` поверх
data v3 могла пройти эту часть проверки.

Исправление в branch `fix/stable-ui-v4-context-gate`:

- beta поверх v3 остаётся допустимой;
- stable требует обе v4 schema identities;
- manifest требует положительный context count и JSON/CSV/schema inventory;
- отсутствие любого элемента блокирует build до owner record;
- targeted Vitest: 5/5; формат изменённых файлов: pass.

Локальный полный `npm run check` завершился с exit code `0` за 668,1 секунды:
18 Vitest files, 152/152 tests; Astro проверил 165 files без diagnostics; все
release, privacy, determinism, scale, build, link, accessibility и browser
stages прошли. Отдельный production `check-build` вернул:

```text
UI_STABLE_DATA_CONTEXT_PENDING beta
UI_OWNER_ACCEPTANCE_PENDING beta/not_accepted
BUILD_CONTRACT_OK
```

Exact-head Ubuntu/Windows Actions ещё должны пройти после публикации branch.
До merge это исправление-кандидат, а не доказанное состояние `main`.

## 4. Внешний production input

Единичный JSON не принимается. Нужен полный bounded candidate нового immutable
release по
[COMPONENT_VERSION_CONTEXTS_INTAKE.md](./COMPONENT_VERSION_CONTEXTS_INTAKE.md):

- полный v4 directory и manifest;
- JSON/CSV parity для `component_version_contexts`;
- ровно один active default для каждой active pair component x line;
- source/evidence/provenance/licence bindings в том же release;
- preview pointer только на release branch;
- deterministic double-build и двухкоммитный stable protocol A/B.

Public repository не читает GitLab, private checkout или внешний model
repository и не использует GitHub App, PAT, deploy key, scheduled harvest или
live API fetch.

## 5. Когда допустима owner acceptance

Current v3 beta нельзя подписать как основание для stable: activation contract
требует production v4 contexts. Правильная последовательность:

1. принять и провалидировать внешний v4 package;
2. выпустить новый immutable data release по A/B protocol;
3. развернуть UI beta на exact commit с этим data release;
4. повторить D-30 preflight на desktop/mobile/no-JS;
5. владелец выполняет пять flows и публикует GitHub decision;
6. integrator создаёт датированную Markdown/JSON pair;
7. metadata-only activation проходит v4, owner, ancestry и diff gates;
8. затем создаются tag `portal-ui-v3.1.0`, GitHub Release и exact-tag Pages
   verification.

## 6. Границы итогового утверждения

Accepted stable не доказывает независимую broad-user usability validation,
качество software, научную валидность, полевую пригодность, полноту корпуса,
лидерство исследователей или официальность algorithmic groups. Owner
acceptance доказывает только прохождение D-30 flows владельцем на точном commit
с явно признанными limitations.

## 7. Follow-up: полный v4 intake rehearsal от 2026-08-12

После публикации PR #30 повторный аудит receiver нашёл разрыв между unit-level
v4 bundle fixture и фактическим полным release/portal intake. Разрыв закрыт
синтетической репетицией, описанной в
[PORTAL_V3_1_V4_INTAKE_REHEARSAL_20260812.md](./PORTAL_V3_1_V4_INTAKE_REHEARSAL_20260812.md):

- полный v4 directory, manifest, JSON/CSV, schemas, hashes и static equivalents;
- byte-identical double build и независимый release validator;
- 20 default contexts для 5 active components × 4 lines;
- сборка 297 страниц и 20 explainable resolutions без
  `version_context_unavailable`;
- browser contract для visible context ID, unknown/conflict, WCAG и no-JS.

Статус C1 уточняется до `external-blocked / receiver-rehearsed`: executable
consumer path проверен на синтетических данных, но production v4 package всё
ещё отсутствует. C2, C4, C5 и C6 не изменились.

## 8. Follow-up: fail-closed v4 release protocol от 2026-08-12

После merge PR #31 (`032ffb9`) отдельно проверен переход от полного candidate
directory к preview pointer и двухкоммитному stable release. Ранее этот путь
оставался v3-specific и частично требовал ручного редактирования metadata.

Добавленный generic protocol:

- принимает только полностью валидный v4 package с положительным context count
  и полным JSON/CSV/schema inventory;
- выбирает только prerelease в `preview`, пересчитывая manifest SHA-256;
- требует чистый HEAD commit A, tracked candidate files и
  `public_commit: null`;
- записывает SHA commit A и допускает в commit B ровно три metadata paths;
- проверяет неизменность payload bytes и откатывает metadata при любой ошибке;
- негативно проверяет stable-as-preview, prerelease finalization, неверный SHA,
  грязный pointer и повторную finalization.

Изолированная репетиция проходит на synthetic full v4 package; подробности — в
[PORTAL_V3_1_V4_RELEASE_PROTOCOL_REHEARSAL_20260812.md](./PORTAL_V3_1_V4_RELEASE_PROTOCOL_REHEARSAL_20260812.md).
Это повышает C2 до `external-blocked / protocol-rehearsed`, но не создаёт
production v4 data, commit A/B или право на stable UI. C4–C6 не изменились.
