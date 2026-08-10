# Отчёт воспроизводимости и классификации v3

Дата проверки: 2026-08-10
Проверяемый data release: `3.0.0+20260808`
Проверяемый tag: `v3.0.0-20260808`
Статус: **data stable; UI beta / usability not accepted**

## Release identity

| Роль | Commit |
|---|---|
| Protocol commit C | `fd10a0e` |
| Immutable payload commit A | `64aea36` |
| Metadata/current commit B | `80604cd1c730d89df3b13fc8f8f75c5494bde66b` |
| Merge в main | `dbafdbae904db85b722b70d977b5fea58e00aad2` |

Read-only `git ls-remote origin refs/tags/v3.0.0-20260808` подтвердил, что tag
указывает на commit B. `public/data/current.json`, manifest и tag согласованы.

Manifest сохраняет `source_private_commit`
`7c03f1ed605670aaa4a49785736a5f973741a132` только как provenance
allowlisted package. Private/GitLab source в ходе этой проверки не читался.

## Live Pages

Проверка `https://agrodt.github.io/agrotool-knowledge-portal/ru/` вернула HTTP
200. Размер HTML: 27 482 bytes; SHA-256:

```text
3545039db8bfe6b555c5aa3d972a9efbd5bc55d32b3e0c0cee6490c051fc4816
```

Локальный `dist/ru/index.html`, собранный для проверяемого release commit, имеет
тот же размер и SHA-256. Это связывает выводы аудита с опубликованным порталом,
а не только с исходным кодом.

## CI evidence

- quality gates: GitHub Actions run `31235527193`;
- Pages deployment: GitHub Actions run `31235984381`;
- зафиксированный независимым аудитом `npm run check`: exit code 0;
- Vitest: 105 tests в 9 files;
- dependency audit: 0 известных npm vulnerabilities на дату аудита.

Эти результаты доказывают engineering integrity проверенного commit, но не
заменяют task-based usability acceptance.

## Незакрытые acceptance gates

- отсутствует signed dated owner review пяти D-30 flows;
- FR-019 не реализован как evidence-aware search;
- FR-018 resolver не учитывает полный порядок applicability/authority/date;
- maintained graph не использует cluster-first runtime;
- evidence/community/mobile routes превышают task-distance/DOM ожидания;
- ES/ZH fallback теряет language/status semantics.

Поэтому D-48/D-49 остаются `blocked` для UI stable. Data release остаётся
неизменяемым stable snapshot; интерфейс получает отдельный beta channel и
устраняет дефекты по
[плану remediation](./PORTAL_V3_REMEDIATION_PLAN_20260810.md).

## Ограничения отчёта

Отчёт не утверждает текущую работоспособность software components, научную или
полевую валидность модели, фактический небиблиографический вклад персон,
официальность algorithmic groups либо полноту карты исследований.

## Последующее remediation

Этот отчёт сохраняет состояние audited release commit и не переписывается
задним числом. Реализация beta-кандидата `3.1.0-beta.1`, новые route budgets и
результаты повторного полного gate зафиксированы отдельно в
[PORTAL_V3_1_BETA_VERIFICATION_20260810.md](./PORTAL_V3_1_BETA_VERIFICATION_20260810.md).
Ручная D-48/D-49 приёмка остаётся незаполненной в
[PORTAL_V3_1_OWNER_ACCEPTANCE_20260810.md](./PORTAL_V3_1_OWNER_ACCEPTANCE_20260810.md).
