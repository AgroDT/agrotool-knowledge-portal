import type { Core } from "cytoscape";

type GraphNode = {
  id: string;
  label: string;
  entity_type: string;
  group_version_ids: string[];
  core_group_version_ids?: string[];
  peripheral_group_version_ids?: string[];
  position: { x: number; y: number };
};

type GraphEdge = {
  id: string;
  source: string;
  target: string;
  relation_type: string;
  weight?: number;
  work_ids: string[];
};

type GraphData = { nodes: GraphNode[]; edges: GraphEdge[] };

type ProjectionDescriptor = {
  graph_projection_id: string;
  mode: string;
  layers: string[];
  identity_statuses: string[];
  period: { from: number | null; to: number | null };
};

type FacetRecord = {
  groups: string[];
  groupStatuses: string[];
  membershipStatuses: string[];
  topics: string[];
  organizations: string[];
  evidence: string[];
  works: string[];
  years: number[];
};

type FacetBundle = {
  nodes: Record<string, FacetRecord>;
  edgeEvidence: Record<string, string[]>;
  workYears: Record<string, number>;
};

type FilterResult = {
  nodeIds: Set<string>;
  edgeIds: Set<string>;
};

const listParameters = [
  "group",
  "group_status",
  "membership_status",
  "topics",
  "relation_types",
  "organizations",
  "evidence",
  "works",
  "selected",
] as const;

function values(params: URLSearchParams, name: string): Set<string> {
  return new Set(
    params
      .getAll(name)
      .flatMap((value) => value.split(","))
      .map((value) => value.trim())
      .filter(Boolean),
  );
}

function intersects(selected: Set<string>, available: string[]): boolean {
  return selected.size === 0 || available.some((value) => selected.has(value));
}

