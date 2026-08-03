# GraphML mapping v1

Each prepared graph projection has one GraphML file with the same base name.
The graph ID equals `graph_projection_id`; node and edge IDs equal the JSON
projection IDs.

Every attribute has an explicit GraphML `<key>` definition. Version 1 requires
at least node `label` and edge `relation_type` and `weight`. Evidence is linked
by stable IDs rather than embedded long text. Node/edge ID sets and counts must
match JSON exactly.

GraphML is a transport view. Projection filters, algorithm versions, input
hashes and deterministic layout coordinates remain authoritative in JSON.
