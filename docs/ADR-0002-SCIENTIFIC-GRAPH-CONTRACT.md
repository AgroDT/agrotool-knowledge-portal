# ADR-0002: Scientific graph run contract

- Status: accepted
- Date: 2026-08-03
- Scope: `schemas/v1/graphs.schema.json`

## Decision

Every published person-to-person projection that carries community analysis
stores the complete, machine-readable run grid in `community_analysis`. The
contract records:

- Louvain (`networkx`) and Leiden (`igraph`) assignments;
- seeds `11, 23, 37, 53, 71, 89, 107, 131, 151, 181`;
- resolutions `0.5, 0.75, 1.0, 1.25, 1.5`;
- package versions, modularity and the input SHA-256 for every run;
- the sparse co-assignment matrix and its run count;
- consensus thresholds `0.80` for the core and `0.60` for the algorithmic
  periphery.

The public validator recomputes the co-assignment rates from assignments and
fails closed on missing combinations, duplicate run IDs, drifted inputs,
unexpected implementations or incomplete node assignments. Group-version
`algorithm_run_ids` must resolve to a published run.

## Rationale

Community labels are sensitivity results, not intrinsic facts about people.
Publishing only a final partition would hide seed and resolution instability.
The explicit grid lets a reader reproduce the consensus and keeps network
centrality separate from scientific quality or leadership.

## Versioning

Changing the algorithms, grid, consensus thresholds or assignment semantics
requires a new `analysis_version` and a documented calibration decision. The
initial values above are enforced for version 1.

## Alternatives rejected

- Storing run metadata inside free-form `filters`: insufficiently typed and not
  fail-closed.
- Publishing only the consensus partition: not independently reproducible.
- Inferring scientific schools directly from algorithmic communities: violates
  the evidence model; these remain `algorithmic_candidate` working hypotheses.
