# AgroTool Knowledge Portal vNext — design handoff

Status: validated design handoff for the synthetic v3 vertical slice. It is not a production data release.

This directory records the UI/UX work for the iteration «Карта и доказательства». Open Design is a design-time tool only: the Astro portal has no Open Design runtime dependency, external tracker, database or private-data connection.

## Start here

1. [Product brief](../../docs/PORTAL_VNEXT_PRODUCT_BRIEF.md)
2. [Detailed implementation plan](../../docs/PORTAL_VNEXT_IMPLEMENTATION_PLAN_20260807.md)
3. [ADR-0004](../../docs/ADR-0004-PORTAL-VNEXT-KNOWLEDGE-MODEL.md)
4. [Requirements traceability](../../docs/PORTAL_VNEXT_REQUIREMENTS_TRACEABILITY.md)
5. [Interview decisions D-01—D-65](../../docs/PORTAL_PRODUCT_INTERVIEW_20260807.md)
6. [Critical interview review](../../docs/PORTAL_INTERVIEW_CRITIQUE_20260807.md)
7. [User flows](USER_FLOWS_VNEXT.md)
8. [State matrix](STATE_MATRIX.md)
9. [Transfer decisions](TRANSFER_DECISIONS.md)

## Open Design artifacts

- `prototype/agrotool-knowledge-portal-vnext.html` — standalone high-fidelity prototype with synthetic records;
- `ui-spec/DESIGN-vnext.md` — tokens, status grammar, responsive rules and Astro transfer notes;
- `ui-spec/brand-spec-vnext.md` — continuity with the approved calm scientific editorial identity;
- `ui-spec/OPEN_DESIGN_USER_FLOWS_VNEXT.md` — nine interaction flows produced and checked in Open Design;
- `assets/agrotool-vnext-component-map.svg` — standalone component-map alternative;
- `assets/agrotool-vnext-expert-graph-static.svg` and `.png` — graph static alternatives;
- `prototype/prototype-vnext-render.png` — visual reference captured by Open Design.

Generated artifacts are design references, not an alternate application implementation. The maintained UI is under `src/`; the deterministic v3 contract fixture is under `tests/fixtures/public-release/0.0.0-synthetic-v3+20260807/`.

The long PNG is a stitched Open Design export. Repeated sticky headers in that
image are an export artifact, not the browser layout. The `SYN-*` entities in
the standalone graph alternative are deliberately fictional design examples;
they are not fixture or production records and must not enter a release package.

## Product invariants represented in the design

- a new reader starts from five research questions and a 3–5 component map;
- stable component entities can appear in several named, versioned views;
- `scientific_model`, `software`, `data` and `validation` remain independent;
- missing evidence renders `unknown`, never a negative scientific claim;
- applicable conflicts remain visible side by side;
- original publication titles and translations remain separate;
- roles and multiple group memberships require evidence and do not imply leadership;
- Issue snapshots and gap candidates do not imply readiness or newcomer suitability;
- the expert graph is separate from the primary route and always has table, text, SVG and PNG equivalents;
- every synthetic screen says that it does not describe the real AgroTool.

## Validation boundary

The prototype and synthetic Astro slice can establish interaction, accessibility and contract behaviour. They cannot establish the real component structure or current scientific state. Production v3 remains fail-closed until a non-synthetic allowlisted package passes the gates in the [release governance](../../docs/RELEASE_GOVERNANCE.md).
