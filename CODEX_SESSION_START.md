# Start the next Codex session here

## Objective

Maintain and release the AgroTool Knowledge Portal from the approved technical
specification. The portal is a separate public product built from a safe,
versioned export of the private AgroTool publication corpus.

The initial Astro portal, schemas, validators, private exporter, research graph,
four-locale UX, static alternatives and fail-closed CI are implemented. Verify
the live branch, `public/data/current.json`, release manifest, dated
reproducibility report and remote CI before making current-state claims.

## Repositories

Public portal checkout (this repository):

```text
.
```

Expected private corpus checkout, as a sibling directory:

```text
../w_AgroTool_knowledge
```

Public remote:

```text
https://github.com/AgroDT/agrotool-knowledge-portal
```

The private repository is the only canonical source of scientific data. The
public repository owns the site code, public documentation and validated
release payloads.

## First commands

Run these read-only checks before taking implementation actions:

```powershell
git status --short --branch
git remote -v
git log -5 --oneline --decorate
Test-Path ..\w_AgroTool_knowledge\.git
git -C ..\w_AgroTool_knowledge status --short --branch
git -C ..\w_AgroTool_knowledge rev-parse HEAD
git -C ..\w_AgroTool_knowledge tag --points-at HEAD
```

If GitHub CLI is not yet visible through `PATH`, the verified installation in
the preparation environment was:

```powershell
& 'C:\Program Files\GitHub CLI\gh.exe' auth status
& 'C:\Program Files\GitHub CLI\gh.exe' repo view AgroDT/agrotool-knowledge-portal
```

Never print or store the token returned by a credential helper.

## Required reading

Read every file listed in `AGENTS.md` before implementing. The key rules are:

- finish and respect the technical specification before coding;
- default public graph is verified identities in A+B;
- C and D remain available through explicit filters;
- scientific groups are dynamic, overlapping and evidence-bound;
- provisional identities are opt-in; unresolved identities are private;
- no raw/full-text/internal evidence material enters the public repository;
- no public workflow receives credentials for the private repository;
- no external analytics and no researcher rankings;
- Russian is primary; `en`, `es` and `zh-Hans` are supported;
- original publication titles are not machine-translated in place.

## Dated source baseline and current release source

The live private checkout inspected during specification preparation was:

- branch: `corpus-finalization-v1`;
- HEAD: `a9641c76ab8261747f9dd347bd27eb59cc288515`;
- release tag: `corpus-finalization-20260802`;
- release commit: `3fb54395bdfb5b8bd1bfbdb22fcffa43d394c831`;
- 1 222 works, 1 176 included and 46 requiring expert review;
- 812 persons: 545 verified, 263 provisional and 4 unresolved;
- 1 336 sources, 1 728 evidence cards and 816 work relations;
- 105 included A works and 326 included B works;
- verified A+B coauthorship projection: 164 persons and 783 unique pairs.

Treat these as a dated baseline. Recompute and record a new baseline if the
private HEAD changes.

The first stable public package was rebuilt from private commit
`254a2a3bd7a23720fda793d93bf7501e0c6e027b`, tagged locally as
`portal-source-v1.0.0-20260803-final`. Confirm the tag and remote state live;
do not infer publication from this handoff file.

## Current release objective

Before changing or publishing a release:

1. verify both worktrees, branches, remotes and exact commits;
2. run the private deterministic exporter and independent public validator;
3. keep portal/infrastructure commits before the immutable payload commit;
4. create payload commit A, then metadata-only commit B with A in `release.json`;
5. run clean Windows and Linux checks, accessibility review and audits;
6. require the stable Git tag to point to B and match `current.json`.

The safe exporter remains in the private repository. Never improvise by copying
private JSONL files into this repository or weakening a release gate.

## Definition of a good handoff from the next session

Report:

- exact public and private commits inspected;
- files changed and why;
- commands run and their results;
- which acceptance criteria now pass;
- the release/tag/Pages state that remains active;
- any scientific or publication boundary that could not be proven.
