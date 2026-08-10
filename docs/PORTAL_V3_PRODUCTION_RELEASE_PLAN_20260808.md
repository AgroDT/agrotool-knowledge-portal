# План production release v3

> Исторический release plan. По независимому аудиту 2026-08-10 data package
> остаётся stable, а UI переклассифицирован в `beta / usability not accepted`.
> Актуальные действия находятся в
> [PORTAL_V3_REMEDIATION_PLAN_20260810.md](./PORTAL_V3_REMEDIATION_PLAN_20260810.md).

Дата: 2026-08-08

Release ID: `3.0.0+20260808`

Source selection: `release-inputs/portal-v3-allowlist-20260808.json`

Source commit: `7c03f1ed605670aaa4a49785736a5f973741a132`

## Разрешение владельца

Владелец явно разрешил последовательно объединить PR #23 и #24 и переключить
GitHub Pages на v3. Отдельный датированный five-minute flow review не
зафиксирован, поэтому выпуск не утверждает доказанную usability для широкой
аудитории; это ограничение включается в stable manifest и release notes.

## Последовательность

1. Commit C добавляет только stable build/finalization protocol и production
   mode портала; scientific payload не меняется.
2. Commit A впервые добавляет immutable каталог
   `public/data/releases/3.0.0+20260808` с `public_commit: null`.
3. Commit B изменяет только `release.json`, `checksums.sha256` и
   `public/data/current.json`: `public_commit` получает точный SHA commit A.
4. Release PR должен пройти Linux/Windows quality gates.
5. После merge stable tag `v3.0.0-20260808` указывает на commit B.
6. Pages workflow запускается на stable tag; опубликованный manifest, tag и
   pointer должны совпасть.

## Сохраняемые ограничения

- пять компонентов являются проектными представлениями корпуса, а не полной
  универсальной онтологией AgroTool;
- software и validation states передают опубликованные bibliographic claims,
  но не доказывают текущую доступность кода или независимую полевую валидность;
- gap candidates ограничены пятикомпонентным срезом;
- на дату аудита открытых GitHub Issues не было;
- испанские и китайские component translations не прошли human approval;
- внешнее usability-исследование не проводилось.

## Связанные документы

- [Аудит переноса источника](./PORTAL_V3_SOURCE_TRANSFER_AUDIT_20260808.md)
- [Статус vNext](./PORTAL_VNEXT_IMPLEMENTATION_STATUS_20260807.md)
- [Public data contract](./PUBLIC_DATA_CONTRACT.md)
- [Release governance](./RELEASE_GOVERNANCE.md)
