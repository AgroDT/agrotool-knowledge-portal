# Отчёт воспроизводимости и post-publication audit — 2026-08-04

## 1. Вердикт и область доказательств

Публичный GitHub-выпуск AgroTool Knowledge Portal `1.0.0+20260803`
**прошёл 16 из 16 приёмочных критериев раздела 16 ТЗ**. Stable tag,
GitHub Release, GitHub Pages, public CI, release assets и live routes проверены
на GitHub после публикации.

Полный end-to-end план имеет статус **PASS WITH EXPLICIT LIMITATIONS**:

- реальная ручная проверка NVDA/JAWS не выполнена; подтверждены axe,
  клавиатурные сценарии, reflow 200/400%, accessibility tree и работа без
  JavaScript;
- private producer, GitLab runtime и настройка GitHub App outbound не
  инспектировались и не считаются подтверждёнными. Согласно GitHub-only границе
  исполнения они являются внешним producer contract.

Операционное дополнение от 2026-08-05: владелец отказался от использования
GitHub Apps. Актуальный authoritative contract предусматривает ручной
GitHub-only перенос deterministic allowlist package уполномоченным человеком в
bounded branch/PR. Это решение не меняет доказательства выпуска, собранные
2026-08-04, и не объявляет внешний producer runtime проверенным.

Отчёт основан только на содержимом public repository, GitHub API/Actions,
скачанных GitHub Release assets и HTTP-ответах GitHub Pages. Private source
commit ниже — provenance из публичного manifest, а не результат live-инспекции
private repository.

`REPRODUCIBILITY_REPORT_20260803.md` остаётся неизменяемым pre-publication
checkpoint. Настоящий документ заменяет только его устаревшие статусы remote
CI, GitHub Release и Pages.

## 2. Идентичность выпуска

| Поле | Проверенное значение |
| --- | --- |
| Canonical release ID | `1.0.0+20260803` |
| Snapshot date | `2026-08-02` |
| Stable Git tag | `v1.0.0-20260803` |
| Payload commit A | `1524196705a8cf408ae9930265236a07762d4fde` |
| Metadata commit B | `b43bded5f6cb7836c24a984375830b4004b689d8` |
| Source commit from public manifest | `254a2a3bd7a23720fda793d93bf7501e0c6e027b` |
| GitHub-only boundary commit | `14b8a60ab7f33352118e2136fcd00ca2d3a6d1ee` |
| Public repository | <https://github.com/AgroDT/agrotool-knowledge-portal> |
| GitHub Release | <https://github.com/AgroDT/agrotool-knowledge-portal/releases/tag/v1.0.0-20260803> |
| GitHub Pages | <https://agrodt.github.io/agrotool-knowledge-portal/> |

Удалённые `main` и feature branch указывали на commit B при release merge.
Pull request №1 был закрыт GitHub как fast-forward merge с
`mergeCommit = b43bded5...`, поэтому дополнительный merge/squash commit не
изменил SHA A/B. Stable annotated tag разыменовывается строго в commit B.
Позднейший documentation commit `14b8a60...` не меняет release payload,
manifest или stable tag.

Commit A добавляет ровно 544 файла и только под
`public/data/releases/1.0.0+20260803/`. Commit B меняет ровно:

- `public/data/current.json`;
- `public/data/releases/1.0.0+20260803/checksums.sha256`;
- `public/data/releases/1.0.0+20260803/release.json`.

## 3. Состав и версии

Public validator подтвердил:

| Сущность | Количество |
| --- | ---: |
| works | 1 222 |
| persons | 808 |
| sources | 1 290 |
| organizations | 4 |
| topics | 20 |
| groups | 20 |
| group versions | 20 |
| memberships | 262 |
| person relations | 3 077 |
| evidence summaries | 24 |
| routes | 5 |
| metrics | 328 |
| graph projections | 125 |

Все public schemas имеют version `1.0.0`. Manifest фиксирует
`public_exporter`, `community_analysis` и `layout` `1.0.0`, NetworkX `3.6.1`,
NumPy `2.5.1`, jsonschema `4.26.0` и igraph compatibility marker `1.0.0`.

Default verified A+B projection содержит 164 персоны и 783 уникальные пары.
Large-team sensitivity threshold равен 10 уникальным публичным авторам и
исключает 12 A+B works. Эти значения не трактуются как field validation,
научное качество или лидерство.

## 4. Public CI и локальная проверка

Полный `npm run check` на Windows для текущего public checkout завершился с
exit code 0 за 130 секунд. Зафиксированы:

- Prettier: все файлы соответствуют формату;
- ESLint: PASS;
- Astro typecheck: 60 файлов, 0 errors, 0 warnings, 0 hints;
- generated TypeScript types: current;
- synthetic release: current и schema-valid;
- stable current pointer: `CURRENT_RELEASE_POINTER_OK`;
- secret scan: `SECRET_SCAN_OK 1964 files`;
- policy: `PUBLIC_POLICY_OK 512 dependencies, 2 workflows`;
- search indexes: current;
- unit tests: 5 test files, 34/34 tests;
- static build и link checks: PASS;
- Playwright accessibility/e2e: 23/23 tests.

GitHub-hosted проверки на Node `24.18.0` и npm `11.18.0`:

- release feature push:
  <https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/30900969225>;
- release pull request:
  <https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/30901042759>;
- GitHub-only documentation push:
  <https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/30903889900>;
- GitHub-only documentation pull request:
  <https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/30903894088>.

Каждый public quality run имеет успешные Ubuntu и Windows jobs. Workflow
выполняет `npm ci`, `npm audit --audit-level=high`, полный `npm run check` и не
получает private credentials.

## 5. GitHub Pages и live smoke

Pages включён с `build_type: workflow`, HTTPS enforced. Environment допускает
только branch `main` и tags `v*`.

Успешные deployment runs:

- stable tag:
  <https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/30901338309>;
- release `main`:
  <https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/30901300375>;
- GitHub-only documentation `main`:
  <https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/30904151806>.

HTTP GET вернул `200` для:

- `/`, `/ru/`, `/en/`, `/es/`, `/zh-Hans/`;
- `/ru/catalog/`, `/ru/routes/`, `/ru/graphs/`;
- `GP_PP_AB_VERIFIED_ALL`, `GP_PW_A_VERIFIED_ALL`,
  `GP_PC_A_VERIFIED_ALL`, `GP_PO_A_VERIFIED_ALL`;
- `data/current.json` и versioned `release.json`;
- default verified A+B SVG и PNG.

## 6. GitHub Release и хеши

GitHub Release не является draft или prerelease. Он содержит version, commits,
counts, schema/algorithm versions, translation completeness, known limitations,
immutable tagged data link и recommended citation.

Скачанные assets побайтно совпали с файлами commit B:

| Asset | SHA-256 | Результат |
| --- | --- | --- |
| `release.json` | `65c0d78839ede617a666aa7d2912bbc0726b40e78dad31e25743fb138c0ef789` | MATCH |
| `checksums.sha256` | `5788a23aab95620121b3d80922369cb4108fa2356632d43b4b174c1bc0fd7747` | MATCH |
| `CHANGELOG.md` | `2d5b900a4e1b9a8c98b94923599b46c0503966dcd0bdf5284e5d2a7c3493f5bc` | MATCH |

Полные JSON, CSV, GraphML, schemas и static alternatives доступны по
immutable tagged directory:

<https://github.com/AgroDT/agrotool-knowledge-portal/tree/v1.0.0-20260803/public/data/releases/1.0.0%2B20260803>

## 7. Приёмочные критерии раздела 16 ТЗ

| № | Критерий | Статус | Публичное доказательство |
| ---: | --- | --- | --- |
| 1 | Clean clone по lockfile | PASS | Clean Windows run; GitHub Ubuntu/Windows `npm ci` и full gates |
| 2 | Pages открывает четыре локали | PASS | Live HTTP 200 для `ru`, `en`, `es`, `zh-Hans` |
| 3 | Главная, каталоги, маршруты и четыре graph mode | PASS | Static build, live smoke, 34 unit и 23 browser tests |
| 4 | Default A+B verified соответствует manifest | PASS | 164 persons/783 pairs; validator и projection tests |
| 5 | C/D, provisional и peripheral только opt-in | PASS | Default-state, URL-state и visibility tests |
| 6 | Динамические группы прошли consensus | PASS | 20 versioned group records с consensus metadata |
| 7 | Группы имеют статус, период, evidence и тематическое имя | PASS | Schemas, referential validation и profile build |
| 8 | Множественное членство отображается и экспортируется | PASS | 262 memberships; schema/catalog/profile tests |
| 9 | Роли не выводятся из author order | PASS | Negative policy fixture и отсутствие role inference в UI/export |
| 10 | Метрики определены и не образуют рейтинг | PASS | 328 metric records с definitions; leaderboard отсутствует |
| 11 | JSON, CSV и GraphML согласованы | PASS | Cross-format parity, referential validation и checksums |
| 12 | Static images/tables отражают те же filters | PASS | Filtered SVG/table ID parity test и единый projection manifest |
| 13 | Privacy/provenance/license/reproducibility gates | PASS | Validator, secret scan, dependency/license policy и deterministic hashes |
| 14 | Issue templates доступны | PASS | Четыре публичных templates плюс `config.yml` в GitHub |
| 15 | Manifest и GitHub Release содержат version/commits | PASS | Published Release, manifest и remote tag проверены |
| 16 | Ограничения описаны без claims абсолютной полноты | PASS | Methodology, limitations, UI warnings, changelog и release notes |