function numeric(params: URLSearchParams, name: string): number | null {
  const raw = params.get(name);
  if (!raw) return null;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

function sorted(valuesToSort: Iterable<string>): string[] {
  return [...new Set(valuesToSort)].sort((left, right) =>
    left.localeCompare(right, "en"),
  );
}

function setList(
  params: URLSearchParams,
  name: string,
  selected: Iterable<string>,
): void {
  params.delete(name);
  const normalized = sorted(selected);
  if (normalized.length > 0) params.set(name, normalized.join(","));
}

function downloadBlob(name: string, content: Blob | string): void {
  const blob = typeof content === "string" ? new Blob([content]) : content;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

for (const island of document.querySelectorAll<HTMLElement>(
  "[data-graph-island]",
)) {
  const projections = JSON.parse(
    island.dataset.projectionCatalog ?? "[]",
  ) as ProjectionDescriptor[];
  const facets = JSON.parse(island.dataset.graphFacets ?? "{}") as FacetBundle;
  const currentProjection = projections.find(
    (item) => item.graph_projection_id === island.dataset.currentProjection,
  );
  if (!currentProjection) continue;

  const query = new URLSearchParams(window.location.search);
  const form = island.querySelector<HTMLFormElement>("[data-graph-controls]");
  const rows = [
    ...island.querySelectorAll<HTMLTableRowElement>("[data-node-row]"),
  ];
  const selectionInputs = [
    ...island.querySelectorAll<HTMLInputElement>("[data-node-selection]"),
  ];
  const filterSummary = island.querySelector<HTMLElement>(
    "[data-filter-summary]",
  );
  const membershipSummary = island.querySelector<HTMLElement>(
    "[data-membership-summary]",
  );
  const peripheralToggle = island.querySelector<HTMLInputElement>(
    "[data-peripheral-toggle]",
  );
  const button = island.querySelector<HTMLButtonElement>(".load-graph");
  const view = island.querySelector<HTMLElement>(".graph-view");
  const exportActions = island.querySelector<HTMLElement>(
    "[data-graph-export-actions]",
  );
  let graphData: GraphData | null = null;
  let graphPromise: Promise<GraphData> | null = null;
  let cy: Core | null = null;
  let filterResult: FilterResult = {
    nodeIds: new Set(rows.map((row) => row.dataset.nodeId ?? "")),
    edgeIds: new Set(),
  };

  const loadGraphData = (): Promise<GraphData> => {
    if (!graphPromise) {
      graphPromise = fetch(island.dataset.graphUrl ?? "")
        .then((response) => {
          if (!response.ok) throw new Error(`Graph HTTP ${response.status}`);
          return response.json() as Promise<GraphData>;
        })
        .then((loaded) => {
          graphData = loaded;
          return loaded;
        });
    }
    return graphPromise;
  };

  const findProjection = (params: URLSearchParams): ProjectionDescriptor => {
    const mode = params.get("mode") ?? currentProjection.mode;
    const layers = sorted(
      (params.get("layers") ?? currentProjection.layers.join(","))
        .split(",")
        .filter(Boolean),
    ).join(",");
    const identities = sorted(
      (params.get("identity") ?? currentProjection.identity_statuses.join(","))
        .split(",")
        .filter(Boolean),
    ).join(",");
    const matching = projections.filter(
      (item) =>
        item.mode === mode &&
        sorted(item.layers).join(",") === layers &&
        sorted(item.identity_statuses).join(",") === identities &&
        !item.graph_projection_id.endsWith("_MAX9"),
    );
    const from = numeric(params, "from");
    const to = numeric(params, "to");
    const stage = params.get("stage") ?? "all";
    if (stage !== "custom" && from !== null && to !== null) {
      const exact = matching.find(
        (item) => item.period.from === from && item.period.to === to,
      );
      if (exact) return exact;
    }
    return (
      matching.find((item) => item.graph_projection_id.includes("_ALL")) ??
      currentProjection
    );
  };

  const currentIdentity = currentProjection.identity_statuses.join(",");
  const canonical = {
    locale: document.documentElement.lang,
    mode: currentProjection.mode,
    layers: currentProjection.layers.join(","),
    identity: currentIdentity,
    stage: currentProjection.graph_projection_id.includes("_ALL")
      ? "all"
      : `${currentProjection.period.from}-${currentProjection.period.to}`,
    from: String(currentProjection.period.from ?? ""),
    to: String(currentProjection.period.to ?? ""),
  };
  for (const [name, value] of Object.entries(canonical)) {
    if (!query.has(name) && value) query.set(name, value);
  }

  const requestedProjection = findProjection(query);
  if (
    requestedProjection.graph_projection_id !==
    currentProjection.graph_projection_id
  ) {
    const destination = new URL(window.location.href);
    destination.pathname = `${island.dataset.graphRoot}${requestedProjection.graph_projection_id}/`;
    destination.search = query.toString();
    window.location.replace(destination);
    continue;
  }
  window.history.replaceState(null, "", `?${query.toString()}`);

  if (form) {
    for (const name of ["mode", "layers", "identity", "stage", "from", "to"]) {
      const control = form.elements.namedItem(name);
      if (
        control instanceof HTMLInputElement ||
        control instanceof HTMLSelectElement
      ) {
        const value = query.get(name);
        if (value !== null) control.value = value;
      }
    }
    for (const name of listParameters) {
      const selected = values(query, name);
      const control = form.elements.namedItem(name);
      if (control instanceof HTMLSelectElement) {
        for (const option of control.options) {
          option.selected = selected.has(option.value);
        }
      } else if (control instanceof HTMLInputElement && name === "works") {
        control.value = sorted(selected).join(",");
      }
    }
  }

  const includePeripheral = query.get("include_peripheral") === "1";
  if (peripheralToggle) peripheralToggle.checked = includePeripheral;
  for (const value of island.querySelectorAll<HTMLElement>(
    "[data-peripheral-memberships]",
  )) {
    value.hidden = !includePeripheral;
  }
  if (membershipSummary) {
    membershipSummary.textContent = includePeripheral
      ? (island.dataset.corePeripheralLabel ?? "")
      : (island.dataset.coreLabel ?? "");
  }

  const selectedIds = values(query, "selected");
  const syncSelectionInputs = (): void => {
    for (const input of selectionInputs) {
      input.checked = selectedIds.has(input.value);
    }
  };
  syncSelectionInputs();

  const updateSummary = (): void => {
    if (!filterSummary) return;
    filterSummary.textContent = `${filterResult.nodeIds.size} ${island.dataset.visibleNodesLabel}; ${filterResult.edgeIds.size} ${island.dataset.visibleEdgesLabel}; ${selectedIds.size} ${island.dataset.selectedNodesLabel}.`;
  };

  const applyFilters = (loadedGraph: GraphData | null): void => {
    const groups = values(query, "group");
    const groupStatuses = values(query, "group_status");
    const membershipStatuses = values(query, "membership_status");
    const topics = values(query, "topics");
    const organizations = values(query, "organizations");
    const evidence = values(query, "evidence");
    const works = values(query, "works");
    const relationTypes = values(query, "relation_types");
    const from = numeric(query, "from");
    const to = numeric(query, "to");
    const periodConstraint =
      from !== currentProjection.period.from ||
      to !== currentProjection.period.to;
    const nodeIds = new Set<string>();

    for (const row of rows) {
      const nodeId = row.dataset.nodeId ?? "";
      const node = facets.nodes[nodeId];
      if (!node) continue;
      const inPeriod =
        node.years.length === 0 ||
        node.years.some(
          (year) =>
            (from === null || year >= from) && (to === null || year <= to),
        );
      const matches =
        inPeriod &&
        intersects(groups, node.groups) &&
        intersects(groupStatuses, node.groupStatuses) &&
        intersects(membershipStatuses, node.membershipStatuses) &&
        intersects(topics, node.topics) &&
        intersects(organizations, node.organizations) &&
        intersects(evidence, node.evidence) &&
        intersects(works, node.works);
      row.hidden = !matches;
      if (matches) nodeIds.add(nodeId);
    }

    const edgeIds = new Set<string>();
    if (loadedGraph) {
      for (const edge of loadedGraph.edges) {
        const edgeYears = edge.work_ids
          .map((workId) => facets.workYears[workId])
          .filter((year): year is number => typeof year === "number");
        const inPeriod =
          edgeYears.length === 0 ||
          edgeYears.some(
            (year) =>
              (from === null || year >= from) && (to === null || year <= to),
          );
        if (
          nodeIds.has(edge.source) &&
          nodeIds.has(edge.target) &&
          inPeriod &&
          intersects(relationTypes, [edge.relation_type]) &&
          intersects(works, edge.work_ids) &&
          intersects(evidence, facets.edgeEvidence[edge.id] ?? [])
        ) {
          edgeIds.add(edge.id);
        }
      }
      if (
        relationTypes.size > 0 ||
        works.size > 0 ||
        evidence.size > 0 ||
        periodConstraint
      ) {
        const incidentNodeIds = new Set<string>();
        for (const edge of loadedGraph.edges) {
          if (edgeIds.has(edge.id)) {
            incidentNodeIds.add(edge.source);
            incidentNodeIds.add(edge.target);
          }
        }
        for (const nodeId of nodeIds) {
          if (!incidentNodeIds.has(nodeId)) nodeIds.delete(nodeId);
        }
        for (const row of rows) {
          row.hidden = !nodeIds.has(row.dataset.nodeId ?? "");
        }
      }
    }
    filterResult = { nodeIds, edgeIds };
    if (cy) {
      cy.batch(() => {
        cy?.nodes().forEach((node) => {
          node.style(
            "display",
            filterResult.nodeIds.has(node.id()) ? "element" : "none",
          );
        });
        cy?.edges().forEach((edge) => {
          edge.style(
            "display",
            filterResult.edgeIds.has(edge.id()) ? "element" : "none",
          );
        });
      });
      cy.fit(cy.elements(":visible"), 30);
    }
    updateSummary();
  };

  const hasFacetFilters = [
    "group",
    "group_status",
    "membership_status",
    "topics",
    "relation_types",
    "organizations",
    "evidence",
    "works",
  ].some((name) => values(query, name).size > 0);
  const customPeriod =
    numeric(query, "from") !== currentProjection.period.from ||
    numeric(query, "to") !== currentProjection.period.to;
  if (hasFacetFilters || customPeriod) {
    void loadGraphData()
      .then((loaded) => applyFilters(loaded))
      .catch(() => applyFilters(null));
  } else {
    applyFilters(null);
    filterResult.edgeIds = new Set(
      Array.from(
        { length: Number(island.dataset.edgeCount ?? 0) },
        (_, index) => String(index),
      ),
    );
    updateSummary();
  }

  const updateSelectedUrl = (): void => {
    setList(query, "selected", selectedIds);
    const next = new URL(window.location.href);
    next.search = query.toString();
    window.history.replaceState(null, "", next);
    updateSummary();
  };

  for (const input of selectionInputs) {
    input.addEventListener("change", () => {
      if (input.checked) selectedIds.add(input.value);
      else selectedIds.delete(input.value);
      if (cy) {
        const node = cy.getElementById(input.value);
        if (input.checked) node.select();
        else node.unselect();
      }
      updateSelectedUrl();
    });
  }

  const stageControl = form?.elements.namedItem("stage");
  const fromControl = form?.elements.namedItem("from");
  const toControl = form?.elements.namedItem("to");
  if (stageControl instanceof HTMLSelectElement) {
    stageControl.addEventListener("change", () => {
      if (
        !(fromControl instanceof HTMLInputElement) ||
        !(toControl instanceof HTMLInputElement)
      )
        return;
      if (stageControl.value === "all") {
        const target = findProjection(
          new URLSearchParams({
            mode: (form?.elements.namedItem("mode") as HTMLSelectElement).value,
            layers: (form?.elements.namedItem("layers") as HTMLSelectElement)
              .value,
            identity: (
              form?.elements.namedItem("identity") as HTMLSelectElement
            ).value,
            stage: "all",
          }),
        );
        fromControl.value = String(target.period.from ?? "");
        toControl.value = String(target.period.to ?? "");
      } else if (stageControl.value !== "custom") {
        const [from, to] = stageControl.value.split("-");
        fromControl.value = from;
        toControl.value = to;
      }
    });
  }
  for (const control of [fromControl, toControl]) {
    if (control instanceof HTMLInputElement) {
      control.addEventListener("input", () => {
        if (stageControl instanceof HTMLSelectElement)
          stageControl.value = "custom";
      });
    }
  }

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const nextParams = new URLSearchParams();
    nextParams.set("locale", document.documentElement.lang);
    for (const name of ["mode", "layers", "identity", "stage", "from", "to"]) {
      const value = String(formData.get(name) ?? "").trim();
      if (value) nextParams.set(name, value);
    }
    for (const name of listParameters.filter((name) => name !== "selected")) {
      setList(
        nextParams,
        name,
        formData
          .getAll(name)
          .flatMap((value) => String(value).split(","))
          .map((value) => value.trim())
          .filter(Boolean),
      );
    }
    if (formData.get("include_peripheral") === "1") {
      nextParams.set("include_peripheral", "1");
    }
    setList(nextParams, "selected", selectedIds);
    const target = findProjection(nextParams);
    const destination = new URL(window.location.href);
    destination.pathname = `${island.dataset.graphRoot}${target.graph_projection_id}/`;
    destination.search = nextParams.toString();
    window.location.assign(destination);
  });

  button?.addEventListener("click", async () => {
    if (!view || island.dataset.loaded === "true") return;
    button.disabled = true;
    button.textContent = island.dataset.loadingLabel ?? "";
    try {
      const [{ default: cytoscape }, loadedGraph] = await Promise.all([
        import("cytoscape"),
        loadGraphData(),
      ]);
      const elements = [
        ...loadedGraph.nodes.map((node) => ({
          data: {
            id: node.id,
            label: node.label,
            type: node.entity_type,
            groups: includePeripheral
              ? node.group_version_ids.length
              : (node.core_group_version_ids ?? node.group_version_ids).length,
          },
          position: node.position,
        })),
        ...loadedGraph.edges.map((edge) => ({
          data: {
            id: edge.id,
            source: edge.source,
            target: edge.target,
            weight: edge.weight ?? 1,
          },
        })),
      ];
      cy = cytoscape({
        container: view,
        elements,
        layout: { name: "preset", fit: true, padding: 30 },
        minZoom: 0.08,
        maxZoom: 4,
        style: [
          {
            selector: "node",
            style: {
              label: "data(label)",
              "font-size": 8,
              width: 14,
              height: 14,
              "background-color": "#275c3e",
              "border-width": 2,
              "border-color": "#fff",
            },
          },
          {
            selector: "node[type = 'work']",
            style: { shape: "rectangle", "background-color": "#557fb2" },
          },
          {
            selector: "node[type = 'topic']",
            style: { shape: "diamond", "background-color": "#d18b24" },
          },
          {
            selector: "node[type = 'organization']",
            style: {
              shape: "round-rectangle",
              "background-color": "#9b4d6f",
            },
          },
          {
            selector: "node[groups > 1]",
            style: { "border-style": "double", "border-width": 5 },
          },
          {
            selector: "edge",
            style: {
              width: "mapData(weight, 0, 5, 0.3, 3)",
              "line-color": "#9aa99f",
              opacity: 0.45,
              "curve-style": "haystack",
            },
          },
          {
            selector: ":selected",
            style: { "border-color": "#a13e00", "border-width": 5 },
          },
        ],
      });
      applyFilters(loadedGraph);
      cy.nodes().forEach((node) => {
        if (selectedIds.has(node.id())) node.select();
      });
      cy.on("select unselect", "node", () => {
        selectedIds.clear();
        cy?.nodes(":selected").forEach((node) => {
          selectedIds.add(node.id());
        });
        syncSelectionInputs();
        updateSelectedUrl();
      });
      view.hidden = false;
      if (exportActions) exportActions.hidden = false;
      island.dataset.loaded = "true";
      button.textContent = island.dataset.loadedLabel ?? "";
    } catch (error) {
      button.disabled = false;
      button.textContent = `${island.dataset.unavailableLabel}: ${String(error)}`;
    }
  });

  island
    .querySelector<HTMLButtonElement>("[data-export-svg]")
    ?.addEventListener("click", () => {
      if (!graphData) return;
      const visibleNodes = graphData.nodes.filter((node) =>
        filterResult.nodeIds.has(node.id),
      );
      const visibleEdges = graphData.edges.filter((edge) =>
        filterResult.edgeIds.has(edge.id),
      );
      const xs = visibleNodes.map((node) => node.position.x);
      const ys = visibleNodes.map((node) => node.position.y);
      const minX = Math.min(...xs, 0) - 20;
      const minY = Math.min(...ys, 0) - 20;
      const width = Math.max(40, Math.max(...xs, 0) - minX + 20);
      const height = Math.max(40, Math.max(...ys, 0) - minY + 20);
      const byId = new Map(visibleNodes.map((node) => [node.id, node]));
      const lines = visibleEdges.flatMap((edge) => {
        const source = byId.get(edge.source);
        const target = byId.get(edge.target);
        return source && target
          ? [
              `<line data-edge-id="${escapeXml(edge.id)}" x1="${source.position.x}" y1="${source.position.y}" x2="${target.position.x}" y2="${target.position.y}"/>`,
            ]
          : [];
      });
      const circles = visibleNodes.map(
        (node) =>
          `<circle data-node-id="${escapeXml(node.id)}" cx="${node.position.x}" cy="${node.position.y}" r="5"><title>${escapeXml(node.label)}</title></circle>`,
      );
      const metadata = escapeXml(
        JSON.stringify({
          release_id: island.dataset.releaseId,
          projection_id: island.dataset.currentProjection,
          query: Object.fromEntries(query.entries()),
        }),
      );
      const svg = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${width} ${height}" role="img"><title>${escapeXml(island.dataset.currentProjection ?? "graph")}</title><desc>${visibleNodes.length} nodes; ${visibleEdges.length} edges; filtered from the published offline projection.</desc><metadata>${metadata}</metadata><g stroke="#9aa99f" stroke-opacity="0.55">${lines.join("")}</g><g fill="#275c3e">${circles.join("")}</g></svg>\n`;
      downloadBlob(
        `${island.dataset.currentProjection}-filtered.svg`,
        new Blob([svg], { type: "image/svg+xml" }),
      );
    });

  island
    .querySelector<HTMLButtonElement>("[data-export-png]")
    ?.addEventListener("click", () => {
      if (!cy) return;
      const dataUrl = cy.png({ full: true, bg: "#fffef8", scale: 2 });
      const anchor = document.createElement("a");
      anchor.href = dataUrl;
      anchor.download = `${island.dataset.currentProjection}-filtered.png`;
      anchor.click();
    });
}
