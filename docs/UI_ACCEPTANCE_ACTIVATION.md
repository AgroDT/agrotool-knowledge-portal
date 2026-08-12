# UI acceptance и безопасная активация stable

Дата: 2026-08-11

Статус: authoritative operational contract для D-48/D-49 и
`portal-ui-v3.1.0`

## 1. Что доказывает gate

Stable UI означает только следующее: владелец выполнил пять заданных D-30
сценариев на точном beta commit, зафиксировал PASS для desktop 1440×900, mobile
390×844 и no-JavaScript, дошёл до evidence/source и признал перечисленные
ограничения. Это не является независимым исследованием usability широкой
аудиторией и не повышает научный статус данных.

Data release и UI release остаются независимыми. Stable UI запрещён, пока
production data release не содержит допустимые `component_version_contexts` и
resolver не прошёл на этом точном data input.

## 2. Почему reviewed и activation commits различаются

Owner review проводится на уже опубликованном beta candidate. После явного
решения владельца repository должен добавить датированный отчёт и переключить
UI metadata на `stable / accepted`. Поэтому activation commit является
потомком reviewed commit, но не совпадает с ним.

Чтобы это различие не позволило незаметно изменить интерфейс после review,
build проверяет одновременно:

- current data manifest имеет `public_data: 4.0.0`,
  `component_version_contexts: 4.0.0`, положительный context count и полный
  JSON/CSV/schema inventory; stable поверх data v3 блокируется до чтения owner
  record;
- `accepted_candidate_commit` является предком stable source commit;
- между ними менялись только Markdown evidence, `portal-build.ts` и optional
  package version/lock metadata;
- присутствуют Markdown report и одноимённый JSON record;
- любые изменения pages, components, styles, schemas, scripts, tests или
  `public/data` блокируют stable activation и требуют повторного owner review.

Quality/Pages checkout использует full Git history исключительно для этой
ancestor/diff проверки; credentials checkout не сохраняются.

## 3. Что делает владелец

После получения production context release и live beta preflight владелец:

1. открывает exact beta deployment, commit которого указан кандидатом;
2. выполняет checklist
   [PORTAL_V3_1_OWNER_ACCEPTANCE_20260810.md](./PORTAL_V3_1_OWNER_ACCEPTANCE_20260810.md)
   для всех пяти flows;
3. даёт явное сообщение в GitHub PR/Issue: имя, дата, reviewed commit, PASS или
   BLOCK по каждому flow и итог `ACCEPT` либо `KEEP BETA`;
4. при любом BLOCK перечисляет исправления; stable activation прекращается.

Владельцу не требуется вручную писать JSON. После `ACCEPT` integrator переносит
решение без усиления формулировок в датированную пару файлов:

```text
docs/PORTAL_V3_1_OWNER_ACCEPTANCE_YYYYMMDD.md
docs/PORTAL_V3_1_OWNER_ACCEPTANCE_YYYYMMDD.json
```

GitHub comment URL сохраняется как `owner_evidence_url`.

## 4. Machine-readable record

JSON обязан пройти
[owner-acceptance.schema.json](../schemas/ui/owner-acceptance.schema.json) и
содержит:

- `decision: accepted`, owner и `accepted_at`;
- stable UI version, exact data release и reviewed beta commit;
- exact Pages URL, Markdown report path и публичный GitHub evidence URL;
- `external_usability_validation_claimed: false`;
- все оставшиеся limitations, явно признанные владельцем;
- ровно пять уникальных flow IDs;
- для каждого flow: `pass`, все desktop/mobile/no-JS criteria `true`, пустой
  `critical_blocks` и optional notes.

Имя Markdown/JSON пары содержит календарную дату из `accepted_at`. Missing,
duplicate, placeholder, mismatch либо непризнанное limitation блокирует build.

## 5. Activation commit

После валидного owner evidence меняется только разрешённый metadata set:

- `src/lib/portal-build.ts`:
  - `UI_VERSION = "3.1.0"`;
  - `UI_CHANNEL = "stable"`;
  - `UI_ACCEPTANCE_STATUS = "accepted"`;
  - `UI_ACCEPTED_CANDIDATE_COMMIT = <reviewed beta SHA>`;
  - `UI_ACCEPTANCE_REPORT_PATH = <dated Markdown>`;
  - known limitations без уже устранённых beta-only blockers;
- датированные Markdown/JSON acceptance files;
- final reproducibility/status documentation;
- optional `package.json` и `package-lock.json` version metadata.

Затем выполняются:

```powershell
npm run check
git diff --name-only <reviewed-beta-sha>..HEAD
```

GitHub Ubuntu/Windows matrices обязаны пройти на exact activation head. После
merge Pages проверяется на main commit; затем tag `portal-ui-v3.1.0` указывает
на тот же commit и Pages/tag build повторно проходит `validate:tag`.

## 6. Fail-closed результат

Build возвращает:

- `UI_STABLE_DATA_CONTEXT_PENDING beta` для допустимой beta поверх data v3;
- `UI_STABLE_DATA_CONTEXT_OK <data release ID>` только для полного
  провалидированного production v4 context release;
- `UI_OWNER_ACCEPTANCE_PENDING beta/not_accepted` для честной beta;
- `UI_OWNER_ACCEPTANCE_OK <reviewed SHA>` и
  `UI_ACCEPTANCE_ACTIVATION_OK <N> files` только для доказанного stable;
- ненулевой exit code при любом нарушении schema, identity, ancestry, flow
  completeness, limitations или activation diff.
