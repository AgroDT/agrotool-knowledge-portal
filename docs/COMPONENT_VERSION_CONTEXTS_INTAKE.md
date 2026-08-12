# Component version contexts: контракт приёма внешнего allowlist-пакета

Дата: 2026-08-11
Статус: authoritative operational handoff для следующего immutable data release

## 1. Назначение и граница

Этот документ задаёт единственный принимаемый публичным репозиторием формат
production-данных `component_version_contexts`. Он не разрешает public workflow
читать private corpus, GitLab или внешний model repository. Producer передаёт
готовый bounded allowlist package либо release PR; consumer в GitHub независимо
проверяет схемы, provenance, ссылки, hashes и детерминизм.

GitHub App, PAT в workflow, scheduled harvest, live API fetch и ручное
редактирование уже опубликованного release не требуются. Immutable
`3.0.0+20260808` не меняется.

## 2. Что должен передать producer

Поставка является **полным кандидатом нового immutable public data release**, а
не одиночным JSON без manifest. В release directory обязательны:

- `json/component_version_contexts.json` — массив записей по
  [component_version_contexts.schema.json](../schemas/v4/component_version_contexts.schema.json);
- `csv/component_version_contexts.csv` — тот же набор stable IDs и строк;
- `schemas/component_version_contexts.schema.json` и
  `schemas/public-data.schema.json` — byte-identical копии authoritative v4
  schemas;
- все остальные таблицы, графы и accessible/static equivalents полного
  release; неизменившиеся scientific tables переносятся byte-for-byte;
- `release.json`, объявляющий каждый файл, размер, SHA-256 и schema ID;
- `checksums.sha256`, охватывающий manifest и все объявленные artifacts.

`release.json.schema_versions` обязан содержать:

```json
{
  "public_data": "4.0.0",
  "component_version_contexts": "4.0.0"
}
```

Версии остальных таблиц остаются равны их authoritative schemas, пока их
контракт не менялся. `counts.component_version_contexts`, `license_summary`,
artifact bytes/hashes и общий checksum manifest пересчитываются из фактических
байтов.

Если context ссылается на новое evidence или source, соответствующие
allowlisted записи должны находиться в том же полном release. Ссылка на
непереданный ID блокирует пакет.

## 3. Семантические правила

Для каждой пары **активный component × одна из четырёх линий**
`scientific_model | software | data | validation` требуется ровно один context
одновременно с:

- `public_status: active`;
- `is_default: true`;
- существующими `component_id`, `evidence_summary_ids` и `source_ids`;
- `evidence_hierarchy_version`, точно равной версии в единственной записи
  `portal_config`;
- непустыми localized `labels` и `limitations`;
- стандартными public metadata, provenance и licence fields.

Дополнительные активные non-default contexts и исторические deprecated/
withdrawn contexts допустимы. Неактивный context не может быть default.

`semver` разрешён только для точного SemVer token. `opaque` означает точное
неупорядоченное значение: consumer не выводит порядок и не применяет
самостоятельно invented range. Применимость context к state events вычисляет
version-aware resolver; выбор default остаётся allowlisted product/scientific
решением producer и не выводится public builder из даты публикации.

Context и полученный resolution не доказывают качество реализации, научную
валидность или пригодность для поля. Такое ограничение должно быть видно в
`limitations`.

Контрактный пример ниже синтетический и **не является AgroTool production
fact**:

```json
{
  "record_version": "4.0.0",
  "public_status": "active",
  "provenance_class": "project_authored",
  "license_class": "project_cc_by_4_0",
  "last_verified_at": "2026-08-11",
  "component_version_context_id": "CVCWATER_SOFTWARE_1_0_0",
  "component_id": "CMPWATER",
  "line": "software",
  "target_version": "1.0.0",
  "version_scheme": "semver",
  "labels": {
    "ru": { "text": "Синтетический context 1.0.0", "status": "source" }
  },
  "is_default": true,
  "evidence_hierarchy_version": "1.0.0",
  "evidence_summary_ids": ["ETEST005"],
  "source_ids": ["STEST001"],
  "limitations": {
    "ru": { "text": "Только contract fixture.", "status": "source" }
  }
}
```

## 4. GitHub intake sequence

