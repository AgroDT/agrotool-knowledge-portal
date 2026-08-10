# Open Design to Astro transfer decisions

Updated: 2026-08-11
Applies to: `portal-ui-v3.1.0-beta.1` maintained implementation

## Tool and evidence boundary

The original 2026-08-07 Open Design desktop run produced the standalone
synthetic prototype in this directory. Open Design is a design-time tool only:
it is not installed in CI, called at build/runtime, or connected to GitLab, a
private corpus, an external tracker or a database.

The prototype remains evidence of the interaction direction, not an alternate
application. The table below is the maintained transfer record after the
2026-08-10 audit. Production behavior is verified in Astro/Playwright and the
public release contracts.

## Maintained transfer decisions

| Design intent | Maintained Astro implementation | No-JS / failure behavior |
|---|---|---|
| calm scientific editorial identity | shared tokens in `src/styles/global.css`; IDs use mono only as secondary metadata | normal semantic HTML remains readable |
| question-led entry | five D-30 cards on home and five static `/[lang]/evidence/questions/*/` routes | all five prepared answers work without JS |
| compact mobile first viewport | native header disclosure; nav and locale choices are collapsed at narrow widths | `details/summary` works natively without JS |
| stable components in several views | `VNextComponentMap.astro` plus allowlisted `component_view` URL state | all named views are present in document order |
| four independent state lines | build-time resolver v2 and release-scoped `component-state-resolutions.json` | missing context is `unknown`; invalid unlinked state blocks artifact generation |
| explicit unknown/conflict/last-known grammar | wording, glyph, border/pattern and complete event ledger | status is never encoded by color alone |
| claim-first evidence discovery | search and prepared questions precede the registry; visible summaries; deterministic locale shards | first registry page plus five prepared routes; arbitrary free-text search requires enhancement |
| one search implementation | `/search/` redirects query state to canonical `/evidence/`; both use the same artifacts | canonical prepared routes remain navigable |
| original title before translation | original work title is unchanged; translation and `fallback_ru` status are separate | `lang` remains programmatically exposed |
| verified community by default | 30 verified people per page; provisional identities are an explicit opt-in catalogue | server pagination and ordinary detail links |
| evidenced roles and multiple memberships | person, group and group-version pages show roles, all memberships, limitations and source IDs without a primary group | absent roles/memberships have explicit states |
| reproducible group hypotheses | group-version pages resolve allowlisted run IDs to algorithms, seeds, resolutions, thresholds, package version and input hash | absent run parameters are stated; never reconstructed |
| immutable Issues vs deterministic gaps | distinct sections, capture/scope wording, lifecycle archive and explicit zero state | zero records do not imply no external work |
| cluster-first expert graph | cluster manifest and human-readable cards are the default; addressable chunks load on demand | cluster summaries and technical projection links remain ordinary HTML |
| graph equivalence | graph inspector, URL, paginated tables, text, SVG, PNG and GraphML share stable IDs | canvas/island is never the only navigation path |
| bounded real routes | fail-closed budgets measure HTML, DOM, focusables, initial rows, page height, JS and artifact gzip sizes across four locales | a budget failure blocks release |

## Deliberate differences from the historical prototype

- The prototype’s wide component matrix became a responsive hierarchy plus
  four-line detail ledger. This preserves a clear reading order for sparse
  `unknown` states.
- The prototype’s in-page full evidence list was rejected after the audit. The
  maintained registry is paginated; deterministic shards power enhanced search,
  and five prepared question routes provide the bounded no-JS contract.
- The old projection-first graph index is retained only for compatible deep
  links. The maintained entry is cluster-first; raw projection IDs do not serve
  as primary headings.
- Synthetic labels and identities never enter production records. Human labels
  translate approved enum semantics while raw stable IDs remain auditable.
- Scientific computation is build-time only. Browser islands select, filter and
  navigate already-published records; they do not resolve scientific state or
  recompute communities.

## Acceptance boundary

Automated checks cover contracts, resolver counterexamples, determinism,
rendered-route budgets, keyboard behavior, axe and responsive/no-JS contracts.
They do not replace the signed, dated D-48/D-49 owner review of all five flows on
the exact Pages commit. Until that review passes, the UI channel remains
`beta / not_accepted`, independently of the stable data package.
