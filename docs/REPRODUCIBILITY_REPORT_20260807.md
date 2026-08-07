# Итоговый отчёт воспроизводимости — 2026-08-07

## 1. Вердикт и границы проверки

Исходный план этапов 0–12 и все 16 критериев раздела 16 ТЗ выполнены для
публичного AgroTool Knowledge Portal на stable release `2.0.0+20260807`.

Проверка выполнена только в public checkout и публичном GitHub repository. Она
не включает чтение private corpus, GitLab или private pipeline. Private commit
ниже является сохранённым provenance из публичного manifest, а не результатом
новой инспекции private system. Это не ослабляет public release gates: текущий
release либо переносит уже опубликованные allowlisted scientific tables без
изменения, либо строит из них только детерминированные представления.

Позднейшие решения владельца имеют приоритет над исходным планом:

- GitHub Apps, outbound и ручной package transport не входят в public release
  process;
- доказательство внешнего correction cycle не является public release gate;
- отдельная NVDA/JAWS-сессия не является critical gate; обязательная
  accessibility-матрица остаётся автоматизированной и fail-closed.

## 2. Проверенная идентичность

| Объект | Значение |
|---|---|
| GitHub repository | `https://github.com/AgroDT/agrotool-knowledge-portal` |
| `origin/main` | `8bc4c391f57276395f668f23f608775d5915fea5` |
| Merge PR | `#21`, merged 2026-08-07 12:15 UTC |
| Release ID | `2.0.0+20260807` |
| Payload commit A | `893ad343e2027b26af78b8f6d200f9e1b0f70fd4` |
| Metadata commit B | `171a318fe9f2a2775cbbd7c09662c76ba1b01793` |
| Stable tag | `v2.0.0-20260807`, dereferenced to commit B |
| Source private commit | `254a2a3bd7a23720fda793d93bf7501e0c6e027b` (manifest provenance only) |
| Current manifest SHA-256 | `1a1e62cbecab0d8ba3c2ddc759a58e76fafbb656ddcd00278962578978e0aee5` |
| GitHub Release | `https://github.com/AgroDT/agrotool-knowledge-portal/releases/tag/v2.0.0-20260807` |

`public/data/current.json`, tag B and manifest agree. The release is stable,
not a draft and not a prerelease.

## 3. Этапы 0–12

| Этап | Статус | Проверяемое доказательство |
|---|---|---|
| 0. Документы | PASS | ТЗ, decisions, public contract, architecture, method, plan, governance and traceability agree on the GitHub-only boundary and two-commit protocol |
| 1. Bootstrap | PASS | Node `24.18.0`, npm `11.18.0`, Astro `7.1.4`, npm lockfile and four locale roots are pinned and exercised in CI |
| 2. Schemas and fixture | PASS | Draft 2020-12 schemas, synthetic fixture and negative fail-closed tests are part of `npm run check` |
| 3. Safe public package | PASS for public acceptance | Current immutable allowlist release passes schema, privacy, provenance, licence, URL and referential gates; private runtime was not accessed from this scope |
| 4. Scientific graph | PASS | Published consensus groups, fractional coauthorship, large-team sensitivity and 126 deterministic projections; unsupported scientific relations remain absent rather than inferred |
| 5. UX shell | PASS | Overview, methodology, limitations, downloads and corrections work without the canvas |
| 6. Catalogues and search | PASS | Static catalogues, cards and locale search indexes cover the current manifest; provisional persons require opt-in |
| 7. Interactive graphs | PASS | Four modes, URL state, preset positions, filters, keyboard flow, synchronized tables and v2 relation semantics pass browser tests |
| 8. Routes and static graphs | PASS | Five routes and every projection's SVG/PNG/table derive from release entities and shared IDs |
| 9. Downloads | PASS | JSON, CSV, GraphML, schemas, changelog and checksums are published and cross-validated |
| 10. Corrections | PASS under current decision | Four Issue templates and stable-ID links remain; Issues never mutate scientific JSON automatically |
| 11. CI and Pages | PASS | Public Ubuntu/Windows quality gates and Pages succeed without private credentials, outbound or GitHub App |
| 12. Stable release | PASS | Immutable payload, commit A/B protocol, tag, GitHub Release, Pages and this dated report are present |

## 4. Состав текущего release

| Сущность | Количество |
|---|---:|
| Works | 1 222 |
| Persons | 808 |
| Sources | 1 290 |
| Organizations | 4 |
| Topics | 20 |
| Groups / group versions | 20 / 20 |
| Historical stages | 0 |
| Memberships | 262 |
| Person relations | 3 077 |
| Evidence summaries | 24 |
| Routes | 5 |
| Metrics | 328 |
| Graph projections | 126 |

Production projection `GP_RELATIONS_GROUPS_ABCD_ALL` contains 208 nodes and
318 edges: 18 `supervised_by`, 18 `same_project_as`, 262
`member_of_group_version` and 20 `version_of_group` relations. Direction and
evidence metadata are consistent across JSON, GraphML, SVG and the accessible
HTML table.

The release intentionally contains no `academic_descendant_of`,
`continued_work_of` or `related_by_topic` records because its immutable source
release has no approved facts of those types. `historical_stages` is empty
because no record passed the evidence-summary gate. These are explicit
scientific boundaries, not missing UI support.

## 5. Локальная проверка 2026-08-07