1. Создать feature/release branch от актуального `origin/main`.
2. Добавить candidate как новый каталог
   `public/data/releases/<new-prerelease-id>/`; не изменять существующие
   immutable directories.
3. Выполнить независимую проверку package:

   ```powershell
   npm ci
   npm run validate:release -- public/data/releases/<new-prerelease-id>
   npm test -- tests/component-version-contexts.test.ts tests/release-v4-contexts.test.mjs
   npm run secret:scan
   npm run policy:check
   ```

4. Для portal preview выбрать уже провалидированный prerelease штатной
   fail-closed командой (ручное вычисление hash и редактирование pointer не
   требуется):

   ```powershell
   npm run release:data:preview -- <new-prerelease-id>
   ```

   Команда принимает только v4 prerelease с `public_commit: null`, повторно
   валидирует полный package и записывает `public/data/current.json` с
   `channel: preview`, точным manifest SHA-256 и release path. Preview pointer
   разрешён только на feature/release branch; он не является stable activation.
5. Выполнить полный `npm run check` в pinned Windows/Linux environments и
   убедиться, что `/component-state-resolutions.json` больше не возвращает
   `version_context_unavailable` для активных component-line scopes.
6. Сохранить byte-identical double-build evidence и review manifest diff:
   новые scientific fields, source/evidence bindings, licences, warnings,
   counts и hashes.
7. После одобрения создать новый stable release по двухкоммитному протоколу.
   Payload commit A содержит новый immutable directory с
   `public_commit: null`. На его чистом HEAD выполнить:

   ```powershell
   $payloadCommit = git rev-parse HEAD
   npm run release:data:finalize -- <new-stable-id> $payloadCommit
   git diff -- public/data/current.json public/data/releases/<new-stable-id>
   ```

   Finalizer требует, чтобы все candidate files уже отслеживались в commit A,
   HEAD точно совпадал с переданным SHA, а candidate directory и current pointer
   были чистыми. Он сохраняет payload bytes и создаёт только три изменения для
   metadata-only commit B: `release.json`, `checksums.sha256` и stable
   `current.json`. Любое иное изменение отклоняется с восстановлением исходных
   metadata bytes.
8. Только после Pages-проверки точного data/UI commit проводить датированную
   D-48/D-49 owner acceptance. Без неё UI остаётся `beta / not_accepted`.

## 5. Fail-closed причины отклонения

Пакет не принимается при любом из условий:

- `public_data` или context schema version не равна `4.0.0`;
- отсутствует JSON/CSV parity либо artifact/schema/checksum declaration;
- нет ровно одного active default для любой активной component-line пары;
- default помечен deprecated/withdrawn;
- dangling component/evidence/source ID;
- hierarchy version расходится с `portal_config`;
- неизвестное поле, local path, credential, email, private URL/notes или
  запрещённый payload;
- контекст или default выведен public builder без внешнего allowlist evidence;
- изменён существующий immutable release;
- build/resolver nondeterministic либо full checks не прошли.

## 6. Результат текущей готовности

Public repository содержит v4 bundle schema, generated types, release-inventory
selection, semantic validation и полный синтетический intake rehearsal. Перед
проверкой внешнего кандидата можно локально выполнить:

```powershell
npm run fixture:v4:check
npm run validate:fixture:v4
npm run fixture:v4:portal:check
npm run release:v4:protocol:check
```

Эти команды дважды детерминированно собирают полный fixture release, проверяют
JSON/CSV/schema/artifact/checksum inventory, строят портал и resolution artifact,
проверяют links, budgets, WCAG A/AA, no-JS и видимость stable context IDs.
Точный состав и ограничения репетиции зафиксированы в
[отчёте от 2026-08-12](./PORTAL_V3_1_V4_INTAKE_REHEARSAL_20260812.md).
Двухкоммитный preview/finalization path и его негативные проверки отдельно
зафиксированы в
[репетиции release protocol](./PORTAL_V3_1_V4_RELEASE_PROTOCOL_REHEARSAL_20260812.md).

Synthetic fixture не закрывает production gate и не является AgroTool fact:
production contexts должен передать внешний уполномоченный producer отдельным
GitHub release PR. Приём такого PR всё равно требует шагов раздела 4 на его
фактических байтах и provenance.
