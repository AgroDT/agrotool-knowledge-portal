# Аудит завершённости цели portal UI v3.1

Дата: 2026-08-11  
Ветка: `feat/portal-ui-v3.1-remediation`  
Implementation baseline: `dfe3d23c64340aed1e7095d87fb7e993c32ad37b`  
Pull request: [#26](https://github.com/AgroDT/agrotool-knowledge-portal/pull/26)  
Вердикт: **automated GO для публикации UI как beta; NO-GO для
`accepted/stable` до внешних gates.**

Этот документ проверяет не наличие планов, а фактическое закрытие цели
[«UI beta → accepted stable»](./PORTAL_V3_REMEDIATION_PLAN_20260810.md) после
[независимого аудита](./PORTAL_V3_AUDIT_ASSESSMENT_20260810.md). Термины
статуса:

- `proved` — существует реализация и воспроизводимое automated evidence;
- `external gate` — результат нельзя честно создать в публичном репозитории;
- `not applicable` — пункт неприменим с явным обоснованием.

`proved` не заменяет D-48/D-49. Поэтому этот отчёт не классифицирует интерфейс
как принятый владельцем.

## 1. Проверка исходной оценки аудита

| Вывод аудита | Статус | Результат remediation |
|---|---|---|
| Data package и UI ошибочно воспринимаются как один stable-статус | `proved` | `/portal-build.json` и все maintained pages отдельно показывают data `3.0.0+20260808 — stable` и UI `3.1.0-beta.1 — beta / not accepted` |
| Evidence summary скрыт, поиск находится после полного реестра | `proved` | canonical `/[lang]/evidence/` начинает с поиска и пяти вопросов; summary находится в видимом `textContent`; публикации вынесены в paginated catalogue |
| FR-019 evidence-aware search отсутствует | `proved` | единый release/locale index, 12 shards, 20 prepared answers, четыре answer states и prepared no-JS routes |
| FR-018 resolver выбирает только по дате | `proved` | build-time resolver применяет version applicability, line-specific evidence hierarchy, date и reciprocal conflicts; при отсутствии allowlist context публикуется `unknown` |
| FR-002 catalog/community не пригодны для навигации | `proved` | коллекции названы, filters и pagination реализованы; community показывает 30 verified records/page и отдельно маркирует provisional scope |
| Graph начинается с projection и перегружает DOM | `proved` | default expert route начинается с 21 человекочитаемого cluster; детали загружаются chunks, старые projection URLs сохранены |
| Mobile navigation всегда раскрыта | `proved` | native disclosure работает с JS и без JS, mobile first-task проверяется на 390×844 |
| Open-work показывает пустой список без объяснения | `proved` | issue snapshots и gap candidates разделены; count, scope, capture/release time, stale/archive и нулевое состояние видимы |
| `usedLocale` и `fallback_ru` теряются | `proved` | presentation получает `{ text, usedLocale, status }`; fallback имеет `lang="ru"`, `data-translation-status` и видимую отметку |
| Stable UI не имеет owner acceptance | `external gate` | интерфейс остаётся beta; чек-лист подготовлен, но D-48/D-49 не подписаны |

Исходные количественные утверждения о старом UI не используются как критерий
успеха сами по себе. Их структурные причины исправлены, а новый UI оценивается
fail-closed route budgets, тестами задач и семантическими assertions.

## 2. Выполнение этапа A — governance и честный beta-статус

| Пункт | Статус | Evidence |
|---|---|---|
| A1. Датированная оценка независимого аудита | `proved` | [PORTAL_V3_AUDIT_ASSESSMENT_20260810.md](./PORTAL_V3_AUDIT_ASSESSMENT_20260810.md) разделяет подтверждённое, уточнения и требующие воспроизведения числа |
| A2. Reproducibility report для v3 | `proved` | [REPRODUCIBILITY_REPORT_20260810.md](./REPRODUCIBILITY_REPORT_20260810.md) фиксирует commits C/A/B, tag, Pages hash, CI и отсутствие owner review |
| A3. Авторитетные контракты разведены по data/UI status | `proved` | [Technical Specification](./TECHNICAL_SPECIFICATION.md), [Project Decisions](./PROJECT_DECISIONS.md), [Architecture](./PORTAL_ARCHITECTURE.md), [Traceability](./PORTAL_VNEXT_REQUIREMENTS_TRACEABILITY.md) и [Release Governance](./RELEASE_GOVERNANCE.md) согласованы |
| A4. Старые status/source-audit документы не выданы за current verdict | `proved` | в документах от 2026-08-07/08 стоят historical banners и ссылки на текущий completion audit |
| A5. UI release contract, banner и честные limitations | `proved` | schema и `/portal-build.json` валидируются; `BaseLayout` подключён всеми maintained locale pages; существующий data Release не переписан и уже сообщает, что broad usability не валидирована |
| A6. Pages публикует beta-кандидат | `external gate` | PR #26 не объединён без отдельного разрешения владельца; действующий Pages остаётся на `main` |

Immutable data release, tag и checksums не изменялись. Отзыв или переписывание
`v3.0.0-20260808` не требуются.

## 3. Выполнение этапа B — функциональные исправления

План описывал PR 2–5 как логические пакеты. В реализации они объединены в один
публичный PR #26, но сохранены отдельные contracts, tests, artifacts и
ограниченные commits. Это отличие упаковки, а не снятие критериев.

### 3.1 Contracts, resolver и i18n

Статус: `proved`, кроме фактических production version contexts.

- schemas, generated types и synthetic fixtures добавлены до принятия новых
  полей;
- resolver version 2 публикует input hashes и объяснимый `decision_trace`;
- negative tests покрывают неприменимую новую версию, более сильное старое
  evidence, reciprocal/non-reciprocal conflict, равные события, отсутствие
  события, opaque range, incompatible states и cross-line leakage;
- immutable data v3 не содержит allowlisted `component_version_contexts`,
  поэтому все 20 component × line resolutions честно имеют `unknown /
  version_context_unavailable`.

Получение настоящих contexts — `external gate`, а не дефект resolver.

### 3.2 Evidence и search

Статус: `proved`.

- `/evidence/` и `/search/` используют один engine; canonical route —
  `/evidence/`;
- 4 locale manifests, 12 deterministic query shards и 20 prepared answers
  имеют schema, algorithm/input identifiers и hashes;
- positive, partial, ambiguous и no-answer представлены явно;
- URL восстанавливает `q`, entity, year, language, document type, author,
  layer, component и status filters;
- пять D-30 вопросов имеют статические no-JS routes;
- summary, claim type, subject/object, source, locator, applicability,
  algorithm/input context и limitations видимы пользователю.

### 3.3 FR-002/003/004, навигация и open work

Статус: `proved`.

- FR-002: восемь коллекций имеют названия; catalogues используют bounded page
  size, facets, combined progressive filters и no-JS single-facet routes;
- FR-003: person profile показывает canonical name, aliases, identity status,
  works, topics/groups/organisations, evidence-backed roles, опубликованные
  graph metrics, computation definitions/filters и source links;
- person metrics прямо обозначены как описательные: они не доказывают качество,
  вклад, руководство или лидерство и не образуют leaderboard;
- FR-004: group/group-version pages показывают hypothesis/status, versions,
  members и membership status, topics/components, public sources, evidence
  layers, limitations и reproducible run parameters; отсутствие
  predecessor/successor/evidence IDs показано явным нулевым состоянием;
- human-readable labels заменяют raw enums; технический code остаётся только
  вторичным идентификатором;
- mobile menu использует native disclosure, а open work имеет объяснимые
  empty/stale/archive states.

### 3.4 Graph, scale и Open Design

Статус: `proved`.

- production builder общий для current release и 10× fixture;
- cluster manifest, lazy chunks, graph inspector, semantic URL, table/text и
  static SVG/PNG equivalents согласованы;
- projection ID не является основным заголовком и остаётся техническим полем;
- большие graph/download tables пагинированы;
- [DESIGN-vnext](../design/portal-vnext/ui-spec/DESIGN-vnext.md),
  [User Flows](../design/portal-vnext/USER_FLOWS_VNEXT.md) и
  [State Matrix](../design/portal-vnext/STATE_MATRIX.md) синхронизированы с
  maintained UI; детали handoff зафиксированы в
  [design completion report](./PORTAL_V3_1_DESIGN_LABEL_COMPLETION_20260811.md).

## 4. Тесты и budgets

| Контракт | Автоматическое evidence |
|---|---|
| Resolver | semantic validator + negative unit fixtures; все 20 production resolutions fail closed в `unknown` |
| Search | 15 cases × 4 locales; все четыре answer states; deterministic hashes и shard validation |
| Evidence visibility | browser assertion проверяет summary в `textContent`, а не только в search attributes |
| Catalogues | facets, pagination continuity, URL restoration и no-JS routes |
| FR-003/004 | browser tests проверяют aliases, source-linked metrics, no-ranking limitation, group layers/parameters/sources и honest zero states |
| Localization | four-locale labels, `fallback_ru`, `lang="ru"`, original/translation status |
| Graph | cluster-first default, lazy detail, keyboard focus, inspector, URL/table parity и static alternatives |
| States | empty, stale, archived, conflict, unknown, invalid URL и JS-unavailable |
| Accessibility/mobile | axe, keyboard, skip link, touch targets, 320/390 reflow, 200%/400% equivalent widths; manual NVDA/JAWS gate не вводится |
| Scale | 12 220 works, 8 080 persons, 12 220 edges; maintained production routes также измеряются, а не подменяются fixture |

Fail-closed budgets применяются к RU/EN/ES/ZH на desktop 1440×900 и mobile
390×844:

| Класс | Raw/gzip HTML | DOM | Focusable | Initial rows | Height |
|---|---:|---:|---:|---:|---:|
| Главные и каталоги | 250/80 KiB | 2 000 | 80 | 50 | 12 viewport |
| Detail/graph | 500/150 KiB | 3 500 | 120 | 100 | 24 viewport |

Также блокируются: primary task вне first viewport, более трёх Tab после skip
link, home JS >150 KiB gzip, component/evidence/graph index >100 KiB, lazy graph
workbench >250 KiB, graph manifest >500 KiB, detail chunk >250 KiB и search shard
>750 KiB.

Последняя полная проверка до FR-003/004 follow-up прошла на
`7e12b128e11b9b591f1806200f028ac51c4a8a98`: local `npm run check` exit `0`,
140/140 unit tests; GitHub push run
[`31436220784`](https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/31436220784)
и PR run
[`31436222285`](https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/31436222285)
успешны на Ubuntu и Windows.

На implementation baseline `dfe3d23` дополнительно прошли:

- format, lint и Astro typecheck: 157 files, 0 diagnostics;
- targeted unit suite: 35/35;
- production build, artifact determinism, route budgets и links: exit `0` за
  231,4 секунды;
- browser contracts FR-003/004/localized enums и interactive graph navigation:
  2/2.

Финальное exact-head evidence после документационного коммита должно быть
получено полным `npm run check` и Linux/Windows Actions. Оно публикуется в PR
#26 и не заменяется этой промежуточной записью.

## 5. Этап C — что остаётся до accepted stable

| Пункт | Статус | Условие закрытия |
|---|---|---|
| C1. Новый allowlist package с version contexts | `external gate` | внешний producer передаёт разрешённый package; public repo только валидирует release PR |
| C2. Новый immutable data release при изменении data contract | `external gate` | preview и двухкоммитный stable protocol; v3.0.0 остаётся доступным |
| C3. Полный exact-head check Linux/Windows | `proved` для предыдущего head; требуется повтор для final head | local check и обе GitHub Actions jobs должны быть зелёными |
| C4. Owner review пяти D-30 flows | `external gate` | desktop, mobile, evidence/source transition, URL/locale и no-JS по точному commit |
| C5. Signed dated D-48/D-49 record | `external gate` | имя владельца, дата, UI/data versions и pass/block по каждому flow |
| C6. Tag/Release `portal-ui-v3.1.0` и exact tagged Pages | `external gate` | допускается только после C1–C5 без critical block |
| GitHub App/private GitLab automation | `not applicable` | архитектура намеренно не требует App, private access, scheduled harvest или outbound из public workflow |
| Ручной NVDA/JAWS release gate | `not applicable` | по принятому scope используются automated semantics, keyboard, axe и reflow; отдельный gate не вводится |

## 6. Инварианты и допустимая следующая операция

- public data `3.0.0+20260808`, tag и checksums не изменены;
- GitLab, private checkout, private pipeline и GitHub App не читались и не
  вызывались;
- `.agents/` и `skills-lock.json` остаются пользовательскими untracked files;
- PR #26 не объединяется без отдельного разрешения;
- beta deployment не является D-48/D-49 acceptance.

После финального exact-head CI следующая допустимая операция — только по явной
команде владельца: объединить PR #26 и проверить Pages **как beta**. Для
accepted/stable после этого всё ещё нужны allowlisted component contexts и
датированная owner acceptance.

## 7. Live follow-up после beta deployment

PR #26 был объединён как
`9ca61508d463a00dbbc29000ec07646e85ea3aca`; Pages workflow `31441876647` и
первичный live smoke завершились успешно. Более строгий preflight именно пяти
D-30 owner-review routes затем обнаружил пробел scope в первоначальном
route-budget evidence: 4/5 answer blocks начинались на 904–999 px при desktop
viewport 900 px.

Следовательно, утверждение выше о first-viewport coverage было доказано для
перечисленных maintained routes, но не для всех пяти prepared routes. Это не
отменяет beta deployment, который честно имеет `not_accepted`, однако запрещает
начинать D-48/D-49 review на этом commit.

Причина, correction и новые 40 fail-closed route cases зафиксированы в
[D-30 first-viewport correction report](./PORTAL_V3_1_D30_FIRST_VIEWPORT_CORRECTION_20260811.md).
Accepted/stable по-прежнему остаётся NO-GO до live verification correction,
allowlisted component contexts и owner acceptance.
