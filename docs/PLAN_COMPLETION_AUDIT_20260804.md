# Аудит выполнения исходного плана — 2026-08-04

## 1. Вердикт

Публичная реализация AgroTool Knowledge Portal и stable release
`1.0.0+20260803` работоспособны, опубликованы и проходят public fail-closed
gates. Оставшиеся реализуемые в public repository требования этапа 7 к
интерактивному графу закрыты commit
`6e347fcbc57583fb0ccd4547ef0b8c43ff0560b0`, а принятый v2 consumer contract
и Open Design UI/UX интегрированы в `main` через PR #9, #13 и #14. Текущий
проверенный integration commit —
`62f106fa6802c60e1baeb0f49ad63c841b0bad7b`.

Полный исходный план этапов 0–12 при этом **не объявляется полностью
завершённым**. Не подтверждены или требуют внешнего изменения состояния:

1. новый producer-generated release с недостающими типами graph entities и
   relations;
2. ручная screen-reader сессия с NVDA или JAWS;
3. runtime внешнего private producer и фактический ручной GitHub-only transfer;
4. полный correction cycle от Issue через private review до следующего
   exporter release.

Эти пункты нельзя имитировать ручной правкой immutable public payload или
ослаблением release gates.

## 2. Проверенная идентичность

| Поле | Значение |
| --- | --- |
| Audited product baseline | `b2e69edd52b9aa23f3866c625782067c25837ed6` |
| Previous graph-navigation base | `1e968946d3b24cd9599c814fb68b260c10313412` |
| Graph UX implementation | `6e347fcbc57583fb0ccd4547ef0b8c43ff0560b0` |
| Integrated public `main` | `62f106fa6802c60e1baeb0f49ad63c841b0bad7b` |
| Final Pages workflow | [`31087036372`](https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/31087036372) |
| Stable release | `1.0.0+20260803` |
| Payload commit A | `1524196705a8cf408ae9930265236a07762d4fde` |
| Metadata commit B / tag target | `b43bded5f6cb7836c24a984375830b4004b689d8` |
| Stable tag | `v1.0.0-20260803` |

Diff base → implementation не меняет `public/data`, `current.json`, release
manifest, checksums или stable tag.

## 3. Требование-за-требованием: этапы 0–12

| Этап | Статус текущего evidence | Проверяемое доказательство и граница |
| ---: | --- | --- |
| 0. Документы | PASS для public scope | Обязательные документы согласованы, есть traceability, public/private boundary и двухкоммитный protocol |
| 1. Bootstrap | PASS | Node/npm/Astro закреплены, lockfile committed, четыре locale roots собираются |
| 2. Схемы и fixture | PASS | Draft 2020-12 schemas, synthetic release и negative fail-closed tests входят в `npm run check` |
| 3. Private exporter | PUBLIC OUTPUT PASS; RUNTIME UNVERIFIED | Public package проходит validators и имеет provenance; private build/rebuild не инспектировался из GitHub-only checkout |
| 4. Scientific graph pipeline | PARTIAL | 125 воспроизводимых projections, consensus diagnostics и baseline 164/783 опубликованы; часть relation/entity types отсутствует в graph projections |
| 5. UX shell | PASS | Overview, methodology, limitations, downloads, corrections и четыре локали работают без canvas |
| 6. Catalogues/search | PASS | Статические каталоги, карточки, locale indexes, fallback и opt-in provisional доступны |
| 7. Interactive graphs | PASS для опубликованных projections; DATA COVERAGE PARTIAL | Четыре режима, URL state, filters, preset positions, таблица, keyboard flow, segmented memberships и timeline работают; first-class historical stage nodes требуют нового release |
| 8. Routes/static graphs | PASS | Пять routes, SVG/PNG, captions, long descriptions и no-JS paths используют release entities |
| 9. Downloads | PASS | JSON/CSV/GraphML, schemas, dictionary, changelog, hashes и parity gates опубликованы |
| 10. Corrections | PARTIAL | Templates, entity links, labels и governance есть; реальный Issue → private review → next release cycle ещё не завершён |
| 11. CI/Pages | PASS для public; OUTBOUND UNVERIFIED | Public Ubuntu/Windows CI и Pages fail closed; public workflow не читает private repo; реальный ручной producer-to-GitHub transfer не проверен |
| 12. Stable release | PASS WITH EXPLICIT LIMITATIONS | Tag, Release, Pages, commits, assets и 16 formal acceptance criteria проверены; manual NVDA/JAWS остаётся непроведённой |

## 4. Закрытый разрыв этапа 7

### 4.1 Множественное членство

- Каждый multi-membership node получает детерминированный SVG ring, созданный
  из стабильных `group_version_id`.
- Core membership рисуется сплошным сегментом, peripheral membership —
  штриховым.
- Цвет вычисляется детерминированно; цвет не является единственным носителем
  смысла.
- Точные group version IDs всегда остаются в доступной HTML-таблице.
- В default verified A+B projection при явном включении peripheral memberships
  контуры получают 76 узлов.
