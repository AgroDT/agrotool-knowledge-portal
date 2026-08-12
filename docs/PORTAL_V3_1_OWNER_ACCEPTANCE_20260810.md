# Owner acceptance: AgroTool Knowledge Portal 3.1

Дата подготовки: 2026-08-10

Статус: **PENDING — не подписано владельцем**

Template baseline UI/data: `3.1.0-beta.1` / `3.0.0+20260808`

Candidate commit: заполняется после зелёного GitHub CI и Pages beta deploy.

Этот checklist является единственным ручным D-48/D-49 gate. Его наличие без
заполненного решения не означает acceptance. Проверка выполняется на
1440×900 и 390×844; основной flow повторяется без JavaScript через указанный
prepared/static route.

Текущий data v3 можно использовать только для rehearsal: его
`version_context_unavailable` запрещает stable activation. Фактическая review
проводится на новом exact beta commit после production v4 context release; в
новой датированной Markdown/JSON pair записываются реальные UI/data identities.

Этот файл остаётся pending template. После фактического решения создаётся новая
датированная Markdown/JSON пара по
[UI_ACCEPTANCE_ACTIVATION.md](./UI_ACCEPTANCE_ACTIVATION.md). JSON формирует
integrator из явного GitHub-сообщения владельца; один автоматический preflight
или заранее заполненный record не считается подписью.

## Общие критерии для каждого flow

- [ ] Я понимаю, что именно утверждает страница и какие claims она не делает.
- [ ] Я могу завершить задачу без знания внутренних ID и структуры JSON.
- [ ] Я могу перейти к видимому evidence summary и публичному source/locator.
- [ ] URL сохраняет смысловое состояние или ведёт на стабильный prepared route.
- [ ] Mobile flow не требует горизонтальной прокрутки и primary task виден на
      первом экране.
- [ ] No-JS route сохраняет содержание, navigation и evidence/source path.
- [ ] Термины `unknown`, `working hypothesis`, `candidate`, fallback и
      bibliographic role не создают более сильного научного утверждения.

## Flow 1 — история развития

Routes: `/ru/evidence/questions/development-history/` (canonical),
`/ru/evidence/questions/history/` (compatible plan alias),
`/ru/development/`.

- [ ] Могу объяснить ключевые стадии и их evidence boundary.
- [ ] Могу открыть публикацию/источник для выбранного утверждения.
- [ ] Рабочая гипотеза не воспринимается как доказанная периодизация.

Решение: `PASS / BLOCK`  Комментарий: ______________________________

## Flow 2 — состояние компонента

Routes: `/ru/evidence/questions/component-state/`, `/ru/components/`.

- [ ] Могу выбрать компонент и различить scientific/software/data/validation.
- [ ] Вижу production version context каждой активной component-line пары и
      понимаю его evidence/limitations boundary.
- [ ] Если линия имеет `unknown`, причина — отсутствие применимого evidence, а
      не `version_context_unavailable`; это не воспринимается как отсутствие
      разработки.
- [ ] Могу открыть event ledger и связанное evidence.

Решение: `PASS / BLOCK`  Комментарий: ______________________________

## Flow 3 — методы и публикации

Routes: `/ru/evidence/questions/methods-publications/`,
`/ru/catalog/works/`, `/ru/evidence/`.

- [ ] Могу найти работу фильтрами или evidence query.
- [ ] Вижу extractive summary, claim type, source и locator до перехода наружу.
- [ ] Partial/ambiguous/no-answer состояния понятны и не выглядят как ответ
      модели «из головы».

Решение: `PASS / BLOCK`  Комментарий: ______________________________

## Flow 4 — люди и группы

Routes: `/ru/evidence/questions/people-groups/`, `/ru/community/`,
`/ru/graphs/`.

- [ ] Могу найти персону, memberships и только доказанные роли.
- [ ] Понимаю, что clusters/groups — overlapping working hypotheses без primary
      group, leader или researcher ranking.
- [ ] Могу открыть cluster chunk/detail и вернуться к entity/evidence context.

Решение: `PASS / BLOCK`  Комментарий: ______________________________

## Flow 5 — открытая работа

Routes: `/ru/evidence/questions/open-work/`, `/ru/open-work/`.

- [ ] Понимаю нулевой immutable Issue snapshot, его scope и отличие от live
      GitHub.
- [ ] Gap candidate не воспринимается как доказанное отсутствие исследований
      или оценка готовности задачи для новичка.
- [ ] Могу перейти к компонентному контексту и ограничениям candidate.

Решение: `PASS / BLOCK`  Комментарий: ______________________________

## Итоговое решение владельца

- [ ] `ACCEPT`: все пять flows имеют PASS; разрешаю готовить
      `portal-ui-v3.1.0` stable без заявления внешней usability validation.
- [ ] `KEEP BETA`: один или несколько flows BLOCK; ниже перечислены требуемые
      исправления.

Требуемые исправления: _______________________________________________

Владелец: ____________________  Дата: __________  Commit: _____________

Подпись/явное сообщение в GitHub PR: _________________________________
