# ADR-0001: Portal bootstrap

Status: accepted on 2026-08-03.

## Decision

- Node 24.18.0 LTS and npm 11.18.0 are the pinned runtime and package manager.
- Astro 7.1.4 generates a static site for the project Pages base path
  `/agrotool-knowledge-portal`.
- The committed lockfile is `package-lock.json`.
- Every locale, including Russian, uses an explicit URL prefix.
- The shell uses Astro components and TypeScript without a client UI framework.
- Cytoscape.js is deferred until the interactive graph stage.

## Consequences

The initial site remains small, works without client JavaScript and contains no
private scientific data. Dependency upgrades require a separate review and
lockfile diff. Locale navigation and internal URLs must use the configured base
path rather than root-relative literals.
