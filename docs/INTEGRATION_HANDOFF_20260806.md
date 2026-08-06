# Integration handoff — 2026-08-06

## 1. Результат

Документационный контракт ручного GitHub-only transfer, v2 consumer contract,
Open Design UI foundation и интерактивный graph workbench последовательно
интегрированы в `main`. GitHub Pages опубликован из итогового commit и проверен
по HTTP и в реальном headless Chromium.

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

После каждого merge следующая PR-ветка получала новый `main` обычным merge
commit без force push. Для каждого синхронизированного head завершились
успешно два Ubuntu и два Windows job workflow `Public quality gates`.

## 3. Pages deployment

Итоговый workflow:
[Publish GitHub Pages #31087036372](https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/31087036372).

| Поле | Значение |
| --- | --- |
| Source branch | `main` |
| Source commit | `62f106fa6802c60e1baeb0f49ad63c841b0bad7b` |
| Build | `success`, 2026-08-06 08:59:32–09:02:12 UTC |
| Deploy | `success`, 2026-08-06 09:02:16–09:06:57 UTC |
| Public URL | <https://agrodt.github.io/agrotool-knowledge-portal/> |
| HTTPS | enforced |

Pages build выполнил `npm ci`, dependency audit, полный fail-closed
`npm run check`, release tag mapping, artifact upload и deployment.

## 4. Live HTTP evidence

После deployment HTTP `200` подтверждён для:

- `/`, `/ru/`, `/en/`, `/es/`, `/zh-Hans/`;
- `/ru/catalog/`, `/ru/corrections/`;
- `/ru/graphs/GP_PP_AB_VERIFIED_ALL/`;
- `/schemas/v2/graphs.schema.json`;
- `/schemas/v2/historical_stages.schema.json`;
- `/data/current.json`.

Graph HTML содержит интерактивный workbench, release state strip, доступную
HTML-таблицу и static image alternative. `data/current.json` по-прежнему
выбирает immutable release `1.0.0+20260803`.

## 5. Live browser evidence

Headless Chromium открыл опубликованную английскую default A+B projection и
подтвердил:

- desktop workbench имеет три колонки;
- lazy action загружает Cytoscape canvas;
- поиск stable ID `P000001` выбирает узел;
- URL получает `selected=P000001`;
- inspector показывает тот же stable ID;
- entity link ведёт в `/en/catalog/persons/P000001/`;
- mobile viewport 390 × 844 перестраивает workbench в одну колонку;
- горизонтальный overflow равен `0 px`;
- необработанные page errors отсутствуют.

Автоматическая browser-проверка не подменяет ручную NVDA/JAWS acceptance.

## 6. Изменённая функциональность

- owner decision фиксирует ручной GitHub-only transfer без GitHub Apps;
- v2 schemas и synthetic consumer fixture поддерживают first-class
  `group_version` и `historical_stage` entities;
- интерфейс получил release-aware Open Design shell;
- graph page получила filters/canvas/inspector workbench, timeline, search,
  URL state, доступную таблицу и static alternative;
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
