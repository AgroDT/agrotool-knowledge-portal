# Maintained responsive, empty/error and no-JavaScript wireframes

Updated: 2026-08-11 for `portal-ui-v3.1.0-beta.1`. These notes supersede the
full-list evidence behavior shown by the historical standalone prototype.

## Desktop 1440 × 900

```text
┌ brand ─ primary nav ─ locale ─ data stable / UI beta ┐
├ title + scope + limitation                            ┤
├ primary task: search or five question cards           ┤
├ bounded result/overview                               ┤
├ paginated registry or compact component/cluster cards ┤
└ provenance / correction / footer                      ┘
```

- the task title and its first control are in the first viewport;
- skip link reaches `main`, then the primary control is at most three Tabs away;
- home shows five questions before expert tools;
- component detail uses a two-column four-line ledger;
- evidence shows search and prepared questions before the ten-row SSR page;
- community shows 30 verified-person cards and server pagination;
- graph index shows human cluster cards; a projection ID is secondary metadata;
- graph workbench uses filters / canvas / inspector only on a detail route.

## Mobile 390 × 844 and 320px reflow

```text
┌ brand ─ Menu ▾ ┐
├ data / UI strip├
├ H1 + scope     ┤
├ primary action ┤
├ one-column rows├
└ local table ↔  ┘
```

- primary navigation and locale choices live in one native disclosure;
- collapsed header does not consume the first viewport with every link;
- question cards, component states, community cards and gaps use one column;
- each scientific line repeats its text label and status;
- wide tables scroll only inside a labelled region;
- evidence IDs and hashes wrap; touch targets remain at least 44 CSS pixels;
- 320px is the 400% reflow contract and 640px the 200% zoom equivalent;
- opening the menu retains focus visibility and does not shift scientific status.

## Empty and error states

```text
label: 0 issue_snapshots
heading: no records in this immutable snapshot
scope: allowlisted repositories / release / capture boundary
next: inspect gap candidates or provenance
```

- zero Issue snapshots and zero archived gaps have different explanations;
- `no_answer`, `partial` and `ambiguous` keep the query and evidence boundary;
- a shard/chunk load error preserves SSR content and prepared routes;
- an invalid URL uses a safe default with notice or the portal 404;
- missing version context displays `unknown` plus the complete source ledger;
- resolver-invalid input never becomes a screen: the build fails closed;
- missing algorithm-run parameters display a limitation, not estimated values.

## No JavaScript

- the native mobile disclosure, ordinary links and server pagination work;
- all component views exist in document order; enhancement hides non-selected
  views after load;
- evidence exposes the first SSR registry page and all five prepared question
  routes. Arbitrary free-text search is explicitly an enhancement, not claimed
  as a static-server capability;
- single-facet work routes and paginated catalogues remain navigable;
- component, role, membership, Issue and gap records are plain HTML;
- graph cluster cards, paginated tables, text summaries and static SVG/PNG/
  GraphML remain accessible if the interactive island never loads.

## Budget annotation

Catalogue/home routes must remain within 250/80 KiB raw/gzip HTML, 2,000 DOM
nodes, 80 focusables, 50 initial rows and 12 viewports. Detail/graph routes use
500/150 KiB, 3,500 DOM nodes, 120 focusables, 100 initial rows and 24 viewports.
The same measurements run for RU/EN/ES/ZH and fail the release when exceeded.
