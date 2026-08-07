# Закрытие Issues #5, #6 и #8

Дата решения: 2026-08-07.

## Итог

- Issue #5 закрывается production release `2.0.0+20260807`.
- Issue #6 закрывается как `not planned` решением владельца: отдельная
  NVDA/JAWS-сессия больше не является release gate.
- Issue #8 закрывается как superseded: manual outbound, GitHub Apps и отдельный
  correction-cycle gate удалены из текущего public release process.

## Issue #5: полнота научного графа

Новый immutable release строится скриптом
`scripts/build-public-derived-release.mjs` только из опубликованного release
`1.0.0+20260803`. Builder не читает private corpus и не создаёт новых
scientific records.

Production projection `GP_RELATIONS_GROUPS_ABCD_ALL` содержит:

- 18/18 `supervised_by` edges, направленность и полная metadata которых дословно
  совпадают с approved `person_relations`;
- 18/18 `same_project_as` edges с сохранённой ненаправленной семантикой;
- 20 group nodes и 20 group-version nodes;
- 262 `member_of_group_version` и 20 `version_of_group` edges;
- offline deterministic positions;
- JSON, GraphML, SVG и PNG из одного projection object; HTML-таблица создаётся
  Astro из того же JSON и остаётся доступной без интерактивного canvas.

Все прежние 125 projections переведены на graph schema `2.0.0`: у рёбер есть
direction, period, evidence/source IDs, confidence, status и derivation
metadata. `authored`, `worked_on_component` и `affiliated_with` получают
направленную семантику, а `coauthored_with` остаётся ненаправленной.

`academic_descendant_of`, `continued_work_of` и `related_by_topic` не
синтезированы: исходный public release не содержит approved records этих типов.
Таблица `historical_stages` содержит 0 записей, потому что ни одна group version
не имеет обязательного evidence summary. Это применение fail-closed правила
ADR-0003, а не потеря данных.

## Воспроизводимость

- source public release: `1.0.0+20260803`;
- source manifest hash записывается в детерминированный graph input hash;
- две независимые сборки дают одинаковые 551 файл и SHA-256;
- committed payload автоматически сравнивается с двойной пересборкой командой
  `npm run release:derive:check`;
- release validator проверяет schemas, privacy, provenance, licences,
  referential integrity, cross-format/static parity и checksums;
- payload commit A и metadata-only commit B сохраняют immutable protocol.

## Issue #6: accessibility gate

Обязательными остаются axe, keyboard flow, accessibility tree, coherent labels,
no-JavaScript equivalent и 200/400% reflow. NVDA/JAWS может использоваться как
дополнительное UX research, но его отсутствие не блокирует release и не
переименовывается в ручной PASS.

## Issue #8: release operations

Public-only release path не содержит transport:

```text
immutable public release
  -> repository-local deterministic builder
  -> double-build + fail-closed validators
  -> payload commit A
  -> metadata commit B
  -> GitHub checks / Pages / Release
```

GitHub App, PAT, deploy key и producer credential не нужны. GitHub Issues не
изменяют scientific JSON автоматически; внешний correction cycle может дать
будущий allowlist release, но не является обязательным этапом или evidence gate
этого портала.
