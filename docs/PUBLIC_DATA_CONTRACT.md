# Контракт безопасного публичного экспорта

## 1. Назначение

Контракт определяет единственный допустимый способ передачи научных данных из
приватного корпуса в публичный портал. Неописанное поле запрещено по умолчанию.

## 2. Release layout

Каноническая структура версии в публичном Astro-репозитории:

```text
public/data/releases/<version>/
  release.json
  schemas/
  json/
    works.json
    persons.json
    sources.json
    organizations.json
    topics.json
    groups.json
    group_versions.json
    historical_stages.json       # начиная с public bundle v2
    memberships.json
    person_relations.json
    evidence_summaries.json
    routes.json
    metrics.json
    graphs/
  csv/
  graphml/
  static/
  checksums.sha256
  CHANGELOG.md
```

`public/data/current.json` указывает на стабильную версию, но не заменяет
immutable release directory. После публикации каталог версии не изменяется.
Указатель проверяется схемой `schemas/v1/current.schema.json` и содержит только
`release_id`, относительный `release_path`, `channel` и SHA-256 файла
`release.json`. В `main` и на release tag допустим только `channel: stable` с
не-prerelease ID и заполненным `public_commit`. На непубликуемой release-ветке
`channel: preview` может временно указывать на проверенный prerelease.

## 3. Release manifest

Обязательные поля `release.json`:

```json
{
  "release_id": "1.0.0+20260803",
  "snapshot_date": "2026-08-03",
  "source_private_commit": "<40 hex>",
  "public_commit": "<40 hex or null before commit>",
  "schema_versions": {},
  "algorithm_versions": {},
  "locales": ["ru", "en", "es", "zh-Hans"],
  "counts": {},
  "filters": {},
  "translation_completeness": {},
  "license_summary": {},
  "artifacts": [],
  "warnings": []
}
```

Artifact содержит path, media type, bytes, SHA-256 и schema ID.

`public_commit` имеет точное значение: SHA commit, впервые добавившего payload
версии в публичный репозиторий. Чтобы избежать самоссылки, первый bounded commit
добавляет payload с `public_commit: null`, а следующий metadata-only commit
записывает SHA первого commit, пересчитывает `checksums.sha256` и обновляет
`public/data/current.json`. Release tag указывает на metadata-only commit.
`checksums.sha256` не включает собственный hash.

## 4. Общие поля

Каждая сущность имеет:

- стабильный ID;
- `record_version`;
- `public_status`;
- `source_ids` или evidence links;
- `provenance_class`;
- `license_class`;
- `last_verified_at`;
- при необходимости `valid_from`/`valid_to`.

### 4.1. Source

`source_ids` всегда разрешаются через `json/sources.json`. Разрешённые поля:

- `source_id`;
- безопасные `title` и публичный `url`;
- `source_type` и `source_class`;
- `accessed_at`;
- общие поля версии, статуса, происхождения, лицензии и даты проверки.

Запрещены raw response/body, локальные и закрытые URL, credentials, внутренние
заметки и сведения, не требуемые для проверки публичного утверждения.

## 5. Person

Разрешённые поля:

- `person_id`;
- `display_name`;
- безопасные aliases;
- `identity_status` (`verified` или opt-in `provisional`);
- доказанные roles;
- публичные ORCID/OpenAlex ID, если уже присутствуют в корпусе;
- связанные work/group/topic/organization ID;
- публичные metrics с graph context;
- source/evidence references;
- warning для provisional.

Запрещены:

- unresolved person;
- email;
- внутренние notes;
- локальные пути;
- непроверенные варианты биографии;
- внешнее обогащение, отсутствующее в корпусе.

## 6. Work

Разрешённые поля:

- `work_id`;
- `title_original`;
- отдельный существующий `title_translated_ru`;
- год, тип, языки;
- публичные person IDs;
- venue, volume, issue, pages;
- DOI/ISBN;
- допустимые URLs;
- A–D layer;
- relation types/confidence;
- topics/modules, crops, locations;
- verification, relevance, body, DOI/access statuses;
- публичные source IDs.