- Выбранный node использует отдельный внешний outline и не скрывает membership
  ring.

### 4.2 Временная навигация

- Добавлены два keyboard-operable range control для начального и конечного
  года.
- Sliders синхронизируются с каноническими числовыми полями `from`/`to`.
- Изменение range переводит период в `custom`; применение восстанавливается из
  shareable URL.
- Опубликованные периодные projections по-прежнему выбираются без пересчёта
  clustering или layout в браузере.

### 4.3 Читаемость крупной сети

- В projections до 60 nodes labels видимы постоянно.
- В более крупных graphs labels показываются по hover или selection, поэтому
  масштабирование не превращает canvas в слой перекрывающихся подписей.
- Search, selected-node details и доступная таблица сохраняют полный текстовый
  путь к каждому node.

## 5. Проверки точного implementation commit

`npm run check` завершился с exit code `0` за 154,2 секунды:

- Prettier, ESLint и Astro typecheck: PASS, 0 diagnostics;
- generated types, synthetic release, current pointer, secret scan и public
  policy: PASS;
- unit tests: 6 файлов, 37/37;
- static build: 14 289 HTML files;
- link/locale gate: 394 665 local references;
- Playwright accessibility/e2e: 33/33;
- axe WCAG A/AA, keyboard, 200/400% reflow, accessibility tree и no-JS:
  PASS.

Отдельные новые tests доказывают:

1. byte-deterministic membership SVG независимо от входного порядка;
2. deduplication memberships и приоритет core status;
3. наличие solid/dashed segments и текстового эквивалента;
4. фактическое применение on-demand label policy;
5. синхронизацию sliders, canonical fields и URL;
6. отсутствие новых automated WCAG A/AA violations после загрузки canvas.

Визуальный headless Chromium audit дополнительно подтвердил rendered segmented
rings и устранение массового перекрытия labels. Он не подменяет ручную
screen-reader проверку.

## 6. Остаточные условия полной цели

### 6.1 Новый scientific data release

