# ADR-0004: многолинейная модель знаний и component views

- Статус: accepted
- Дата: 2026-08-07
- Область: public data contract v3, портал vNext «Карта и доказательства»
- Основание: решения D-01—D-65 продуктового интервью и их критический аудит

## Контекст

Текущий контракт хорошо описывает библиографический корпус, людей, группы и
исследовательские графы, но не может доказательно представить систему AgroTool
как совокупность научной модели, программной реализации, данных и валидации.
Структура кода авторитетна для конкретной реализации, но не является
универсальной онтологией всех четырёх линий.

Допустимы несколько обоснованных структур компонентов. Автоматические schema и
reproducibility gates могут проверить их форму, но не могут выбрать единственно
истинную предметную классификацию. Одновременно immutable release необходим для
воспроизводимости, тогда как Releases и Issues изменяются со временем.

## Решение

### 1. Четыре независимые линии

Портал связывает, но не сливает:

- `scientific_model`;
- `software`;
- `data`;
- `validation`.

Событие состояния применяется только к явно указанным component, line и
version. Software Release обновляет только software line.

### 2. Стабильные сущности и несколько views

Контракт v3 вводит стабильные component entities, именованные и
версионированные `component_view`, а также `component_mapping`. Один
существующий view выбирается как overview default версионированной portal
config. Это UX-решение для нового читателя, а не заявление научного
превосходства. Альтернативные views не скрываются.

Release manifest внешней программной реализации может определять mappings к
модулям и артефактам только для software line. Он не создаёт автоматически
научные, data или validation mappings.

### 3. Состояние и доказательства

Единого maturity score нет. Для каждой линии существует собственная evidence
hierarchy. Сначала проверяется version applicability, затем evidence class, и
только после этого дата внутри сопоставимого класса. Противоречащие применимые
записи сохраняются.

Отсутствие применимой записи означает `unknown`. Старое подтверждение может
быть показано как `last_known` с датой, но не как гарантированно текущее.

### 4. Уровни утверждений

- source assertion — факт наличия утверждения в указанном источнике;
- computation result — факт выполнения алгоритма указанной версии на указанных
  входах;
- domain interpretation машинного результата — candidate/hypothesis;
- verified editorial claim без human approval не создаётся;
- public workflow строит только deterministic extractive evidence overview из
  allowlisted полей.

### 5. Immutable snapshot и live activity

Scientific records, component state, historical stages, external Releases и
Issues входят в immutable allowlisted public release. Public portal не читает
внешний model repository и не использует GitHub App, PAT или private
credential. External data может поступить только как snapshot package с
provenance, `captured_at`, source identity, hashes и licence classes.

Будущий live-слой допустим только как явно отдельное представление со временем
получения, ошибкой и static fallback. Он не изменяет immutable knowledge и не
входит в первый vNext vertical slice.

## Инварианты

1. Ровно один существующий overview default view указан в portal config.
2. Default view не выбирается автоматически по размеру.
3. Stable component ID не переиспользуется после split/merge/deprecation.
4. Mapping имеет line, применимую версию, provenance и evidence/source links.
5. State event без применимости не изменяет component state.
6. Отсутствие события не создаёт отрицательного утверждения.
7. Evidence priority одной линии не наследуется другой линией.
8. Machine candidate не получает status `verified`.
9. Open Issue snapshot означает только открытую работу на `captured_at`, а не
   готовность для новичка или приглашение.
10. v1 и v2 releases остаются неизменными и валидируются прежними schemas.
11. v3 UI включается только после успешного feature detection полного v3
    bundle.
12. Synthetic component data не публикуется как production knowledge.

## Последствия

Положительные:

- карта может быть понятной новому читателю без подчинения дерева науки дереву
  кода;
- competing views и evidence видимы, а не разрешаются скрытым алгоритмом;
- состояние остаётся воспроизводимым и не смешивается с live-активностью;
- public-only derivation сохраняет научную границу.

Стоимость:

- контракт и интерфейс становятся сложнее;
- требуется v3 allowlisted package с новыми сущностями;
- default view остаётся product-owned ручной конфигурацией;
- без human verification портал не может выпускать verified synthesis и должен
  ограничиться extractive overview.

## Не выбранные варианты

- **Структура кода как единственный канон:** смешивает implementation с
  scientific/data/validation ontology.
- **Самый большой view как default:** размер не измеряет понятность или
  научную уместность.
- **Один сводный maturity score:** скрывает разные доказательства и unknown.
- **Последнее обнаруженное событие как текущее состояние:** игнорирует version
  applicability и authority.
- **Прямой GitHub API/GitHub App:** нарушает snapshot/reproducibility boundary и
  не нужен текущему процессу.
- **Генеративный ответ в public workflow:** может добавить научную
  интерпретацию, отсутствующую в allowlisted release.
- **Полный граф на главной:** конфликтует с пяти-минутной задачей нового
  читателя и performance target.

## Критерии принятия

- schemas/v3 и validators реализуют все инварианты;
- synthetic fixture содержит минимум два component views и независимые line
  states;
- invalid default, mapping, applicability, evidence и candidate statuses
  отклоняются negative tests;
- v1/v2 regression suite проходит без изменения production release;
- home использует compact overview map, expert graph остаётся отдельным;
- production v3 release не создаётся без allowlisted 3–5 component slice.

Подробная трассировка приведена в
[PORTAL_VNEXT_REQUIREMENTS_TRACEABILITY.md](./PORTAL_VNEXT_REQUIREMENTS_TRACEABILITY.md).
