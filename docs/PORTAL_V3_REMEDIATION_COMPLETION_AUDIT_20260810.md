# Аудит выполнения remediation AgroTool Knowledge Portal 3.1

Дата: 2026-08-10

Основной remediation code commit:
`e3063ea1b5953ed1ccfe8ec137e9ef00bec2b091`

Последний локально проверенный implementation commit:
`986768c76734e627828bf9115f9873a2cdc3cd22`

Предыдущий проверенный GitHub CI head:
`a2ded90c23207fc2565a1534541987460e1f05e2`

Вердикт: **этапы A–B прошли локальные и GitHub CI gates и готовы к beta
deployment; этап C не выполнен и
остаётся NO-GO до внешнего allowlist context и owner acceptance**.

## 1. Что закрыто

| Контракт плана | Реализованное evidence |
|---|---|
| Честная release identity | `/portal-build.json`: data `3.0.0+20260808` stable, UI `3.1.0-beta.1` beta / not accepted |
| UI tag path | Pages принимает `portal-ui-v*`; validator требует stable SemVer, `stable + accepted`, dated report и exact source commit |
| FR-018 resolver | schema `component_version_contexts`, semantic default validator, resolver v2, `/component-state-resolutions.json` с input hashes и decision trace; неразрешимый range, scope mismatch, non-reciprocal link и несовместимые unlinked states блокируют сборку пакета |
| Fail-closed current state | 5 components × 4 lines = 20 resolutions; все 20 `unknown / version_context_unavailable` для immutable v3 |
| FR-019 search | 4 locale manifests, 12 deterministic query shards, 20 prepared answers, четыре answer states и 15 cases × 4 locales |
| FR-019 history route | canonical `development-history` и требуемый исходным планом совместимый alias `history` используют один prepared answer |
| Search URL | combined `q/entity/year/lang/type/author/layer/component/status` filters восстанавливаются из URL и проверены в браузере |
| Evidence visibility | summary присутствует в visible `textContent`; source, locator, claim type, applicability и limitations доступны пользователю |
| Pagination continuity | единый page size 10; page 2 начинается с записи index 10 без пропуска записей |
| Localization | structured `{ text, usedLocale, status }`, `lang="ru"` и видимый `fallback_ru` |
| Catalogues/community/open work/mobile | labels, FR-002 filters, community 30 verified persons/page, pagination, zero state, native mobile disclosure и no-JS routes |
| Graph/scale | cluster-first manifest, 21 overlapping clusters, lazy chunks, compatible projection routes и bounded tables |
| Performance | 64 route × locale × viewport комбинации прошли HTML/DOM/focus/height/JS budgets |

## 2. Воспроизводимая проверка

`npm run check` на implementation commit
`986768c76734e627828bf9115f9873a2cdc3cd22` завершился с exit code `0` за
635,9 секунды.

- Vitest: 136/136 в 14 files;
- production Playwright: 42/42, включая collapsed и expanded community states;
- v2 contract: 8/8;
- v3 synthetic contract и allowlist-preview contract: pass;
- scale fixture: 12 220 works, 8 080 persons, 12 220 edges;
- release determinism, schemas, privacy/policy/secret scan, links и route budgets:
  pass;
- production build: 36 721 HTML pages, 1 309 513 локальных ссылок;
- community: 30 verified cards; максимум 630 DOM nodes, 80 focusable,
  9,27 viewport height и 1 Tab до primary task;
- максимальный search query shard: 10 728 bytes gzip при budget 750 KiB.

GitHub Actions на предыдущем exact проверенном head
`a2ded90c23207fc2565a1534541987460e1f05e2`:

- push run
  [`31425260159`](https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/31425260159):
  Ubuntu `SUCCESS`, Windows `SUCCESS`;
- PR run
  [`31425262996`](https://github.com/AgroDT/agrotool-knowledge-portal/actions/runs/31425262996):
  Ubuntu `SUCCESS`, Windows `SUCCESS`;
- после этих runs PR #26 имел `mergeStateStatus: CLEAN`.

## 3. Что намеренно не закрыто

1. Immutable data v3 не содержит `component_version_contexts`. Публичный
   репозиторий не создаёт их самостоятельно и не читает private/GitLab systems.
2. D-48/D-49 owner acceptance пяти flows не подписана. Автоматические browser
   tests не заменяют пользовательскую приёмку.
3. PR #26 ещё не объединён, поэтому Pages beta на merged commit ещё не
   развёрнут и не проверен.
4. Tag/release `portal-ui-v3.1.0` запрещён до выполнения пунктов 1–2. Текущий
   immutable data tag не переписывается.

## 4. Следующая допустимая последовательность

1. После отдельного разрешения владельца объединить PR #26 и проверить Pages
   как beta.
2. Принять новый allowlist package с version contexts отдельным release PR.
3. Выполнить и подписать
   [owner acceptance](./PORTAL_V3_1_OWNER_ACCEPTANCE_20260810.md).
4. Только затем создать accepted UI tag/release и финальный reproducibility
   report.

## 5. Follow-up от 2026-08-11

Дополнительная проверка design handoff и публичной терминологии закрыла два
остаточных разрыва: raw enum values в maintained views и отсутствие параметров
воспроизводимости на group-version page. Исторические Open Design-артефакты
синхронизированы с sharded evidence search, cluster-first graph, native mobile
navigation и текущей state matrix.

Implementation commit: `330d916591dc466c089c14fb62e9fc0cb0502b13`.
Детальное evidence и границы — в
[дополнении от 2026-08-11](./PORTAL_V3_1_DESIGN_LABEL_COMPLETION_20260811.md).
Классификация не изменилась: automated GO для beta, NO-GO для accepted/stable
до D-48/D-49 и нового allowlist context.

Итоговая повторная сверка каждого пункта исходной цели обнаружила и закрыла
ещё два пробела: FR-003 теперь показывает aliases, source-linked graph metrics
и их no-ranking limitation, а FR-004 — public sources, evidence layers,
predecessor/successor states и явное отсутствие evidence IDs. Implementation
commit: `dfe3d23c64340aed1e7095d87fb7e993c32ad37b`. Полная матрица `proved /
external gate / not applicable` опубликована в
[objective completion audit](./PORTAL_V3_1_OBJECTIVE_COMPLETION_AUDIT_20260811.md).
