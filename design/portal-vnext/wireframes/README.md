# Responsive and no-JavaScript wireframe notes

## Desktop

- compact header and immutable release strip;
- large editorial introduction with synthetic/production boundary adjacent;
- five question rows before the component map;
- 3–5 component overview in one bounded grid;
- component detail uses a two-column four-line ledger;
- expert graph expands to a three-area workbench only on its own route.

## Tablet

- introductory disclosure moves below the title;
- map becomes two columns;
- detail and open-work sections remain two columns while space permits;
- graph inspector moves below filters/canvas according to the existing workbench breakpoints.

## Mobile and 400% reflow

- one content column and no page-level horizontal overflow;
- each line state repeats its textual name and status;
- tables scroll only inside their labelled region;
- evidence IDs and hashes wrap without clipping;
- interactive targets remain at least 44 CSS pixels;
- headings scale down without losing the editorial hierarchy.

## No JavaScript

- all component views are present in document order; JavaScript only hides non-selected views after enhancement;
- all evidence entries and publication links remain visible; JavaScript only filters them;
- component, role, Issue and gap records are ordinary HTML links and lists;
- graph data remain accessible as table, text and static SVG/PNG even if Cytoscape never loads.
