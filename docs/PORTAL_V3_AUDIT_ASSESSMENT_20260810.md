# Оценка независимого аудита портала v3

Дата: 2026-08-10
Объект аудита: commit `80604cd1c730d89df3b13fc8f8f75c5494bde66b`,
tag `v3.0.0-20260808`, data release `3.0.0+20260808`
Статус документа: утверждённая основа remediation; код и immutable payload
этим документом не изменяются

## Вердикт

Независимый аудит обоснован. Data package v3 является целостным, безопасным и
воспроизводимым stable snapshot. Поддерживаемый пользовательский интерфейс не
доказал соответствие собственным D-48/D-49 и поэтому классифицируется как
`beta / usability not accepted`.

Тег и immutable release не отзываются и не переписываются. Исправляется
классификация UI, release evidence и поддерживаемая реализация пользовательских
сценариев.

## Проверка основных выводов

| Вывод аудита | Оценка | Проверяемое основание |
|---|---|---|
| Stable UI выпущен без owner review | подтверждено | D-48/D-49 требуют dated review; production plan прямо фиксирует его отсутствие |
| Evidence summary скрыт | подтверждено | summary входит в `data-search`, но не в видимый текст evidence card |
| Evidence search не соответствует FR-019 | подтверждено | две разные substring-реализации без extractive overview и обязательных answer states |
| Resolver нарушает FR-018 | подтверждено | target version и line-specific authority не участвуют в выборе |
| Каталог и community не решают основные задачи | подтверждено | отсутствуют collection labels/FR-002 filters; community выводит полный список без pagination |
| Graph не cluster-first | подтверждено | production routes перечисляют projection IDs; cluster/shard builder используется только scale fixture |
| Mobile navigation не сворачивается | подтверждено | media query переводит раскрытый header в колонку |
| Open-work empty state не объяснён | подтверждено | нулевой snapshot даёт пустой список без scope и release context |
| `fallback_ru` теряется | подтверждено | helper возвращает только `.text`, отбрасывая locale/status |

## Уточнения

1. Числа DOM, page height и first-task distance получены независимым аудитом.
   Структурные причины подтверждены, но значения должны стать результатом
   машинного budget report, а не оставаться разовой ручной оценкой.
2. Потеря `lang` и translation status является подтверждённым semantic defect.
   Итоговое заявление WCAG-conformance требует отдельного semantic test и
   ручной проверки language-of-parts; зелёный axe scan этот дефект не отменяет.
3. GitHub Pages не предоставляет runtime server search. No-JavaScript
   соответствие обеспечивается подготовленными статическими маршрутами пяти
   D-30 flows; произвольный free-text query остаётся progressive enhancement.
4. Resolver должен формировать объяснимый derived artifact при сборке. Browser
   не выбирает научное состояние самостоятельно.
5. Нулевой Issue snapshot означает только отсутствие записей в конкретном
   immutable release, а не отсутствие текущих Issues или направлений работы.

## Дополнительные причины разрыва gates и UX

- `/search/` и `/evidence/` развивались как независимые реализации одного
  сценария;
- synthetic scale suite проверяет shards/chunks, но не рендерит те же
  maintained production templates на масштабе 10×;
- performance gate измеряет только JavaScript двух routes и не ограничивает
  HTML, DOM, focusable elements, visible rows или first-task distance;
- `package.json` имел версию `0.0.0`, поэтому интерфейс не обладал независимой
  release identity;
- browser tests проверяли наличие строк/ID, но не видимость evidence summary и
  фактическое завершение пяти пользовательских задач.

## Обязательные решения remediation

- данные `3.0.0+20260808` остаются stable;
- UI получает отдельную версию `3.1.0-beta.1` и machine-readable build identity;
- превышение UX/performance budgets на maintained routes блокирует выпуск;
- accepted stable требует dated owner review пяти D-30 flows на desktop/mobile;
- version contexts поступают только в новом allowlist input с provenance;
- GitHub App, GitLab access, live API и scheduled harvest не используются.

Детальная последовательность закреплена в
[плане remediation](./PORTAL_V3_REMEDIATION_PLAN_20260810.md).
