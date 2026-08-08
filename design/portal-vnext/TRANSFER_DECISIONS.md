# Open Design to Astro transfer decisions

Date: 2026-08-07

## Tool path

The Open Design MCP transport returned `Transport closed`. The work continued through the installed Open Design desktop application using its frontend-design workflow. The run read only this public checkout and the existing Open Design project; it did not inspect a sibling checkout, GitLab or an external model repository.

The desktop output is committed here as an auditable design reference. Open Design is not installed in CI and is not called by the portal at build or runtime.

## Adopted decisions

| Open Design recommendation | Astro implementation |
|---|---|
| retain calm scientific editorial tokens | existing `src/styles/global.css` tokens retained and extended |
| question-led home before expert tools | `VNextHome.astro` renders the five D-30 routes |
| stable component map with named views | `VNextComponentMap.astro` plus `component_view` URL state |
| four-line ledger without a score | component index/detail pages and `componentLineStates()` |
| explicit unknown/conflict/last-known grammar | text, border pattern and glyph in the component profile |
| extractive evidence search | server-rendered evidence list with small client-side filter |
| original title before translation | publication section links to unchanged work records |
| roles and multiple memberships without leader inference | community page and v3 role assertions |
| immutable Issue snapshots and typed gap candidates | open-work page with lifecycle archive |
| expert graph as a separate progressive tool | existing Cytoscape island retained only under `/graphs/` |
| graph table/text/static parity | existing graph equivalents reused with v3 fixture paths |

## Deliberate differences

- The Open Design prototype uses a wide matrix for its component overview. The maintained first vertical slice uses a responsive hierarchy plus a four-line ledger on detail pages; this gives a clearer no-JavaScript reading order and avoids making sparse unknown states look like a scorecard.
- The prototype names its graph asset `expert-graph`; the repository retains the existing `/graphs/` route and projection contract to avoid an unnecessary v2 URL migration.
- Prototype interactions are illustrative. Maintained scripts are page-scoped, URL-addressable and covered by Playwright; scientific computation remains build-time only.
- Open Design synthetic labels are not copied into production data. The Astro slice reads the validated fixture by stable ID.

## Production boundary

The design influenced hierarchy, typography, state grammar and interaction density. It did not select the real component ontology or resolve scientific conflicts. Those decisions require a complete allowlisted v3 package and the production gates in the [implementation plan](../../docs/PORTAL_VNEXT_IMPLEMENTATION_PLAN_20260807.md).
