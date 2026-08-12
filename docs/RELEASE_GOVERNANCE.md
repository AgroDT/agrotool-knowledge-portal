# Выпуски, лицензирование и исправления

## 1. Роли процесса

- внешний редактор может проверять научные исправления в canonical source;
- разработчик портала меняет код, UI и документацию public repository;
- release pipeline создаёт проверенный public package;
- public CI независимо проверяет и публикует package.

Один человек может исполнять несколько ролей, но этапы и доказательства не
сливаются.

Описание private-роли и release pipeline задаёт процесс, но не расширяет
полномочия автоматизированного участника public repository. Его действия
ограничены этим checkout и GitHub-репозиторием; private corpus и GitLab нельзя
читать, изменять или вызывать без отдельного явного поручения пользователя в
текущей задаче.

## 2. GitHub Issues

Предусмотрены шаблоны:

- исправление персоны;
- исправление публикации;
- исправление связи/группы;
- исправление перевода.

Issue должно запросить stable IDs, текущее и предлагаемое значение, источник,
обоснование и сведения о возможном конфликте идентичности/прав.

## 3. Жизненный цикл исправления

```text
submitted
  -> triaged
  -> needs_evidence | accepted_for_external_review | rejected
  -> included_in_future_allowlist_release | closed_without_data_change
```

Автоматическое принятие DOI/ORCID запрещено: даже устойчивый идентификатор может
быть привязан к однофамильцу или другому bibliographic object.

### Метки и причины закрытия

Канонический набор меток хранится в `.github/labels.yml`. Типовые переходы
отражаются метками `needs-triage`, `needs-evidence`,
`accepted-for-private-review`, `applied-in-private` и
`included-in-public-release`; отклонённые предложения получают `rejected`.
Метки состояния взаимоисключаемы, кроме предметных меток `person`,
`publication`, `research-graph`, `translation` и общей `correction`.

Issue закрывается только с одной из следующих причин и комментарием редактора:

- `completed`: изменение включено в public release; комментарий содержит
  release ID, ссылку на immutable каталог и stable ID записи;
- `not planned — duplicate`: указана исходная Issue;
- `not planned — insufficient evidence`: перечислено, какого публичного
  источника или локатора не хватает;
- `not planned — out of scope`: приведена граница ТЗ или data contract;
- `not planned — rejected after review`: дано краткое научное или
  идентификационное обоснование без private notes.

Закрытие Issue само по себе никогда не изменяет public payload. `completed`
допустимо только после включения изменения в immutable public release. Public
project не обязан доказывать внешний correction cycle и не держит Issue
открытым только из-за отсутствия доступа к external producer.

## 4. Изменение групп

При изменении group name, period, membership или status сохраняются:

- предыдущая версия;
- причина;
- supporting/rejecting evidence;
- algorithm version;
- editor decision, если применимо;
- release, в котором изменение стало публичным.

## 5. Лицензионная карта

- code/scripts/workflows: Apache-2.0;
- project-authored narratives, classifications, routes and translations:
  CC BY 4.0;
- third-party metadata: source-specific terms;
- link-only records: no redistribution claim;
- full text: excluded unless отдельный файл имеет явную совместимую лицензию и
  его публикация специально утверждена; default — не публиковать.

В public release record-level `license_class` имеет приоритет над общей
документацией.

## 6. Атрибуция CC BY 4.0

Рекомендуемая форма:

```text
AgroTool Knowledge Portal contributors, <release version>,
https://github.com/AgroDT/agrotool-knowledge-portal, CC BY 4.0.
```

Сторонние источники атрибутируются отдельно по provenance.

## 7. Семантические версии

- major: несовместимая schema/meaning change;
- minor: новый совместимый материал или функция;
- patch: исправление.

Build metadata содержит snapshot date. Git tag рекомендуется оформлять как
`v<semver>-<YYYYMMDD>`, если `+` неудобен для automation; canonical release ID
в manifest сохраняет `+YYYYMMDD`.

## 8. Release notes

