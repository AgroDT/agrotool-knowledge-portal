# Instructions for automated contributors

## Required reading order

Before changing the repository, read completely:

1. `CODEX_SESSION_START.md`
2. `docs/TECHNICAL_SPECIFICATION.md`
3. `docs/PROJECT_DECISIONS.md`
4. `docs/SOURCE_CORPUS_BASELINE.md`
5. `docs/PUBLIC_DATA_CONTRACT.md`
6. `docs/RESEARCH_GRAPH_METHOD.md`
7. `docs/PORTAL_ARCHITECTURE.md`
8. `docs/IMPLEMENTATION_PLAN.md`
9. `docs/RELEASE_GOVERNANCE.md`

The technical specification is authoritative for product scope. The public
data contract is authoritative for the private/public boundary. If code and
documentation disagree, stop publication and reconcile the discrepancy.

## Repository boundary

- This repository is public. Treat every committed byte as publicly visible.
- Automated contributors governed by this file may operate only in this local
  checkout and in the GitHub repository
  `https://github.com/AgroDT/agrotool-knowledge-portal`, including its branches,
  pull requests, Actions, Pages, Issues and Releases.
- References to a sibling private checkout, private corpus, GitLab project or
  private pipeline are architectural and provenance context only. They do not
  authorize reading, inspecting, modifying or invoking those systems.
- Do not run commands against a sibling checkout, use GitLab APIs or CLI, push
  or delete GitLab refs, create or close GitLab merge requests, trigger or
  delete GitLab pipelines, or manage private CI variables. An exception
  requires a separate explicit user instruction that names the private system
  and the authorized action in the current task.
- Do not copy raw files, PDFs, full internal evidence cards, local paths,
  credentials, email addresses, private notes, or unapproved fields from the
  sibling private corpus.
- Scientific data enter this repository only as a deterministic release that
  passes the allowlist and release gates in `docs/PUBLIC_DATA_CONTRACT.md`.
- Never make the public GitHub workflow pull from the private corpus. Transfer
  is an external outbound responsibility of the private project. Work in this
  repository may receive and validate an allowlist package or release PR, but
  must not configure or execute the private producer.
- Do not add scheduled harvest, scheduled corpus maintenance, or automatic
  research cycles. CI may run on explicit commits, tags, releases or manual
  dispatches only.

## Scientific integrity

- Preserve relevance, full-text/body status, DOI resolution, access resolution,
  identity status and expert review as separate claims.
- Do not infer scientific contribution, supervision or leadership from author
  order.
- Do not call an algorithmic community a scientific school without the
  evidence and status required by the specification.
- A person may belong to several groups; never force a primary group.
- Preliminary group names are thematic, contain no surnames and must display
  `Рабочая гипотеза` plus their validation status.
- Keep original publication titles unchanged. Translations are separate fields
  with explicit translation status.
- Network centrality is not a measure of scientific quality. Do not create
  researcher leaderboards.
- Profiles may use only information already present in the canonical corpus and
  its included bibliographic records. Do not start an external biography crawl.

## Engineering rules

- Pin dependencies and commit the selected package-manager lockfile.
- Prefer static generation and progressive enhancement. Core catalogues,
  evidence summaries and navigation must work without the interactive graph.
- Target WCAG 2.2 AA. Every graph view needs a keyboard-accessible table/text
  equivalent and a static image alternative.
- Keep data transforms deterministic: stable sorting, fixed/configured random
  seeds, explicit algorithm versions and reproducible hashes.
- Add schemas and tests before accepting a new public field.
- Critical release checks fail closed. Missing translations are warnings; data,
  provenance, licensing, privacy, referential-integrity and reproducibility
  failures block publication.

## Git discipline

- Inspect `git status`, the active branch and remotes before editing.
- Preserve unrelated user changes.
- Use feature branches and bounded commits.
- Do not commit secrets or tokens. GitHub credentials belong in the operating
  system keyring or protected CI secrets.
- Do not publish generated data until its manifest identifies the private source
  commit, schema version, algorithm version, hashes and release version.
