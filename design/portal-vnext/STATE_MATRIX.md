# vNext interface state matrix

The state grammar prevents loading failures, missing evidence and scientific uncertainty from collapsing into the same visual treatment.

| State | Trigger | Required UI | Forbidden implication | Test route |
|---|---|---|---|---|
| Loading | optional client enhancement is fetching a static artifact | labelled progress text, retained server-rendered summary | that the knowledge record itself is absent | expert graph load button |
| Empty collection | validated table has zero public records | collection name, release ID, zero count, scope explanation | that the underlying research area has no work | fixture variant / unit test |
| No search answer | no extractive entry matches | zero result count, query retained, full-list route | generated answer or inferred absence | `/evidence/?q=NO_MATCH` |
| Partial evidence | a record has metadata but no verified body/locator | exact available fields, missing-field wording, access/body status | full-text verification | metadata-only work |
| Unknown line | no applicable state event for component/version/line | dashed shape, `unknown`, non-negative disclaimer | not implemented, failed, invalidated | `CMPWATER` data line |
| Last known | applicable record exists but does not guarantee currency | state, event date, observed date, applicability, evidence class | current/active now | `CMPWATER` model/software lines |
| Conflict | two or more applicable records conflict | non-colour conflict glyph, all records, sources and limitations | automatic winner by recency | `CMPWATER` validation line |
| Candidate mapping | derivation is algorithmic | `candidate`, confidence when allowed, method/version, evidence | verified component equivalence | weather software mapping |
| Working hypothesis | group/stage validation is incomplete | complete wording `Рабочая гипотеза`, status and period | established scientific school | group/stage fixture |
| Stale Issue snapshot | capture time is older than the freshness threshold | `captured_at`, stale wording, source link | current GitHub state | dated Issue fixture |
| Archived gap | lifecycle is rejected/resolved/superseded | reason, changed date, replacement IDs | silent deletion or active priority | `GAPCOVER001` |
| Invalid URL state | unknown view, component, graph filter or node ID | safe default plus explicit invalid-value message; canonical URL option | applying a hidden or fabricated selection | query and 404 tests |
| JavaScript unavailable | enhancement script cannot run | server-rendered map, records, tables, evidence and static graph links | graph canvas as sole navigation | no-JS acceptance test |

## Status encoding

Every state uses wording plus shape/pattern; colour is supplementary. Focus and selected states use a separate focus ring and cannot be confused with scientific status. Reduced-motion mode removes transitions without removing feedback.

## Release behaviour

A structurally partial v3 package is not an interface state. It is a build failure. Missing required tables, broken references, invalid applicability, unsafe fields or unknown licence classes block publication before Astro renders pages.