Обязательны:

- source/private commit;
- public commit;
- counts и изменения counts;
- schema/algorithm versions;
- новые/изменённые группы;
- identity corrections;
- translation completeness;
- known limitations;
- checksums;
- ссылки на Issues.

## 9. Critical gates

Критические ошибки перечислены в ТЗ и public data contract. Override критической
ошибки запрещён без нового явного решения пользователя и публичного объяснения.

### 9.1 Public-only derived release

Для representation-only изменений применяется deterministic builder этого
репозитория. Он читает только предыдущий immutable public release, переносит
scientific tables без изменения и строит новые projections/formats. GitHub App,
PAT, deploy key, producer credential, outbound и ручной package transport не
используются.

Critical gates: source manifest hash, запрет новых scientific records,
byte-identical double-build, schemas, privacy, provenance, referential
integrity, cross-format parity, checksums и двухкоммитный protocol. Public-only
builder не получает права читать private corpus или автоматически применять
correction Issues.

## 10. GitHub Releases

Stable release содержит:

- source archive автоматически от GitHub;
- JSON/CSV/GraphML package или ссылку на immutable directory;
- checksums;
- release manifest;
- changelog;
- краткую recommended citation как repository/release URL.

Регистрация DOI не входит в текущий объём.

## 11. Privacy

Публичные Issues сами являются публичными. Шаблоны должны предупреждать не
публиковать закрытые документы, персональные контакты и tokens. Если такое
содержимое появилось, редактор использует механизмы удаления/редактирования
GitHub и не копирует его в corpus.

## 12. Analytics

В код сайта не добавляются trackers. Решения о содержании принимаются по
научной ценности, accessibility review и Issues, а не по профилированию
пользователей.

## 13. Управление выпуском vNext

### 13.1. Разделение code, design и production data

VNext выпускается bounded pull requests в следующем порядке: документация,
контракт/fixtures, Open Design exports, core UI, search, people/open work/graph,
затем production v3 payload. Production payload не смешивается с предыдущими
code commits и использует двухкоммитный protocol раздела 9.1.

Open Design является design-time инструментом. В release evidence входят
экспортированные flows, wireframes, UI specification, SVG/PNG и датированное
owner acceptance. Установка или доступность Open Design/MCP не является
runtime/build/Pages gate.

### 13.2. V3 data gate

Synthetic fixture разрешён для schemas, tests, scale и UI development, но не
закрывает production gate. Первый stable v3 release был запрещён без
allowlisted package с 3–5 реальными компонентами и достаточной сквозной
трассировкой. Этот data gate выполнен выпуском `3.0.0+20260808`; его immutable
release directory, current pointer и tag не переписываются.

Последующие UI beta releases используют этот stable data snapshot независимо
от UI acceptance. Новые public fields, включая component version contexts,
принимаются только новым allowlisted package и, если меняют data contract,
новым immutable data release по тому же fail-closed protocol.

### 13.3. External snapshot package

Внешние component mappings, Releases и Issues принимаются только как bounded
allowlisted snapshot. Package обязан содержать public source identity,
`captured_at`, source commit или API identity, hashes, provenance и licence
coverage. Public repository не определяет producer/cadence/transport и не
читает внешний model repository.

GitHub App, PAT, deploy key, private credentials, scheduled harvest и live API
fetch не являются частью vNext release process.

Новый package с component version contexts принимается по точному v4 inventory,
coverage и two-commit protocol из
[COMPONENT_VERSION_CONTEXTS_INTAKE.md](./COMPONENT_VERSION_CONTEXTS_INTAKE.md).
Наличие schema или synthetic test не заменяет production allowlist evidence.

### 13.4. Critical v3 gates

В дополнение к существующим gates stable release блокируют:

