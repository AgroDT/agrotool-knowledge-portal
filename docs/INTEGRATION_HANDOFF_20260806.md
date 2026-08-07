# Integration handoff — 2026-08-06

> Статус: пункты о Issues #5, #6 и #8 заменены итоговым решением от 2026-08-07
> в `ISSUE_RESOLUTION_20260807.md`.

## 1. Результат

Документационный контракт ручного GitHub-only transfer, v2 consumer contract,
Open Design UI foundation, интерактивный graph workbench и fail-closed
relation/scientific-integrity gates последовательно интегрированы в `main`.
GitHub Pages опубликован из итогового commit и проверен по HTTP и в реальном
headless Chromium.

Этот handoff относится только к публичному GitHub-репозиторию. Он не заявляет
доступ к private producer, не подтверждает его runtime и не изменяет scientific
payload.

## 2. Идентичность интеграции

| Шаг | Pull request | Проверенный head перед merge | Merge commit |
| --- | --- | --- | --- |
| Manual GitHub-only contract | [#15](https://github.com/AgroDT/agrotool-knowledge-portal/pull/15) | `a84a2701e3c1f3d968d7ea4fcdcc76503c61dd24` | `8de117bfe05baa593557770e7098973e850b3572` |
| Historical-stage v2 contract | [#9](https://github.com/AgroDT/agrotool-knowledge-portal/pull/9) | `5d0d17e2db71f623115c5d0ef6567a37750ecc9e` | `e15bf9d2032c2345a57aa73f48204b37275b9e97` |
| Open Design UI foundation | [#13](https://github.com/AgroDT/agrotool-knowledge-portal/pull/13) | `54528f7a36d5bd5432191ca757c231d85d2f187a` | `0f7afd4b104c487cecf03ec47faab02b6c33d101` |
| Interactive graph workbench | [#14](https://github.com/AgroDT/agrotool-knowledge-portal/pull/14) | `efccfa58b30dba137a153a6fd051b3748955ce14` | `62f106fa6802c60e1baeb0f49ad63c841b0bad7b` |
| Initial integration handoff | [#16](https://github.com/AgroDT/agrotool-knowledge-portal/pull/16) | `9cb2bea11bb150cd409a631ca95d974aa2ba783c` | `64e089949845999df8b85bd9fd79d39a819c8753` |
| Directed-relation consumer and integrity gates | [#17](https://github.com/AgroDT/agrotool-knowledge-portal/pull/17) | `178ffe9614f77d2dc81359743ac97008f03f5928` | `0efa023df436a25291509e03757299a831504e02` |

После каждого merge следующая PR-ветка получала новый `main` обычным merge
commit без force push. Для каждого синхронизированного head завершились
успешно два Ubuntu и два Windows job workflow `Public quality gates`.

## 3. Pages deployment

Итоговый workflow:
[Publish GitHub Pages #31094714934](https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/31094714934).

| Поле | Значение |
| --- | --- |
| Source branch | `main` |
| Source commit | `0efa023df436a25291509e03757299a831504e02` |
| Build | `success`, 2026-08-06 10:56:44–10:59:23 UTC |
| Deploy | `success`, 2026-08-06 10:59:27–11:05:30 UTC |
| Public URL | <https://agrodt.github.io/agrotool-knowledge-portal/> |
| HTTPS | enforced |

Pages build выполнил `npm ci`, dependency audit, полный fail-closed
`npm run check`, release tag mapping, artifact upload и deployment.

## 4. Live HTTP evidence

После финального deployment HTTP `200` подтверждён для:

- `/`, `/ru/`, `/en/`, `/es/`, `/zh-Hans/`;
- `/ru/catalog/`, `/ru/corrections/`;
- `/ru/methodology/`;
- `/ru/graphs/GP_PP_AB_VERIFIED_ALL/`;
- `/schemas/v2/graphs.schema.json`;
- `/schemas/v2/historical_stages.schema.json`;
- `/data/current.json`.

Graph HTML содержит интерактивный workbench, release state strip, доступную
HTML-таблицу и static image alternative. `data/current.json` по-прежнему
выбирает immutable release `1.0.0+20260803`.

## 5. Live browser evidence

Headless Chromium открыл опубликованный сайт после workflow `31094714934` и
подтвердил:

- все четыре locale roots имеют правильный `html lang` и локализованный title;
- methodology показывает каноническую формулу `2/(n×(n−1))`;
- default verified A+B projection содержит 164 доступных node rows;
- static SVG alternative успешно загружается;
- lazy action загружает Cytoscape canvas;
- URL `selected=P000001` восстанавливает выбор в доступной таблице;
- после загрузки canvas inspector показывает тот же stable ID;
- URL сохраняет `selected=P000001`;
- HTTP responses `>= 400` и необработанные page errors отсутствуют.

Stable immutable payload использует graph schema v1, поэтому live projection не
содержит v2 relation-table rows. Доступная таблица связей, directed/project
relations и cross-format semantics проверены отдельным synthetic-v2 contract,
но не объявляются production data до нового producer-generated release.

Автоматическая browser-проверка не подменяет ручную NVDA/JAWS acceptance.

## 6. Изменённая функциональность

- owner decision фиксирует ручной GitHub-only transfer без GitHub Apps;
- v2 schemas и synthetic consumer fixture поддерживают first-class
  `group_version` и `historical_stage` entities;
- интерфейс получил release-aware Open Design shell;
- graph page получила filters/canvas/inspector workbench, timeline, search,
  URL state, доступную таблицу и static alternative;
- graph schema v2 сохраняет relation direction и provenance metadata в JSON,
  GraphML, SVG, PNG metadata и доступной relation table;
- формула дробного веса соавторства согласована с `2/(n×(n−1))` во всех
  локалях и покрыта граничными тестами;
- directed evidence привязывается к точной паре персон, source и locator;
  unsupported high-stakes roles, membership/name/period drift блокируют release;
- `validate:current` проверяет полный immutable stable release, а не только
  `current.json` pointer;
- desktop и mobile navigation проверены regression tests и live smoke.

## 7. Неизменённые научные границы

Интеграция не меняла `public/data`, stable tag или GitHub Release. Она не
доказывает и не должна имитировать:

1. новый producer-generated release с evidence-backed relation и entity
   coverage — [Issue #5](https://github.com/AgroDT/agrotool-knowledge-portal/issues/5);
2. ручную NVDA/JAWS graph acceptance —
   [Issue #6](https://github.com/AgroDT/agrotool-knowledge-portal/issues/6);
3. deterministic external producer rebuild, реальный manual transfer и полный
   correction cycle —
   [Issue #8](https://github.com/AgroDT/agrotool-knowledge-portal/issues/8).

Эти условия остаются обязательными для полной цели этапов 0–12. Scientific
JSON нельзя править вручную вместо нового allowlist-first release.

## 8. Handoff следующему этапу

Активный публичный consumer готов принять новый bounded release PR и проверить
его schemas, privacy, licensing, provenance, referential integrity,
determinism, checksums, cross-format parity, build и accessibility. Следующее
изменение production data должно прийти только как producer-generated immutable
release и пройти branch protection; public workflow не должен обращаться к
private repository.
