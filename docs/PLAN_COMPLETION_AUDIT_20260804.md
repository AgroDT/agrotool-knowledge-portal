# Аудит выполнения исходного плана — 2026-08-04

## 1. Вердикт

Публичная реализация AgroTool Knowledge Portal и stable release
`1.0.0+20260803` работоспособны, опубликованы и проходят public fail-closed
gates. Оставшиеся реализуемые в public repository требования этапа 7 к
интерактивному графу закрыты commit
`6e347fcbc57583fb0ccd4547ef0b8c43ff0560b0`.

Полный исходный план этапов 0–12 при этом **не объявляется полностью
завершённым**. Не подтверждены или требуют внешнего изменения состояния:

1. новый producer-generated release с недостающими типами graph entities и
   relations;
2. ручная screen-reader сессия с NVDA или JAWS;
3. runtime внешнего private producer и установленной GitHub App для outbound;
4. полный correction cycle от Issue через private review до следующего
   exporter release.

Эти пункты нельзя имитировать ручной правкой immutable public payload или
ослаблением release gates.

## 2. Проверенная идентичность

| Поле | Значение |
| --- | --- |
| Base public `main` | `1e968946d3b24cd9599c814fb68b260c10313412` |
| Graph UX implementation | `6e347fcbc57583fb0ccd4547ef0b8c43ff0560b0` |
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
| 11. CI/Pages | PASS для public; OUTBOUND UNVERIFIED | Public Ubuntu/Windows CI и Pages fail closed; public workflow не читает private repo; внешний GitHub App runtime не инспектирован |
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
хранит private credentials. Установка GitHub App, private deterministic
rebuild и фактический outbound PR должны подтверждаться во внешнем producer
контуре. По той же причине correction cycle считается завершённым только после
реального private review и нового producer-generated public release.
