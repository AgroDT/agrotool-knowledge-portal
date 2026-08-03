# Start the next Codex session here

## Objective

Implement the AgroTool Knowledge Portal from the approved technical
specification. The portal is a separate public product built from a safe,
versioned export of the private AgroTool publication corpus.

The previous session completed requirements and documentation only. It did not
bootstrap Astro, install packages, create an exporter, calculate final research
groups, configure CI or deploy GitHub Pages. Do not report those items as done.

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
git -C ..\w_AgroTool_knowledge tag --points-at 3fb54395bdfb5b8bd1bfbdb22fcffa43d394c831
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

## Verified source baseline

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

## First implementation objective

Start with Stage 1 in `docs/IMPLEMENTATION_PLAN.md`:

1. verify the clean public worktree and approved specification;
2. create a feature branch;
3. pin the current supported Node and package-manager versions;
4. bootstrap the smallest Astro shell with the four locales;
5. add schema/test tooling without importing scientific data;
6. make a bounded commit and report exact checks.

The safe exporter belongs in the private repository and starts only after the
public schemas are implemented and reviewed. Never improvise by copying the
private JSONL files into this repository.

## Definition of a good handoff from the next session

Report:

- exact public and private commits inspected;
- files changed and why;
- commands run and their results;
- which acceptance criteria now pass;
- which stage remains active;
- any scientific or publication boundary that could not be proven.
