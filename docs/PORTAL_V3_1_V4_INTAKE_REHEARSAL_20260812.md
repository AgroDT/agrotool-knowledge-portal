# Portal UI 3.1: full v4 intake rehearsal

Дата: 2026-08-12
Baseline `main`: `4effa2d81c31c9119fa86c0bd27acd3c6e9eab3e`
Ветка проверки: `test/v4-intake-rehearsal`
Data fixture: `0.0.0-synthetic-v4+20260812`
Вердикт: **локальный consumer path готов к проверке полного v4 release; это не
production data acceptance и не основание для stable UI.**

## 1. Зачем потребовалась репетиция

До этой работы v4 semantics проверялись in-memory bundle tests. Они доказывали
правила default context и resolver, но не проходили через полный immutable
release directory, manifest inventory, artifact hashes, CSV parity, static
equivalents, Astro presentation и browser/no-JS path.

Следовательно, статус `receiver-ready` был справедлив для отдельных контрактов,
но недостаточен для утверждения, что первый полный внешний v4 package пройдёт
всю consumer цепочку без скрытых v3 assumptions.

## 2. Границы и научная безопасность

Fixture полностью синтетический:

- не содержит сведений о фактической версии, состоянии или качестве AgroTool;
- не читает private checkout, GitLab, private corpus или внешний repository;
- не создаёт production `current.json`, tag, Release или Pages deployment;
- не меняет immutable `3.0.0+20260808`;
- явно маркирован в manifest, changelog и UI как test-only data.

Он проверяет только способность public consumer принять структурно корректный
пакет по [PUBLIC_DATA_CONTRACT.md](./PUBLIC_DATA_CONTRACT.md),
[RELEASE_GOVERNANCE.md](./RELEASE_GOVERNANCE.md) и
[COMPONENT_VERSION_CONTEXTS_INTAKE.md](./COMPONENT_VERSION_CONTEXTS_INTAKE.md).

## 3. Полный fixture release

Генератор создаёт 78 файлов, из которых 76 объявлены как artifacts; общий
размер текущего fixture — 346 757 bytes. Manifest содержит:

- `public_data: 4.0.0`;
- `component_version_contexts: 4.0.0`;
- 20 active/default contexts: 5 active components × 4 independent lines;
- JSON/CSV parity и byte-identical authoritative v4 schemas;
- полный унаследованный v3 inventory, graph JSON/GraphML, SVG/PNG alternatives;
- пересчитанные counts, licence summary, artifact bytes/SHA-256 и
  `checksums.sha256`.

`npm run fixture:v4:check` строит package независимо в двух временных каталогах,
сравнивает полные деревья A/B и committed fixture, затем запускает тот же
`validateRelease`, который используется для внешнего кандидата.

## 4. Найденные скрытые предположения

Репетиция обнаружила три дефекта, которые unit-only bundle test не мог увидеть.

1. `validateV3Rules` безусловно требовал `public_data: 3.0.0`, хотя общий schema
   selector и v4 validator уже требовали `4.0.0` для v4 manifest. Полный v4
   release поэтому ошибочно отклонялся. Дублирующая v3-only проверка удалена;
   точная версия по-прежнему fail-closed проверяется выбранным contract.
2. Унаследованные synthetic SVG/PNG сохраняли embedded v3 release ID после
   смены manifest identity. Генератор теперь заново создаёт static alternatives
   с v4 release ID до расчёта hashes.
3. Presentation показывал target version и scheme, но скрывал stable
   `component_version_context_id`. Component profile теперь выводит все три
   поля, поэтому resolution можно сопоставить с allowlisted input и JSON
   artifact без догадки.

Дополнительно v3-only limitation в `portal-build.json` теперь применяется только
к data release 3.x и не переносится на v4. Owner acceptance и broad-usability
limitations сохраняются.

## 5. Portal и resolution coverage

Fixture portal строится отдельным изолированным режимом и создаёт 297 static
pages. Проверка подтверждает:

- 20/20 component-line resolutions связаны со stable context IDs;
- 0 результатов имеют `version_context_unavailable`;
- CMPWATER специально покрывает два `last_known`, один
  `unknown / no_applicable_evidence` и один reciprocal `conflict`;
- остальные 16 component-line scopes честно остаются
  `unknown / no_applicable_evidence`, а не превращаются в отрицательные claims;
- 9 329 local references разрешаются;
- HTML/JS budgets проходят;
- четыре browser contracts проходят, включая WCAG A/AA scan и no-JS.

Synthetic states выбраны ради branch coverage и не описывают реальную модель.

## 6. Команды воспроизведения

```powershell
npm run fixture:v4:check
npm run validate:fixture:v4
npm run fixture:v4:portal:check
```

Все три шага включены в общий `npm run check`, чтобы будущая правка validator,
schemas, resolver или presentation не вернула скрытый разрыв.

Финальный локальный `npm run check` завершился с exit code `0` за 648,2
секунды. Astro проверил 171 файл без diagnostics; Vitest — 18 файлов и 153/153
tests. Полностью прошли current/preview/stable release validators, secret/policy
scan, determinism, 10× scale fixture, production build, route/link budgets,
axe/keyboard/no-JS и все v2/v3/v4 browser contracts.

## 7. Что эта работа не закрывает

| Gate | Статус после репетиции | Почему |
|---|---|---|
| C1. Production allowlist v4 package | `external-blocked / receiver-rehearsed` | synthetic fixture не заменяет разрешённые source/evidence/provenance bindings |
| C2. Immutable production data v4 | `external-blocked` | payload A и metadata B не создавались |
| C3. Exact-head Linux/Windows | `pending PR evidence` | требуется CI на финальном commit этой ветки и повтор для production candidate |
| C4. Пять owner flows | `external-blocked / gate-ready` | review проводится только на live beta с production v4 data |
| C5. D-48/D-49 signed record | `external-blocked` | владелец ещё не принимал production-v4 beta |
| C6. Stable UI tag/Release/Pages | `blocked-by-design` | допустим только после C1–C5 |

## 8. Итог

Статус consumer уточняется с `receiver-ready` до `receiver-rehearsed`: полный
локальный v4 input path теперь executable и fail-closed. Следующая допустимая
production операция не изменилась — принять внешний bounded allowlist package
отдельным GitHub release PR, проверить его фактические байты и развернуть beta.
До этого текущий публичный интерфейс остаётся `beta / not_accepted`, а data v3
остаётся immutable stable research snapshot.