- неполный v3 schema inventory;
- synthetic provenance в production;
- invalid/default component view;
- component/mapping/state applicability errors;
- cross-line evidence hierarchy leakage;
- отрицательный вывод только из отсутствия записи;
- inferred person role, leader или contact;
- Issue snapshot без source identity, hash или `captured_at`;
- machine record со status `verified`;
- gap lifecycle без algorithm/input hashes или archive reason;
- недетерминированные search indexes, evidence overviews или graph chunks;
- performance budget regression;
- отсутствие mobile/no-JavaScript/accessibility equivalents.

Неполнота знаний и переводов допускается только как видимый `unknown`/fallback
warning. Critical error нельзя превратить в warning без нового явного решения
владельца и обновления authoritative contract.

### 13.5. UX acceptance

Владелец проверяет пять эталонных flows D-30 на утверждённом Open Design
prototype и затем на release candidate. Проверка фиксирует:

1. понимание карты и четырёх линий;
2. завершение пользовательской задачи;
3. переход от evidence overview к конкретному источнику;
4. desktop/mobile/no-JavaScript состояния;
5. корректное представление unknown, conflict, candidate и stale snapshot.

Обязательного исследования с внешними пользователями нет. Release notes
поэтому не утверждают доказанную usability для широкой аудитории и называют её
продуктовой гипотезой владельца.

### 13.6. Production sequence

1. Независимо проверить allowlisted v3 package.
2. Выбрать pilot components по максимальной сквозной доказанности.
3. Прогнать v1/v2 regression и все v3/scale/accessibility gates на Windows и
   Linux.
4. Подтвердить byte-identical double-build.
5. Создать payload commit A с `public_commit: null`.
6. Создать metadata-only commit B с SHA commit A, checksums и current pointer.
7. Получить required checks и явное разрешение на merge/release.
8. Создать stable tag и GitHub Release на commit B.
9. Проверить GitHub Pages на exact commit B.
10. Сохранить датированный reproducibility report со ссылками на CI, tag,
    manifest, hashes, design acceptance и остающиеся ограничения.

Для v4 package preview pointer и metadata-only commit B создаются только
проверяемыми командами:

```powershell
npm run release:data:preview -- <prerelease-id>
$payloadCommit = git rev-parse HEAD
npm run release:data:finalize -- <stable-id> $payloadCommit
```

Generic finalizer повторно проверяет v4 inventory и package validator, требует
чистый tracked payload commit A и отклоняет prerelease, неверный SHA, грязный
candidate, повторную finalization и любой diff кроме `release.json`,
`checksums.sha256`, `current.json`. Исполняемая synthetic A/B репетиция входит в
общий `npm run check`; она не заменяет production allowlist evidence.

### 13.7. Независимые data и UI releases

Stable data package доказывает схемы, безопасность, provenance,
referential-integrity, детерминизм и двухкоммитную идентичность. Он не
доказывает, что UI прошёл D-48/D-49.

UI release использует tags `portal-ui-v<semver>` и `/portal-build.json`.
Допустимые состояния:

- `beta + not_accepted` — можно публиковать поверх stable data при явной
  маркировке и known limitations;
- `stable + accepted` — только при signed dated owner review пяти D-30 flows;
- `stable + not_accepted` и `beta + accepted` — invalid и блокируют build.

Непустой report path сам по себе недостаточен. Stable build валидирует
датированный JSON record, пять уникальных PASS flows, owner/GitHub evidence,
reviewed commit ancestry и metadata-only activation diff по
[UI_ACCEPTANCE_ACTIVATION.md](./UI_ACCEPTANCE_ACTIVATION.md).

Редактирование release notes может уточнять эту классификацию, но tag/payload
исторического data release не перемещается и не переписывается.

### 13.8. Remediation gate 2026-08-10

До accepted UI stable обязательны: видимый evidence summary, FR-019 answer
states, build-time version-aware resolver, language-of-parts fallback,
FR-002/003/004 catalogues, explicit empty states, compact mobile navigation,
cluster-first graph и blocking maintained-route budgets. Полный список и
порядок PR зафиксированы в
[PORTAL_V3_REMEDIATION_PLAN_20260810.md](./PORTAL_V3_REMEDIATION_PLAN_20260810.md).
