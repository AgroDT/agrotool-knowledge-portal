# Приёмка интерактивной навигации графа — 2026-08-04

## 1. Вердикт

Интерактивность и пользовательская навигация по четырём опубликованным режимам
графа имеют статус **PASS** на commit
`cc76b2427e3f80dcf44d8fd0ca57fae170a02f3b`.

Полнота научной графовой модели имеет отдельный статус
**INCOMPLETE — REQUIRES A NEW PRODUCER-GENERATED DATA RELEASE**. Улучшение
интерфейса не превращает отсутствующие в проекциях связи или сущности в
подтверждённые научные данные.

Работа выполнена только в публичном GitHub checkout. Immutable data release
`1.0.0+20260803`, `public/data/current.json` и stable tag
`v1.0.0-20260803` не изменялись.

## 2. Идентичность изменения

| Поле | Значение |
| --- | --- |
| Base public commit | `47af71479b8ffde87c104411d1c78553e37bd4ad` |
| Interactive navigation commit | `cc76b2427e3f80dcf44d8fd0ca57fae170a02f3b` |
| Feature branch | `feat/interactive-graph-navigation` |
| Data release | `1.0.0+20260803` |
| Payload commit A | `1524196705a8cf408ae9930265236a07762d4fde` |
| Metadata commit B / stable tag target | `b43bded5f6cb7836c24a984375830b4004b689d8` |

Diff base → implementation содержит только portal UI, локализацию и тесты:

- `src/components/GraphProjectionView.astro`;
- `src/i18n/page-copy.ts`;
- `src/scripts/graph-island.ts`;
- `src/styles/global.css`;
- `tests/accessibility/portal.spec.ts`;
- `tests/i18n.test.ts`.

`git diff origin/main..cc76b24 -- public/data` пуст: опубликованный научный
payload не редактировался вручную.

## 3. Реализованное взаимодействие

- Cytoscape.js по-прежнему загружается лениво; каталоги, статический SVG/PNG и
  HTML-таблица остаются доступными без интерактивного canvas.
- Поиск принимает стабильный ID, полное название или фрагмент названия и
  работает только среди узлов текущей отфильтрованной проекции.
- Выбранный узел центрируется без пересчёта научного layout; отображаются его
  ID, тип, число видимых смежных связей, типы отношений и ссылка на карточку
  сущности.
- Доступны увеличение, уменьшение, fit всего видимого графа, фокус на выбранных
  узлах и непосредственных соседях, снятие фокуса и очистка выбора.
- Canvas поддерживает pan мышью/касанием, изменение размеров контейнера и
  клавиши `+`, `-`, `0`, `F`, `Escape`.
- Выбор синхронизируется между canvas, доступной таблицей и параметром
  `selected` в URL. Общая ссылка восстанавливает выбор после загрузки graph
  island.
- Типы узлов и фактически присутствующие в выбранной проекции типы связей
  перечислены в видимой легенде.
- Направленные edges готовы к показу стрелкой; отдельные line styles заданы для
  `supervised_by`, `academic_descendant_of`, `same_project_as` и
  `continued_work_of`, если валидированный будущий release включит их в
  projection JSON.
- Весь новый интерфейс локализован для `ru`, `en`, `es`, `zh-Hans`.
- На странице ограничений явно указано, что current release не визуализирует
  все отношения из `person_relations`.

Browser не выполняет clustering, не меняет offline positions и не выводит
роль, лидерство или научное качество из сетевой структуры.

## 4. Проверка UX и доступности

Полный `npm run check` на точном implementation commit завершён с exit code 0
за 123,1 секунды:

- Prettier, ESLint и Astro typecheck: PASS, 0 diagnostics;
- generated types, synthetic release и stable current pointer: PASS;
- schema, referential, privacy, secret и public-policy gates: PASS;
- unit tests: 5 файлов, 34/34;
- Astro build: 14 289 страниц;
- link/locale contract: 394 665 локальных ссылок;
- Playwright accessibility/e2e: 31/31.

Новые browser-сценарии проверяют:

1. поиск узла по фрагменту имени и по stable ID;
2. центрирование, фокус на соседях и очистку выбора;
3. zoom/fit через toolbar и клавиатуру;
4. восстановление `selected` из общей ссылки;
5. синхронизацию canvas, URL и HTML-таблицы;
6. переход к карточке сущности;
7. все четыре режима: person–person, person–work, person–component и
   person–organization;
8. axe WCAG A/AA после загрузки интерактивных controls;
9. reflow при 200% и 400%;
10. сохранение no-JavaScript table/navigation alternative.

Это автоматизированное evidence не заменяет отдельную ручную сессию NVDA/JAWS,
которая остаётся непроведённой.

## 5. Фактический охват данных текущего выпуска

`person_relations.json` содержит:

| Relation type | Records |
| --- | ---: |
| `coauthored_with` | 3 041 |
| `same_project_as` | 18 |
| `supervised_by` | 18 |

125 опубликованных graph projections содержат только четыре edge type:

- `coauthored_with`;
- `authored`;
- `worked_on_component`;
- `affiliated_with`.

Состав режимов:

| Mode | Projections | С ненулевым числом edges |
| --- | ---: | ---: |
| `person_person` | 95 | 77 |
| `person_work` | 10 | 10 |
| `person_component` | 10 | 10 |
| `person_organization` | 10 | 6 |

Graph nodes текущего выпуска имеют только типы `person`, `work`, `topic` и
`organization`. `group_version` и именованный исторический этап используются в
метаданных, фильтрах и страницах, но не являются first-class graph nodes.

Следовательно, текущий портал теперь предоставляет удобную интерактивную
навигацию по каждому опубликованному графу, но ещё не показывает как graph
edges опубликованные `supervised_by` и `same_project_as`, а также не реализует
в виде узлов группы/версии групп и исторические этапы. Эти пробелы нельзя
закрывать ручной правкой immutable payload: нужен новый allowlist-first release
из внешнего producer, проходящий public schemas и release gates.

Критерии такого выпуска вынесены в публичную
[GitHub Issue #5](https://github.com/AgroDT/agrotool-knowledge-portal/issues/5).