The local installation reports Node `24.14.0` and npm `11.13.0`; exact pinned
Node/npm coverage is therefore taken from clean GitHub Windows and Ubuntu jobs.
The same checkout passed locally:

- tracked-file Prettier check: 2 541 files;
- ESLint and Astro check: 74 files, 0 diagnostics;
- generated types and search-index parity;
- synthetic release build and validation;
- current release validation: 126 projections;
- public-only deterministic rebuild: 551/551 files, no diff;
- secret scan: 2 544 files;
- policy audit: 512 dependencies and 2 workflows;
- unit suite: 79/79;
- production browser/accessibility suite: 36/36;
- v2 contract browser suite: 8/8;
- production Astro build and link/locale validation.

The composite `npm run check` initially saw an unrelated untracked
`.agents/.../openai.yaml`. That file is not part of Git or CI and was not
changed. The formatting gate was rerun over every tracked file in bounded
batches; all 2 541 tracked files passed. All remaining scripts from the
composite command passed unchanged.

## 6. GitHub CI, tag and Pages

PR `#21` has four successful clean quality jobs on its final metadata commit:

- two Ubuntu `Node 24.18` jobs;
- two Windows `Node 24.18` jobs.

Pages run `31177415180` for merged `main` completed build and deploy
successfully. Pages run `31177509018` for the stable tag completed build and
deploy successfully, including tag mapping validation.

Live HTTP checks returned `200` and the current release ID for:

- `/ru/`, `/en/`, `/es/`, `/zh-Hans/`;
- `/ru/graphs/GP_RELATIONS_GROUPS_ABCD_ALL/`;
- `/data/current.json`;
- `/data/releases/2.0.0+20260807/release.json`.

## 7. Шестнадцать критериев ТЗ

| № | Критерий | Статус | Evidence |
|---:|---|---|---|
| 1 | Clean clone по lockfile | PASS | Four clean GitHub Ubuntu/Windows jobs use `npm ci` and pinned runtime |
| 2 | Pages открывает четыре локали | PASS | Live HTTP 200 for all four locale roots |
| 3 | Главная, каталоги, маршруты и четыре graph modes | PASS | Static build, links and 36 production browser tests |
| 4 | Default A+B verified соответствует manifest | PASS | Validator and projection tests preserve 164 persons / 783 pairs baseline |
| 5 | C/D, provisional and peripheral are opt-in | PASS | URL/default-state and visibility tests |
| 6 | Dynamic groups passed consensus | PASS | 20 versioned algorithmic group hypotheses with fixed consensus run IDs and explicit limitations |
| 7 | Groups have status, period, evidence boundary and thematic name | PASS | Schemas, name validator, periods, sources and visible `Рабочая гипотеза`; no unsupported strong status |
| 8 | Multiple membership is displayed and exported | PASS | 262 standalone memberships and graph/table/export parity |
| 9 | Roles are not inferred from author order | PASS | Negative policy tests and evidence-bound directed relations |
| 10 | Metrics are defined and do not form a leaderboard | PASS | 328 contextual metrics; ranking UI and composite score are absent |
| 11 | JSON, CSV and GraphML agree | PASS | Cross-format parity and checksums |
| 12 | Static images and tables match graph filters | PASS | Shared projection IDs and filtered SVG/table browser test |
| 13 | Privacy, provenance, licence and reproducibility gates | PASS | Current validator, secret/policy scans and deterministic rebuild |
| 14 | Issue templates are available | PASS | Four templates plus repository config |
| 15 | Manifest and GitHub Release contain version and commits | PASS | Manifest, A/B commits, dereferenced tag and stable GitHub Release agree |
| 16 | Known limitations avoid absolute completeness claims | PASS | Manifest warnings, limitations pages, changelog and Issue-resolution report |

Formal acceptance result: **16 PASS**.

## 8. Обязательная тестовая матрица

| Область | Статус | Покрытие |
|---|---|---|
| Mathematics | PASS | `n=1`, `n=2`, duplicate authors, fractional sum and large-team threshold |
| Identities | PASS | verified default, provisional opt-in, unresolved hard rejection |
| Evidence | PASS | directed relation requires subject/object, source and locator; author order creates no role |
| Groups | PASS | multiple membership, name-token gate, period containment and hypothesis status |
| Formats | PASS | JSON/CSV/GraphML IDs, counts, direction and key weights |
| UI and i18n | PASS | Four locales, visible fallback, unchanged original title, URL round-trip and no-JS path |
| Accessibility | PASS | axe, keyboard, focus, labels, accessibility tree, 200/400% reflow and no-JS equivalent |
| Security | PASS | Email, secret, raw body, private/local URL, unknown field and non-redistributable payload fail closed |
| Reproducibility | PASS | Two derived builds and committed payload agree for all 551 files |
| Release | PASS | Version, current pointer, payload/metadata commits, tag, Release and Pages agree |

## 9. Итоговые научные ограничения

- The public product is complete relative to its approved immutable input, not
  an assertion that all worldwide AgroTool-related literature has been found.
- All 20 groups and all 262 memberships remain algorithmic working hypotheses;
  they are not presented as demonstrated scientific schools.
- The four unresolved private identities remain excluded; 808 allowable person
  records are public.
- Missing Spanish and Chinese scientific narratives use visible fallback and
  remain translation warnings.
- Future canonical facts require a new external allowlist release. Public CI
  has no authority or credential to read or change the private source.
