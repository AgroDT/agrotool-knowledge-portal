# vNext user flows

These flows operationalize decision D-30 from the [product interview](../../docs/PORTAL_PRODUCT_INTERVIEW_20260807.md). Each flow must work from an immutable public snapshot, must keep evidence status visible and must retain a usable server-rendered route without the interactive graph.

## Flow 1 — development history

Question: «Как развивался AgroTool и какие подтверждённые этапы изменили модель?»

1. Enter from the first question on home.
2. Open the prepared `/[lang]/evidence/questions/history/` route and continue
   to the historical-stage catalogue.
3. See exact period, date precision, validation status and `Рабочая гипотеза` where applicable.
4. Follow links to component, work, group version and evidence records.
5. Inspect the evidence summary and public source locator.
6. Return through stable URLs without losing the selected locale.

Acceptance:

- a stage is not shown without its status and time boundary;
- a named stage never replaces the exact period;
- algorithmic community output is not called a scientific school;
- an absent stage produces an explicit no-answer state, not an invented history.

## Flow 2 — current component state

Question: «Каково текущее состояние выбранного компонента: что реализовано, протестировано, научно проверено и валидировано?»

1. Enter the configured overview component view.
2. Switch to another named/versioned view if needed.
3. Select one stable component.
4. Compare four independent lines: scientific model, software, data and validation.
5. For each line inspect applicability, event date, observed date, evidence class and source.
6. If evidence conflicts, inspect both records; if none applies, see `unknown` and the non-negative disclaimer.

Acceptance:

- there is no combined maturity score;
- a software release changes only the software line;
- `last_known` includes a date and does not guarantee currency;
- conflicts are not silently resolved by taking the latest date across incomparable evidence classes;
- an invalid component ID returns the portal 404 route with navigation, not an empty component.

## Flow 3 — method and publication evidence

Question: «Какие методы используются для выбранной задачи и какие конкретные публикации это подтверждают?»

1. Open evidence search from home or a component record.
2. Search by phrase, stable ID, claim type, component or source on canonical
   `/[lang]/evidence/`; `/search/` preserves the query and redirects here.
3. Read an extractive result with subject, object, source ID, locator and checked date.
4. Open the associated work record.
5. Compare the unchanged original title with a separately labelled translation and translation status.
6. Follow the public source URL or report a correction.

Acceptance:

- search does not generate a new scientific answer;
- partial and ambiguous results say what matched;
- a no-answer result proposes filters, the paginated registry or another
  prepared question without filling the gap;
- a Russian fallback is marked `fallback_ru` and never styled as approved;
- metadata-only and body-verified records remain distinguishable.

## Flow 4 — evidenced contribution and groups

Question: «Кто внёс подтверждённый вклад в выбранный компонент и с какими группами или сообществами он связан?»

1. Open a component’s role assertions or the community section.
2. See only verified identities in the default view.
3. Distinguish bibliographic authorship, scientific contribution, software development and other role types.
4. Inspect the role’s component, work, period, version applicability and evidence.
5. See all group memberships without a forced primary group.
6. Open a group version and review its hypothesis/validation wording,
   algorithm run coverage, algorithms, implementation/package, seeds,
   resolutions, thresholds and input fingerprint.

Acceptance:

- author order, centrality and membership do not create leadership claims;
- provisional identities are excluded by default and remain available only with a warning;
- no external biography or contact crawl is present;
- several memberships are both visually and textually represented.
- a missing run ledger produces an explicit limitation and never reconstructed
  algorithm parameters.

## Flow 5 — open directions and participation context

Question: «Какие направления и открытые работы существуют сейчас и как перейти к участию?»

1. Enter the open-work section.
2. Separate immutable Issue snapshots from deterministic gap candidates.
3. Read Issue repository, number, state, `captured_at`, labels and component links.
4. Read gap type, affected line, rule/version, input release/hash and limitation.
5. Open the component context or the source Issue.
6. Review lifecycle history for rejected, resolved, superseded or archived candidates.

Acceptance:

- an open Issue is not labelled ready, easy or suitable for a newcomer;
- a gap candidate is not stated as a proven scientific gap;
- archived candidates remain visible with reason, date and replacement link;
- stale snapshots display their capture time;
- no live GitHub credential or GitHub App is required by the public portal.

## Cross-flow expert graph

The graph is an optional expert route available from every major section. Its
index is cluster-first and loads addressable detail chunks on demand; projection
IDs remain secondary compatibility fields. A+B and verified identities are the
default. C/D, provisional identities and peripheral nodes require explicit
opt-in. URL state, selected-node inspector, paginated accessible tables, text
summary and static SVG/PNG/GraphML must share the same stable IDs.

## Cross-flow acceptance boundary

Automated contracts demonstrate that each route exists and satisfies its
technical/accessibility budget. Stable UI classification additionally requires
the dated D-48/D-49 owner review on the exact deployed commit at desktop and
390px mobile, including comprehension, task completion, evidence navigation,
URL/locale retention and the no-JS equivalent.
