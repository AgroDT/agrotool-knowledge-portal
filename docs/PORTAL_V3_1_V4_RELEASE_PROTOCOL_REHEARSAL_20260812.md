# Репетиция fail-closed v4 data release protocol

Дата: 2026-08-12

Baseline: `main` после PR #31, merge commit
`032ffb91825c0289efd7fc15eb4089b48f09d327`

Статус: **protocol automated-pass на synthetic package; production gate не
закрыт**

## 1. Зачем потребовалась репетиция

Полная v4 intake/portal fixture уже доказывала, что consumer принимает
`component_version_contexts` и строит explainable resolutions. Но operational
переход `candidate -> preview -> payload commit A -> metadata commit B` был
реализован только hard-coded командами исторического v3 release и оставлял
ручной расчёт pointer/hash для следующего release.

Цель этой работы — сделать следующий v4 release воспроизводимым и fail-closed,
не создавать production facts, не менять immutable v3 и не обращаться к
private corpus, GitLab или внешнему model repository.

## 2. Реализованный контракт

`scripts/lib/data-release-protocol.mjs` предоставляет две операции:

1. `selectPreviewDataRelease` повторно валидирует полный v4 prerelease,
   проверяет context inventory и `public_commit: null`, затем детерминированно
   записывает preview pointer с SHA-256 фактического manifest.
2. `finalizeStableDataRelease` принимает stable release ID и точный SHA payload
   commit A. Операция требует clean HEAD, tracked candidate directory и
   committed `public_commit: null`; после этого она записывает SHA A,
   пересчитывает checksums и выбирает stable current release.

Перед успешным возвратом finalizer повторно выполняет package validation и
current-pointer validation, сравнивает immutable payload tree до/после и
проверяет Git diff. Разрешены ровно:

- `public/data/releases/<stable-id>/release.json`;
- `public/data/releases/<stable-id>/checksums.sha256`;
- `public/data/current.json`.

Ошибка после начала записи восстанавливает исходные metadata bytes.

## 3. Изолированный сценарий

`npm run release:v4:protocol:check` создаёт временный Git repository только в
`tests/.tmp`, строит полный synthetic prerelease и stable v4 candidate, затем:

1. выбирает prerelease preview и проверяет pointer;
2. фиксирует synthetic payload commit A с детерминированными Git dates;
3. сохраняет hash tree всех payload files кроме двух изменяемых metadata files;
4. выполняет негативные операции;
5. успешно создаёт metadata-only working-tree diff для commit B;
6. повторно валидирует release, stable pointer и `public_commit`;
7. подтверждает byte-identical payload и ровно три изменённых path;
8. удаляет временный repository после успеха.

Репетиционный результат:

```text
V4_DATA_RELEASE_PROTOCOL_OK release=4.0.0+20260812 contexts=20 metadata_paths=3
```

SHA synthetic commit меняется при изменении fixture/tooling и не является
production identifier.

## 4. Негативная матрица

| Сценарий | Ожидаемый результат |
|---|---|
| stable ID выбирается как preview | reject: preview требует prerelease |
| prerelease передан stable finalizer | reject до записи |
| переданный SHA не равен HEAD | reject до записи |
| schema-valid candidate directory грязный после commit A | reject до записи |
| current pointer грязный до commit B | reject до записи |
| finalizer запущен повторно | reject: release уже finalized |
| immutable payload меняется при finalization | rollback и reject |
| diff содержит path вне трёх metadata files | rollback и reject |

Полный release validator дополнительно закрывает schema, inventory,
referential-integrity, privacy, licences, cross-format parity, artifacts и
checksums.

## 5. Команды production intake

После независимой проверки внешнего allowlist package:

```powershell
npm run release:data:preview -- <v4-prerelease-id>
npm run check

# После создания и проверки payload commit A:
$payloadCommit = git rev-parse HEAD
npm run release:data:finalize -- <v4-stable-id> $payloadCommit
git diff -- public/data/current.json public/data/releases/<v4-stable-id>
```

Полученные три metadata changes образуют отдельный commit B. Tag, GitHub
Release и Pages создаются только после CI и явного разрешения согласно
[RELEASE_GOVERNANCE.md](./RELEASE_GOVERNANCE.md).

## 6. Что остаётся внешним блокером

Репетиция не поставляет и не утверждает production component version contexts.
Поэтому по-прежнему отсутствуют:

- внешний полный allowlisted v4 candidate с production provenance;
- реальные payload commit A и metadata commit B;
- beta Pages на production v4 data;
- датированная owner D-48/D-49 acceptance пяти flows;
- stable UI tag/Release/Pages verification.

До выполнения этих пунктов data v3 остаётся immutable stable, а UI —
`3.1.0-beta.1 / not_accepted`.
