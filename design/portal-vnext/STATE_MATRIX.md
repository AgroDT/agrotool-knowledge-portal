# vNext interface state matrix

Updated: 2026-08-11. The grammar keeps loading failures, empty public tables,
scientific uncertainty and package-invalid input as different states.

| State | Trigger | Required UI or build behavior | Forbidden implication | Maintained evidence |
|---|---|---|---|---|
| Loading enhancement | browser fetches a static shard/chunk | labelled status, retained SSR summary, recoverable retry/error wording | knowledge record is absent | evidence search / cluster detail |
| Search artifact error | manifest, shard or hash cannot be read | keep prepared routes and SSR page; announce failure; no fabricated results | no matching evidence exists | browser contract |
| Empty collection | validated table contains zero records | collection, release, zero count and scope explanation | research area has no work | zero Issue snapshot on `/open-work/` |
| No answer | extractive engine has no permitted answer | retained query/facets, `no_answer`, bounded next routes | generated answer or inferred absence | prepared fixture + search tests |
| Partial answer | some relevant evidence exists but required context is incomplete | exact matched statements, missing context and limitations | complete answer | production five prepared routes |
| Ambiguous answer | multiple permitted interpretations remain | alternatives and their evidence, no automatic winner | one interpretation is authoritative | 15-case fixture |
| Partial publication evidence | metadata/abstract is present without verified body | body/access/verification wording and exact available fields | full-text verification | metadata-only work records |
| Version context unavailable | allowlist has no target component version | four-line `unknown`, context-unavailable explanation and raw ledger | latest event is current state | production component pages |
| Unknown line | context exists but no event applies | dashed shape, `unknown`, non-negative disclaimer and excluded-event trace | not implemented, failed or invalidated | resolver fixture |
| Last known | resolver selects applicable highest-authority event(s) | state, event/observed dates, context, authority and decision trace | current/active now | resolver unit cases |
| Conflict | reciprocal applicable conflict survives resolution | non-color glyph, every linked event, source and limitation | recency silently selects a winner | synthetic resolver fixture |
| Package-invalid state | incompatible applicable states lack reciprocal links, conflict link is invalid, version range cannot resolve or context crosses scope | artifact builder exits non-zero; no publishable status value exists | ambiguity is a normal UI state | resolver negative tests + public schema |
| Candidate mapping | derivation is algorithmic/source-asserted | localized candidate/status, method/version and evidence | verified component equivalence | component detail |
| Working hypothesis | group/stage validation is incomplete | complete `Рабочая гипотеза` wording, status, period and limitations | established scientific school | group/stage routes |
| Missing algorithm parameters | listed run IDs cannot resolve in the public graph ledger | visible limitation; no reconstructed values | parameters are known | group-version fallback branch |
| Stale Issue snapshot | capture time is older than current visit | `captured_at`, immutable-snapshot wording and source link | current GitHub state | Issue fixture |
| Archived gap | lifecycle is rejected/resolved/superseded | reason, change date and replacement IDs | silent deletion or active priority | archived-gap fixture |
| Invalid URL state | unknown view/filter/page/node/cluster | safe default or portal 404 plus explicit invalid-value message | hidden/fabricated selection applied | query/404 tests |
| Mobile nav collapsed | narrow viewport before user disclosure | menu summary visible; content begins in first viewport; 44px targets | links are unavailable | 320/390px Playwright tests |
| JavaScript unavailable | enhancement does not execute | question routes, first catalogue pages, component records, graph tables/text/static assets and native disclosure | arbitrary free-text search or graph canvas is core navigation | no-JS acceptance test |

## Status encoding

Every scientific state uses wording plus shape/pattern; colour is supplementary.
Focus and selected states have their own focus ring and cannot be confused with
evidence status. Reduced-motion mode removes transitions without removing
feedback. Public enum values use localized human labels. Raw codes may appear
only as secondary technical data where they help reproducibility.

## Release behavior

Missing required tables, unsafe fields, broken references, invalid applicability,
unlinked incompatible states, licensing/privacy failures or budget failures stop
publication. Missing allowlisted version contexts are different: the complete
ledger remains public, but the computed state is `unknown / context unavailable`.
Neither case is silently converted to `last_known`.
