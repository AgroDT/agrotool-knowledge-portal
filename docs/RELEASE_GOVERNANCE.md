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
