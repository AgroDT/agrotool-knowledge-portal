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

Public remote:

```text
https://github.com/AgroDT/agrotool-knowledge-portal
```

The private repository is the only canonical source of scientific data. The
public repository owns the site code, public documentation and validated
release payloads.

## Execution boundary

Work from this handoff is authorized only in this checkout and in the GitHub
repository above. A sibling private checkout, GitLab project and private
pipeline are out of scope even when they are present locally or referenced in
the documentation. Do not inspect them, run `git -C` against them, call GitLab
APIs/CLI, change refs or merge requests, run pipelines, or manage private
credentials. Those references describe provenance and an external producer
contract; they are not operational instructions.

Any exception requires a new, explicit user instruction that names the private
system and the exact action. General permission to maintain or publish this
GitHub repository is not such an exception.

## First commands

Run these read-only checks before taking implementation actions:

```powershell
git status --short --branch
git remote -v
git log -5 --oneline --decorate
git rev-parse HEAD
git ls-remote origin refs/heads/main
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
- do not access or operate the private repository or GitLab from this scope;
- no external analytics and no researcher rankings;
- Russian is primary; `en`, `es` and `zh-Hans` are supported;
- original publication titles are not machine-translated in place.

## Dated provenance baseline and current release source

The documentation records this historical baseline from specification
preparation:

- branch: `corpus-finalization-v1`;
- HEAD: `a9641c76ab8261747f9dd347bd27eb59cc288515`;
- release tag: `corpus-finalization-20260802`;
- release commit: `3fb54395bdfb5b8bd1bfbdb22fcffa43d394c831`;
- 1 222 works, 1 176 included and 46 requiring expert review;
- 812 persons: 545 verified, 263 provisional and 4 unresolved;
- 1 336 sources, 1 728 evidence cards and 816 work relations;
- 105 included A works and 326 included B works;
- verified A+B coauthorship projection: 164 persons and 783 unique pairs.

Treat these as a dated, immutable provenance statement. Do not inspect the
private checkout to refresh it from a public-repository task. A newly approved
public package must carry its own source commit and release metadata.

The first stable public package was rebuilt from private commit
`254a2a3bd7a23720fda793d93bf7501e0c6e027b`. This identifier is provenance
recorded by the public release; do not use it as authorization to inspect or
modify the private repository. Confirm public publication from GitHub state,
the public manifest and the stable public tag.

The current v2 acceptance evidence is recorded in
`docs/REPRODUCIBILITY_REPORT_20260807.md`. Treat it as a dated report and verify
drift-prone GitHub and Pages state live before repeating its conclusions.

## Current release objective

Before changing or publishing a release:

1. verify this public worktree, its GitHub remote and exact public commits;
2. validate any external allowlist package or build a public-only derived
   release exclusively from an immutable published public release;
3. keep portal/infrastructure commits before the immutable payload commit;
4. create payload commit A, then metadata-only commit B with A in `release.json`;
5. run clean Windows and Linux checks, accessibility review and audits;
6. require the stable Git tag to point to B and match `current.json`.

The canonical exporter is an external producer outside this execution scope.
For representation-only changes use `npm run release:derive`; it reads only the
immutable public release recorded in the script. Never improvise by copying
private JSONL files into this repository, accessing the private checkout, or
weakening a release gate. GitHub Apps and manual outbound are not part of the
public release process.

## Definition of a good handoff from the next session

Report:

- exact public commit and GitHub refs inspected;
- the source commit recorded in the public manifest, explicitly identified as
  provenance rather than a live private inspection;
- files changed and why;
- commands run and their results;
- which acceptance criteria now pass;
- the release/tag/Pages state that remains active;
- any scientific or publication boundary that could not be proven.
