# Дополнение к remediation: design handoff, публичные labels и параметры групп

Дата: 2026-08-11

Implementation commit: `330d916591dc466c089c14fb62e9fc0cb0502b13`

Статус: **automated GO как дополнение к UI beta; не является owner acceptance**

## 1. Причина дополнительной проверки

После основной remediation-проверки от 2026-08-10 выполнен отдельный аудит
согласованности maintained UI с Open Design handoff и требованиями D-38/D-53.
Он выявил два остаточных разрыва:

1. документы в `design/portal-vnext/` всё ещё описывали исторический prototype с
   полным evidence-реестром до поиска и projection-first graph, хотя maintained
   v3.1 уже использует sharded evidence search и cluster-first graph;
2. часть карточек показывала raw enum values, а group-version page сообщала
   только количество algorithm runs без опубликованных параметров
   воспроизводимости.

Разрывы не меняли public data package, но делали design handoff противоречивым и
ухудшали понятность интерфейса. Поэтому они закрыты до beta deployment.

## 2. Реализованные изменения

### Публичная терминология

`src/i18n/domain-labels.ts` теперь содержит человекочитаемые labels для четырёх
локалей по следующим классам:

- четыре линии модели и слои A–D;
- publication, body, access, DOI, identity и review statuses;
- evidence claim types, evidence classes и resolver states;
- person roles, group/source/organization types;
- work types, graph entity/relation types и graph modes;
- translation statuses и поля публичных фильтров.

Labels применены к maintained record, evidence, component, development,
open-work и graph views. Если новое значение ещё не описано, fallback заменяет
underscore на пробел, но не повышает эпистемический статус и не придумывает
перевод. Raw codes сохранены вторичным `<code>` только там, где они нужны для
точного фильтра, диагностики или обратной совместимости URL/contract tests.

### Параметры алгоритмических групп

Group-version page разрешает allowlisted `algorithm_run_ids` против уже
опубликованного `community_analysis.runs` ledger. Пользователь видит:

- число найденных и запрошенных runs;
- algorithms и implementations с package versions;
- seeds и resolutions;
- core/periphery thresholds;
- algorithm/analysis versions и input SHA-256;
- ссылку на точную graph projection.

Портал не реконструирует отсутствующий run и не делает научную интерпретацию
algorithmic community. Если все run IDs не найдены в опубликованных graph
artifacts, UI показывает явное unavailable state. Предпочтительная проекция
проверяется первой, затем остальные allowlisted projections, что сохраняет
детерминированность и допускает будущие пакеты без скрытой привязки к одному ID.

### Maintained Open Design handoff

Обновлены:

- [`design/portal-vnext/README.md`](../design/portal-vnext/README.md);
- [`TRANSFER_DECISIONS.md`](../design/portal-vnext/TRANSFER_DECISIONS.md);
- [`STATE_MATRIX.md`](../design/portal-vnext/STATE_MATRIX.md);
- [`USER_FLOWS_VNEXT.md`](../design/portal-vnext/USER_FLOWS_VNEXT.md);
- [`wireframes/README.md`](../design/portal-vnext/wireframes/README.md);
- [`ui-spec/DESIGN-vnext.md`](../design/portal-vnext/ui-spec/DESIGN-vnext.md).

Historical prototype явно отделён от maintained v3.1. Handoff теперь фиксирует
sharded evidence search, prepared no-JS routes, cluster-first graph, native
mobile navigation, route budgets, empty/error states и границу owner review.

## 3. Проверка

Полный gate на финальном feature candidate до order-only hardening fallback
поиска graph ledger:

```powershell
npm run check
```

Результат: exit code `0`, 644,1 секунды.

- format, ESLint и Astro typecheck: pass; 157 files, 0 diagnostics;
- Vitest: 140/140 в 15 files;
- schema, current/stable/preview release, privacy, policy и secret gates: pass;
- deterministic search: 12 shards, 20 prepared answers;
- deterministic graph: 21 clusters;
- scale fixture: 12 220 works, 8 080 persons, 12 220 edges;
- production, v2, v3 synthetic и allowlist-preview builds/browser contracts:
  pass;
- links, accessibility и maintained route budgets: pass.

После order-only hardening выполнены `npm run format:check` и targeted Vitest:
13/13 в `community-run-summary.test.ts` и `i18n.test.ts`. Exact final PR head
должен пройти Ubuntu и Windows CI до merge.

Browser regression дополнительно требует на production data:

- человекочитаемые RU work/body values без raw enum в основном тексте;
- 100/100 опубликованных runs на выбранной group-version page;
- видимые Louvain/Leiden, igraph/networkx и thresholds `0.8 / 0.6`.

## 4. Неизменённые границы и оставшиеся gates

- `public/data/**`, current pointer и immutable data release не изменялись;
- GitLab, private corpus, GitHub App и внешние biography/live APIs не
  читались и не вызывались;
- algorithms, centrality и membership не трактуются как качество, лидерство
  или официальная научная школа;
- immutable v3 не содержит component version contexts, поэтому 20/20 current
  states остаются честными `unknown / version_context_unavailable`;
- D-48/D-49 не закрыты: automated browser tests не заменяют подписанную
  пользовательскую приёмку;
- PR #26 не должен объединяться без отдельного разрешения владельца; после
  merge требуется отдельная проверка GitHub Pages именно как beta.

Следовательно, это дополнение закрывает остаточный implementation/design gap,
но не меняет классификацию: **UI 3.1.0-beta.1 / not accepted**.
