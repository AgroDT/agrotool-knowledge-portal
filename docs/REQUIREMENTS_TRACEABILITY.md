# Матрица трассируемости требований

Статус этого документа: обязательная карта реализации и приёмки. Строка
считается выполненной только при наличии указанного воспроизводимого evidence;
факт наличия страницы или файла сам по себе не является доказательством.

Решения продуктового интервью D-01—D-65 и дополнение vNext трассируются в
`PORTAL_VNEXT_REQUIREMENTS_TRACEABILITY.md`. Обе матрицы обязательны: эта
сохраняет требования v1/v2, а vNext-матрица покрывает новые schema/UI/release
gates и не меняет историческое evidence первой стабильной версии.

## Функциональные требования

| ID | Этап | Проверяемый результат | Evidence при приёмке |
|---|---:|---|---|
| FR-001 | 5 | Главная объясняет продукт и ведёт во все разделы без графа | build, link test, keyboard review |
| FR-002 | 6 | Каталог и карточки работ с утверждёнными фильтрами | fixture/UI tests, manifest count parity |
| FR-003 | 6 | Карточки персон используют только корпусные сведения | schema/privacy tests, content review |
| FR-004 | 4, 6 | Версионные карточки групп показывают статус, периоды и evidence | graph validator, catalogue build, content review |
| FR-005 | 7 | Default graph содержит verified A+B и скрывает периферию | projection contract test |
| FR-006 | 7 | Четыре графовых режима разделены | browser integration tests |
| FR-007 | 4, 7 | Диапазон лет и именованные этапы обновляют все представления | v2 contract fixture, named-ID selection and URL/filter parity tests |
| FR-008 | 6, 7 | Все фильтры воспроизводимы из URL | URL round-trip tests |
| FR-009 | 3, 6 | Strong claims раскрывают безопасное public evidence | evidence coverage validator |
| FR-010 | 8 | Пять версионированных тематических маршрутов | route schema/link tests, review |
| FR-011 | 7, 8 | Graph имеет table, summary, SVG и PNG | cross-view parity and artifact tests |
| FR-012 | 6 | Поиск охватывает все public entity types и aliases | locale search tests |
| FR-013 | 9 | JSON, CSV, GraphML, schemas, manifest и hashes опубликованы | cross-format and checksum tests |
| FR-014 | 10 | Карточки ведут в корректный Issue template | link tests, workflow rehearsal |

## Научные и аналитические требования

| ID | Этап | Проверяемый результат | Evidence при приёмке |
|---|---:|---|---|
| SR-001 | 4 | Дробный вес соавторства и raw counts согласованы | `tests/graph-math.test.mjs`, release-validator negative tests |
| SR-002 | 4 | Есть large-team sensitivity projection | large-team boundary test and baseline comparison report |
| SR-003 | 4 | Слои отношений рассчитываются раздельно | layer schemas and tests |
| SR-004 | 3, 4 | Версионированное topic tree допускает несколько путей | taxonomy validator |
| SR-005 | 4 | Louvain/Leiden, multi-seed и consensus воспроизводимы | run manifest and deterministic rerun |
| SR-006 | 4 | Evidence-supported group проходит все базовые gates | group acceptance validator and negative evidence tests |
| SR-007 | 4 | Название тематическое, без фамилий и с provenance | person-name-token validator and negative tests |
| SR-008 | 4 | Периоды основаны на совместном изменении состава и темы | change-point diagnostics |
| SR-009 | 3, 4, 6 | Membership отдельный и множественный | ID-set, period-containment and JSON/CSV/GraphML parity tests |
| SR-010 | 3, 4 | Направленные роли имеют прямой источник | person-pair/source/locator binding and role negative tests |
| SR-011 | 4, 6, 7 | Метрики имеют projection context и не образуют рейтинг | schema/UI assertions, content review |
| SR-012 | 3, 6 | Algorithmic, editorial и sourced claims не смешиваются | schema and presentation tests |

## Данные и локализация

| ID | Этап | Проверяемый результат | Evidence при приёмке |
|---|---:|---|---|
| DR-001 | 3, 11 | Передача только private → public после gates | pipeline permissions audit |
| DR-002 | 2, 3 | Все public entities, включая Source и HistoricalStage v2, имеют schemas | mixed-version schema inventory test |
| DR-003 | 3, 9 | IDs не переиспользуются; replacements видимы | release diff validator |
| DR-004 | 2, 3 | Claims разрешаются к public source/evidence IDs | referential-integrity test |
| DR-005 | 2–4 | Повторная сборка byte-stable | deterministic rebuild test |
| DR-006 | 2, 3 | Запрещённые поля и значения блокируют release | recursive denylist tests |
| I18N-001 | 1 | Поддержаны ru, en, es, zh-Hans | locale route test |
| I18N-002 | 1, 6 | URL устойчивы, fallback видим | build and browser tests |
| I18N-003 | 3, 6 | Original title не подменяется переводом | schema/UI test |
| I18N-004 | 3, 6 | Machine draft не становится approved | transition validator |
| I18N-005 | 3, 6 | Термины централизованы | dictionary/reference test |

## Интерфейс, безопасность и выпуск

| ID | Этап | Проверяемый результат | Evidence при приёмке |
|---|---:|---|---|
| UI-001 | 5 | Overview и routes предшествуют сложному graph UX | navigation review |
| UI-002 | 5–8 | Статусы различимы не только цветом | automated contrast, semantics and visual-state tests |
| UI-003 | 5–8 | Фильтры, карточки и graph equivalent доступны клавиатурой | keyboard and accessibility-tree review |
| UI-004 | 5–12 | Критический контент соответствует WCAG 2.2 AA | axe, keyboard, accessibility-tree, no-JavaScript and reflow checks |
| UI-005 | 6, 7 | Основное состояние восстанавливается из URL | browser round-trip test |
| UI-006 | 8 | Static images имеют caption, filters, version и table link | artifact validator |
| SEC-001 | 2, 3, 11 | Secrets отсутствуют в repo/logs/artifacts | denylist and secret scan |
| SEC-002 | 3, 11 | Public CI не имеет private credential | workflow permissions audit |
| SEC-003 | 11 | Public-only derivation не использует outbound или producer credential | input release hash, double-build and workflow-permissions audit |
| SEC-004 | 1–12 | Нет trackers, analytics cookies и ad SDK | dependency/source scan |
| SEC-005 | 1, 3, 11 | Runtime, dependencies и actions закреплены | lockfiles and workflow SHA audit |

## Финальная приёмка

Шестнадцать критериев раздела 16 технического задания проверяются отдельным
датированным reproducibility report. Он ссылается на точные public/private
commits, release ID, CI runs, checksums и автоматические результаты. Ручные
licensing/privacy решения требуются только при появлении нового канонического
материала; отдельная NVDA/JAWS-сессия не является release gate. Критическая строка без evidence
блокирует stable tag и GitHub Release.