Current projections не включают как graph edges опубликованные
`supervised_by` и `same_project_as`, а `group_version` и именованные
исторические этапы не представлены first-class nodes. Требования к следующему
allowlist-first release записаны в
[GitHub Issue #5](https://github.com/AgroDT/agrotool-knowledge-portal/issues/5).

### 6.2 Manual assistive-technology acceptance

В локальной Windows-среде NVDA и JAWS не обнаружены. Поэтому automated axe,
keyboard и accessibility-tree evidence не переименовывается в manual
screen-reader PASS. Сценарий приёмки записан в
[GitHub Issue #6](https://github.com/AgroDT/agrotool-knowledge-portal/issues/6).

### 6.3 Outbound и correction cycle

По GitHub-only boundary public repository не обращается к private corpus и не
хранит private credentials. Решением владельца GitHub Apps не используются:
готовый package переносит уполномоченный человек в bounded GitHub branch/PR.
Private deterministic rebuild и фактический ручной transfer должны
подтверждаться внешним producer-контуром. По той же причине correction cycle
считается завершённым только после реального private review и нового
producer-generated public release.

## 7. Операционная актуализация

Исходная проверка выполнена 2026-08-04 после merge PR #7. Операционные
дополнения ниже актуализированы по состоянию на 2026-08-06 после merge PR #15,
#9, #13 и #14. Они не меняют вердикт раздела 1 и не объявляют внешние условия
выполненными.

### 7.1 GitHub и опубликованный сайт

- Product/code/data baseline проверки — merge commit
  `b2e69edd52b9aa23f3866c625782067c25837ed6`; последующий docs-only PR #10
  опубликовал актуализацию аудита как
  `ac6b900c8abff67e2634242dc4547af7c73ef3da` без изменения product code или
  public data.
- Текущий интегрированный `main` —
  `62f106fa6802c60e1baeb0f49ad63c841b0bad7b`; stable pointer по-прежнему
  выбирает immutable release `1.0.0+20260803`.
- GitHub Release `AgroTool Knowledge Portal 1.0.0+20260803` опубликован по tag
  `v1.0.0-20260803` и не является draft или prerelease.
- Главная страница, русская локаль и correction page на GitHub Pages отвечают
  HTTP `200`.
- Проекция
  `https://agrodt.github.io/agrotool-knowledge-portal/ru/graphs/GP_PP_AB_VERIFIED_ALL/`
  отвечает HTTP `200`; её HTML содержит доступные навигационные controls и
  синхронизированную таблицу. Это smoke evidence доступности опубликованного
  route, а не замена browser interaction и manual screen-reader acceptance.

### 7.2 Accepted historical-stage contract

PR #9 реализует принятый ADR-0003 и v2-контракт для first-class
`group_version` и `historical_stage` nodes. После синхронизации с актуальным
`main` его head `5d0d17e2db71f623115c5d0ef6567a37750ecc9e` прошёл успешные Ubuntu и
Windows jobs и был объединён merge commit
`e15bf9d2032c2345a57aa73f48204b37275b9e97`.

ADR-0003 и v2 consumer contract теперь входят в `main`. При этом:

- stable release и `public/data/current.json` не изменены;
- v2 fixture доказывает consumer contract только на синтетических данных;
- evidence-backed historical stages по-прежнему требуют нового
  producer-generated release и всех public gates.

### 7.2.1 Current v2 consumer-contract verification

Изолированная synthetic-v2 portal-сборка не подменяет production
`public/data`. Отдельный Playwright contract suite прошёл `7/7` сценариев.
Финальный Pages build для integrated `main` повторно выполнил полный
`npm run check` в workflow `31087036372` и завершился с `success`. Проверены
WCAG axe для каталога этапов, карточки этапа, версии группы и графа, static
evidence и linked entities, выбор именованного этапа в таблице, lazy-загрузка
интерактивного графа, поиск узла по ID, URL selection state и переход к
карточке сущности.

Validator дополнительно fail-closed при несовпадении имени graph artifact с
`graph_projection_id`, чтобы producer release не мог сгенерировать рабочий
JSON, но нерабочий graph URL. Stable release и `public/data` остаются без
изменений; consumer contract находится в `main`, а production historical-stage
records всё ещё требуют нового producer-generated release.

### 7.3 Correction intake rehearsal

Issue templates, links, canonical labels и close reasons статически проверены.
Дополнительно выполнена публичная test-only репетиция
[Issue #11](https://github.com/AgroDT/agrotool-knowledge-portal/issues/11):

- использованы только явно вымышленные IDs `PTEST001`, `GVTEST001` и
  `HSTEST001`;
- начальные labels: `correction`, `research-graph`, `needs-triage`;
- после публичного triage status label изменён с `needs-triage` на `rejected`;
- Issue закрыта в состоянии `CLOSED / NOT_PLANNED` с каноническим обоснованием
  `not planned — out of scope`;
- в комментарии явно зафиксировано, что payload не меняется и private review не
  заявляется.

Репетиция подтверждает public intake, triage и close-reason handling. Она не
удовлетворяет полному критерию этапа 10: для него всё ещё нужен реальный путь
Issue -> private review -> exporter -> новый immutable public release без
ручной правки public data.

### 7.4 Manual screen-reader gate

Владелец проекта отложил этот gate до отдельной ручной сессии. Повторная
проверка окружения не обнаружила команды, процессы, стандартные install paths
или uninstall-registry entries NVDA/JAWS. Поэтому Issue #6
остаётся открытой, а automated axe, keyboard, accessibility-tree и no-JS tests
не переименовываются в manual NVDA/JAWS PASS.

### 7.5 Ручной GitHub-only outbound

Решением владельца от 2026-08-04 GitHub Apps не используются. Текущий режим —
ручной перенос готового deterministic allowlist package уполномоченным
человеком в bounded branch/PR этого GitHub-репозитория. Issue #8 должна
оставаться открытой до появления следующих проверяемых артефактов:

1. deterministic double-build одного allowlist package;
2. зафиксированные source commit, release version и совпадающие hashes;
3. ручной push отдельной release branch без изменения `main` и workflows;
4. успешные public CI gates и PR без private credentials или private paths;
5. позднейший immutable release, связанный с реальной correction Issue.

### 7.6 Repository guardrails

После выявления отсутствующей branch protection GitHub repository settings
приведены к fail-closed профилю:

- `main` защищён строгими required checks
  `Node 24.18 / ubuntu-latest` и `Node 24.18 / windows-latest`, привязанными к
  GitHub Actions App;
- protection применяется к administrators; force push и branch deletion
  запрещены, требуется разрешить review conversations;
- default `GITHUB_TOKEN` имеет `read`, approval pull requests из workflow
  запрещён;
- разрешены только GitHub-owned Actions, для `uses:` требуется полный commit
  SHA;
- environment `github-pages` принимает deployments только из branch `main`
  или tags `v*`.

Эти настройки защищают public consumer и Pages, но не доказывают внешний
deterministic rebuild, ручной producer-to-GitHub transfer или полный correction
cycle.

### 7.7 Интеграция Open Design и live Pages — 2026-08-06

PR #15, #9, #13 и #14 объединены последовательно после синхронизации каждой
следующей ветки с новым `main` и успешных Ubuntu/Windows checks. Итоговый merge
commit `62f106fa6802c60e1baeb0f49ad63c841b0bad7b` опубликован Pages workflow
[`31087036372`](https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/31087036372).

Live HTTP smoke подтвердил `200` для четырёх locale roots, каталога,
corrections, default graph route, v2 schema endpoints и `data/current.json`.
Headless-browser smoke подтвердил lazy Cytoscape canvas, выбор `P000001`,
синхронизацию URL и inspector, корректную entity link, трёхколоночный desktop
layout, одноколоночный mobile layout и отсутствие горизонтального overflow.
Детальные SHA, команды, результаты и границы claims сохранены в
[`INTEGRATION_HANDOFF_20260806.md`](INTEGRATION_HANDOFF_20260806.md).