Raw artifact paths и закрытые URL исключаются.

## 7. Organization

Поля:

- `organization_id`;
- names/translations/aliases;
- organization type;
- country/location при наличии в корпусе;
- predecessor/successor ID;
- source IDs;
- status и период.

Организация не выводится из домена email.

## 8. Topic

Поля:

- `topic_id`;
- `parent_topic_id`;
- labels по локалям и translation status;
- aliases;
- definition;
- relation to AgroTool component;
- evidence/source IDs;
- taxonomy version.

## 9. Group и GroupVersion

`Group`:

- `group_id`;
- `group_type`;
- current status;
- predecessor/successor group IDs;
- version IDs.

`GroupVersion`:

- `group_version_id`;
- `group_id`;
- period;
- thematic labels по локалям;
- `working_hypothesis`;
- name-validation result;
- dominant topics/components;
- membership IDs;
- evidence summaries;
- algorithm run IDs;
- limitations;
- change explanation.

Фамилии в generated thematic label запрещены.

## 10. HistoricalStage (public bundle v2)

`HistoricalStage` не является `GroupVersion` и не создаётся автоматически из
дат или кластеризации. Поля:

- `historical_stage_id`;
- period;
- локализованные labels, descriptions и limitations;
- `working_hypothesis` и validation status;
- group, group-version, person, work и topic IDs;
- predecessor/successor stage IDs;
- evidence summary и source IDs;
- derivation method/version.

Этап без evidence summary, source ID или конечного периода не допускается.
Связанные сущности должны существовать в том же публичном release. Контракт v1
остаётся неизменным; новая таблица и graph projections с узлами этапов имеют
schema version `2.0.0`. ADR-0003 принят. Новые канонические stage records
требуют внешнего allowlist release, provenance и прохождения всех public gates.
Однако переход существующего public payload на v2-представление может быть
полностью построен в этом репозитории из предыдущего immutable public release:
при отсутствии evidence-backed stage таблица остаётся пустой, а этапы не
синтезируются из дат, group versions или кластеризации.

## 10.1. Public-only derived release

Repository-local builder имеет право читать только выбранный immutable public
release. Он может:

- переносить неизменённые allowlisted таблицы;
- строить новые graph projections и cross-format/static representations;
- повышать версию public schema и representation algorithm;
- явно сохранять неподдержанные типы и сущности отсутствующими.

Он не может создавать новые person relations, evidence summaries, identities,
historical stages или биографические утверждения. В manifest фиксируются
исходный public release, его hash, исходный private commit только как сохранённая
provenance и версия derivation algorithm. Для этого пути не используются
outbound, GitHub App, PAT, deploy key, private credential или ручной package
transfer. Двойная byte-stable сборка, checksums и двухкоммитный release protocol
остаются обязательными.

## 11. Membership

Поля:

- `membership_id`;
- `person_id`;
- `group_version_id`;
- `membership_status`;
- period;
- доказанные role labels;
- supporting layer IDs;
- evidence summary IDs;
- algorithmic score и version, если применимо;
- limitations.

Поля `primary_group` и `is_primary` запрещены.

## 12. PersonRelation

Поля:

- `relation_id`;
- `source_person_id`;
- `target_person_id`;
- `relation_type`;
- `directed`;
- period;
- work IDs;
- project/component/organization IDs;
- evidence summary IDs;
- confidence/status;
- derivation method/version.

Для coauthorship дополнительно:

- `joint_work_count`;
- `fractional_weight`;
- work IDs;
- A–D distribution.

## 13. EvidenceSummary

Поля:

- `evidence_summary_id`;
- claim type;
- subject/object IDs;
- paraphrased summary;
- source ID и public URL;
- locator;
- confidence;
- checked date;
- short quote только при допустимости;
- quote/license class;
- redaction note.

Полный внутренний evidence-текст не переносится автоматически.

## 14. Translation object

Локализуемые значения хранятся структурно:

