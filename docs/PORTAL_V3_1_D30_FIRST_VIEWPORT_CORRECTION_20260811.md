# Correction cycle: D-30 answers in the first viewport

Дата: 2026-08-11  
Live beta baseline: `9ca61508d463a00dbbc29000ec07646e85ea3aca`  
Статус: **исправлено в feature branch; требуется PR, exact-head CI и повторный
Pages deploy**

## 1. Причина проверки

После успешного beta deployment
[`31441876647`](https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/31441876647)
был выполнен отдельный технический preflight будущей D-48/D-49 owner
acceptance. Он проверял каждый из пяти prepared D-30 routes на 1440×900 и
390×844, а также stable locale URL, transition, limitations и no-JS source
path.

Этот preflight не заменяет решение владельца PASS/BLOCK, но должен исключить
технические препятствия до начала ручной проверки.

## 2. Обнаруженный blocker

На live beta четыре из пяти answer blocks начинались ниже первого desktop
viewport:

| Flow | Live `primaryTop`, px | Требование |
|---|---:|---|
| development history | 904 | `< 900` |
| component state | 999 | `< 900` |
| methods/publications | 904 | `< 900` |
| people/groups | 810 | `< 900` |
| open work | 904 | `< 900` |

Причина состояла из двух частей:

1. generic `.vnext-page-intro` использовал editorial display-size и большие
   вертикальные отступы, хотя prepared question является task route;
2. fail-closed route budget измерял `/evidence/`, но не пять
   `/evidence/questions/<id>/` routes. Поэтому зелёный budget был реальным, но
   его scope был уже owner-acceptance scope.

Классификация live UI не меняется: beta остаётся честно `not_accepted`. Однако
до correction этот beta commit нельзя было передавать на D-48/D-49 review.

## 3. Исправление

- prepared answer intro получил отдельный компактный layout без изменения
  общего editorial header других страниц;
- heading сохраняет читаемую display hierarchy, но использует больший
  line measure и bounded size;
- route budget теперь включает пять D-30 routes для RU/EN/ES/ZH на desktop и
  mobile — 40 новых fail-closed измерений;
- primary target — весь `[data-answer-state]`, а не только декоративный
  heading;
- browser regression проверяет first viewport, отсутствие horizontal overflow,
  visible limitations и продолжение flow;
- no-JS regression проверяет все пять prepared answers, destination и public
  source paths.

## 4. Локальное evidence correction-кандидата

Production `npm run build` завершился с exit code `0` за 238,4 секунды,
включая deterministic search/graph artifacts, build contract, новый route
budget и link check.

| Evidence | Результат |
|---|---|
| Prepared budget cases | 40/40 |
| Максимальный desktop `primaryTop` | 500,27 px |
| Максимальный mobile `primaryTop` | 478,47 px |
| Максимум Tab после skip link | 1 |
| Budget failures | 0 |
| Targeted Playwright | 2/2 |

RU coordinates после correction:

| Flow | Desktop, px | Mobile, px |
|---|---:|---:|
| development history | 500 | 447 |
| component state | 500 | 478 |
| methods/publications | 500 | 478 |
| people/groups | 437 | 478 |
| open work | 437 | 447 |

## 5. Оставшиеся gates

1. Полный `npm run check` на exact correction commit.
2. GitHub Actions Ubuntu/Windows на новом PR.
3. Отдельное разрешение владельца на merge correction PR и повторную проверку
   Pages beta.
4. Только после live preflight — ручное D-48/D-49 решение владельца.
5. `component_version_contexts` по-прежнему поступают только внешним allowlist
   package и не создаются публичным репозиторием.

Public data, data tag/checksums, resolver semantics и scientific claims этим
correction cycle не изменяются.