Итог формальной приёмки ТЗ: **16 PASS**.

## 8. Обязательная тестовая матрица

| Область | Статус | Покрытие и граница утверждения |
| --- | --- | --- |
| Математика графа | PASS | `tests/graph-math.test.mjs` напрямую проверяет `n=1`, `n=2`, duplicate author, fractional sum и boundary 10/12 A+B works; результат sensitivity зафиксирован baseline report |
| Идентичности | PASS | verified default, provisional opt-in, unresolved hard failure |
| Доказательства | PASS | validator связывает directed relation с person-pair/source/locator; evidence-backed role tests блокируют author-order inference |
| Группы | PASS | validator проверяет multiple membership ID-set, thematic names без person-name tokens и вложенность membership/version periods |
| Форматы | PASS | JSON/CSV/GraphML IDs, counts и weights сверяются |
| UI | PASS | четыре локали, `fallback_ru`, original title, URL round-trip, no-JS |
| Доступность automated | PASS | axe A/AA, keyboard, focus, labels, 200/400%, accessibility tree |
| Доступность manual screen reader | NOT PERFORMED | Не заявляется проверка NVDA/JAWS; требуется отдельная ручная сессия |
| Безопасность | PASS | email, secrets, raw body, local/private URL, unknown field и `not_redistributable` fail closed |
| Public reproducibility | PASS | current/tag/commits/checksums/static artifacts и clean CI согласованы |
| Private two-export/runtime | OUT OF SCOPE | Не инспектировался; public report не делает private-runtime claim |
| Release | PASS | version, pointer, commits, tag, Release assets и Pages согласованы |

## 9. Security и governance

- GitHub Actions закреплены полными commit SHA.
- Public quality workflow имеет read-only default permissions.
- Pages deploy job отдельно получает только `pages: write` и
  `id-token: write`.
- Schedules, trackers и private repository credentials отсутствуют.
- High-severity dependency audit блокирует CI; проверенный audit содержит
  0 vulnerabilities.
- Public fields строятся по allowlist; schemas запрещают неизвестные поля.
- Relevance, body/full-text, DOI, access, identity и expert review остаются
  независимыми утверждениями.
- GitHub-only execution boundary закреплена в `AGENTS.md`,
  `CODEX_SESSION_START.md`, project decisions, architecture, implementation
  plan и release governance.

## 10. Известные ограничения

- Корпус не заявляется абсолютно полным и ограничен snapshot/search method.
- Четыре unresolved identities исключены.
- 46 non-HTTPS source records исключены без URL rewriting.
- Completeness scientific narratives: `ru` 99.8645%, `en` 99.5935%, `es` 0%,
  `zh-Hans` 0%; отсутствующие тексты используют видимый fallback.
- Algorithmic communities — `Рабочая гипотеза`, не доказанные научные школы.
- Centrality не является научным качеством, лидерством или вкладом.
- Large-team sensitivity исключает 12 A+B works с десятью и более авторами.
- Ручная NVDA/JAWS-проверка не выполнена.
- External private producer и фактический ручной GitHub-only outbound не
  подтверждены этим аудитом; GitHub Apps решением владельца не используются.

## 11. Воспроизведение public-проверки

На Node `24.18.0` и npm `11.18.0`:

```powershell
npm ci
npm audit --audit-level=high
npx playwright install chromium
npm run check
npm run validate:release -- public/data/releases/1.0.0+20260803
```

Для release tag workflow дополнительно выполняется:

```powershell
$env:GITHUB_REF_TYPE = 'tag'
$env:GITHUB_REF_NAME = 'v1.0.0-20260803'
npm run validate:tag
```

Критический failure нельзя трактовать как warning или обходить без нового
явного решения пользователя и публичного объяснения.