```json
{
  "ru": {"text": "...", "status": "source"},
  "en": {"text": "...", "status": "machine_draft"},
  "es": {"text": "...", "status": "machine_draft"},
  "zh-Hans": {"text": "...", "status": "machine_draft"}
}
```

Дата, модель/процесс перевода и reviewer хранятся в provenance, но внутреннее
имя редактора не обязано публиковаться.

## 14. CSV

Каждая сущность получает отдельную CSV. Массивы кодируются либо отдельной
join-таблицей, либо документированным JSON string; неоднозначный delimiter
запрещён. UTF-8 и заголовок обязательны.

## 15. GraphML

GraphML выпускается отдельно для каждого режима и проекции. Атрибуты узлов и
рёбер имеют явные `<key>` definitions. ID совпадают с JSON. Длинные evidence
summary могут заменяться evidence ID и URL.

Начиная со schema version `2.0.0`, каждое ребро сохраняет `source`, `target`,
`relation_type`, `directed`, period, work IDs, evidence summary IDs, source IDs,
confidence/status и derivation method/version. Эти значения должны совпадать в
каноническом `person_relations.json` (если ребро является PersonRelation), JSON
проекции, GraphML, статическом SVG и доступной HTML-таблице. Направленные типы
отношений отображаются стрелкой и явной текстовой меткой; ненаправленные типы не
могут быть автоматически преобразованы в направленные. PNG содержит
детерминированные metadata с ID и типами рёбер, а доступной альтернативой служат
SVG и HTML-таблица. Правило применяется только к v2 и не изменяет исторический
контракт schema v1.

В v2 направленными являются `authored`, `supervised_by`,
`academic_descendant_of`, `worked_on_component`, `affiliated_with`,
`continued_work_of`, `member_of_group_version`, `version_of_group` и
`active_during_stage`. Ненаправленными являются `coauthored_with`,
`same_project_as` и `related_by_topic`. Экспорт с противоположным значением
`directed` блокируется.

## 16. Allowlist и denylist

Экспортёр строит объект только из allowlist. Дополнительный denylist блокирует:

- `raw_artifacts`;
- локальные абсолютные пути и `file://`;
- поля с `token`, `secret`, `password`, `cookie`, `authorization`;
- email;
- внутренние notes;
- raw HTML/PDF/text bodies;
- unresolved identities;
- закрытые/временные URLs;
- неразрешённые длинные цитаты.

Проверка выполняется рекурсивно по ключам и значениям.

## 17. Лицензия и происхождение

`license_class` не наследуется автоматически от проекта. Минимальные классы:

- `project_cc_by_4_0`;
- `third_party_metadata_source_terms`;
- `public_domain`;
- `link_only`;
- `not_redistributable` — такой payload не экспортируется.

## 18. Детерминированность

- JSON сериализуется с фиксированным UTF-8, порядком ключей/сущностей и без
  runtime timestamps вне manifest;
- CSV сортируется по stable ID;
- GraphML сортирует nodes/edges;
- hashes вычисляются после формирования;
- повторный экспорт одинакового commit/config сравнивается byte-for-byte.

## 19. Release gates

Обязательные проверки:

- schema validation;
- unique ID;
- referential integrity;
- allowlist/denylist;
- unresolved exclusion;
- no local paths/secrets/email;
- public URL classification;
- license class coverage;
- evidence coverage для strong claims: directed relation требует summary с
  совпадающими subject/object, locator и source ID из самой relation;
- high-stakes person role требует явную evidence-backed public relation и не
  может следовать из author order;
- `membership_ids` версии группы точно совпадают с membership records, а период
  каждого membership вложен в период версии;
- `name_validation: failed` и person-name tokens в generated group labels
  блокируют выпуск;
- graph/JSON/CSV cross-format counts;
- deterministic rebuild;
- checksum manifest;
- translation status completeness report.

`npm run validate:current` применяет эти проверки ко всему immutable release,
выбранному `current.json`, а не только к указателю. Любая критическая ошибка
останавливает передачу в GitHub и публикацию Pages.
