import type { Core } from "cytoscape";

import {
  membershipRingDataUri,
  type MembershipSegment,
} from "../lib/graph-membership";
import { selectProjection } from "../lib/graph-navigation";
import type { ProjectionDescriptor } from "../lib/graph-state";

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
  directed: boolean;
  weight?: number;
  period?: { from: number | null; to: number | null };
  work_ids: string[];
};

type GraphData = { nodes: GraphNode[]; edges: GraphEdge[] };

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

const collectionByEntityType: Record<string, string> = {
  person: "persons",
  work: "works",
  topic: "topics",
  organization: "organizations",
  group: "groups",
  group_version: "group_versions",
  historical_stage: "historical_stages",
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
  const nodeTypeLabels = JSON.parse(
    island.dataset.nodeTypeLabels ?? "{}",
  ) as Record<string, string>;
  const relationLabels = JSON.parse(
    island.dataset.relationLabels ?? "{}",
  ) as Record<string, string>;
  let facets: FacetBundle = {
    nodes: {},
    edgeEvidence: {},
    workYears: {},
  };
  const currentProjection = projections.find(
    (item) => item.graph_projection_id === island.dataset.currentProjection,
  );
  if (!currentProjection) continue;

  const query = new URLSearchParams(window.location.search);
  const form = island.querySelector<HTMLFormElement>("[data-graph-controls]");
  const rows = [
    ...island.querySelectorAll<HTMLTableRowElement>("[data-node-row]"),
  ];
  const edgeRows = [
    ...island.querySelectorAll<HTMLTableRowElement>("[data-edge-row]"),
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
  const fromRange = island.querySelector<HTMLInputElement>("[data-from-range]");
  const toRange = island.querySelector<HTMLInputElement>("[data-to-range]");
  const fromRangeOutput = island.querySelector<HTMLOutputElement>(
    "[data-from-range-output]",
  );
  const toRangeOutput = island.querySelector<HTMLOutputElement>(
    "[data-to-range-output]",
  );
  const button = island.querySelector<HTMLButtonElement>(".load-graph");
  const view = island.querySelector<HTMLElement>(".graph-view");
  const navigation = island.querySelector<HTMLElement>(
    "[data-graph-navigation]",
  );
  const navigationStatus = island.querySelector<HTMLElement>(
    "[data-navigation-status]",
  );
  const searchInput =
    island.querySelector<HTMLInputElement>("[data-node-search]");
  const findNodeButton =
    island.querySelector<HTMLButtonElement>("[data-find-node]");
  const zoomInButton =
    island.querySelector<HTMLButtonElement>("[data-zoom-in]");
  const zoomOutButton =
    island.querySelector<HTMLButtonElement>("[data-zoom-out]");
  const fitGraphButton =
    island.querySelector<HTMLButtonElement>("[data-fit-graph]");
  const focusSelectionButton = island.querySelector<HTMLButtonElement>(
    "[data-focus-selection]",
  );
  const showAllButton =
    island.querySelector<HTMLButtonElement>("[data-show-all]");
  const clearSelectionButton = island.querySelector<HTMLButtonElement>(
    "[data-clear-selection]",
  );
  const nodeDetails = island.querySelector<HTMLElement>("[data-node-details]");
  const nodeDetailLabel = island.querySelector<HTMLElement>(
    "[data-node-detail-label]",
  );
  const nodeDetailId = island.querySelector<HTMLElement>(
    "[data-node-detail-id]",
  );
  const nodeDetailType = island.querySelector<HTMLElement>(
    "[data-node-detail-type]",
  );
  const nodeDetailConnections = island.querySelector<HTMLElement>(
    "[data-node-detail-connections]",
  );
  const nodeDetailRelations = island.querySelector<HTMLElement>(
    "[data-node-detail-relations]",
  );
  const nodeDetailLink = island.querySelector<HTMLAnchorElement>(
    "[data-node-detail-link]",
  );
  const exportActions = island.querySelector<HTMLElement>(
    "[data-graph-export-actions]",
  );
  const rowsById = new Map(rows.map((row) => [row.dataset.nodeId ?? "", row]));
  let graphData: GraphData | null = null;
  let graphPromise: Promise<GraphData> | null = null;
  let cy: Core | null = null;
  let activeNodeId: string | null = null;
  let suppressCySelectionEvents = false;
  let filterResult: FilterResult = {
    nodeIds: new Set(rows.map((row) => row.dataset.nodeId ?? "")),
    edgeIds: new Set(),
  };

  const loadGraphData = (): Promise<GraphData> => {
    if (!graphPromise) {
      graphPromise = Promise.all([
        fetch(island.dataset.graphUrl ?? "").then((response) => {
          if (!response.ok) throw new Error(`Graph HTTP ${response.status}`);
          return response.json() as Promise<GraphData>;
        }),
        fetch(island.dataset.graphFacetsUrl ?? "").then((response) => {
          if (!response.ok) throw new Error(`Facets HTTP ${response.status}`);
          return response.json() as Promise<FacetBundle>;
        }),
      ]).then(([loaded, loadedFacets]) => {
        facets = loadedFacets;
        graphData = loaded;
        return loaded;
      });
    }
    return graphPromise;
  };

  const findProjection = (params: URLSearchParams): ProjectionDescriptor => {
    return selectProjection(projections, currentProjection, {
      mode: params.get("mode") ?? undefined,
      layers: params.get("layers")?.split(",").filter(Boolean),
      identityStatuses: params.get("identity")?.split(",").filter(Boolean),
      stage: params.get("stage") ?? undefined,
      from: numeric(params, "from"),
      to: numeric(params, "to"),
    });
  };

  const currentIdentity = currentProjection.identity_statuses.join(",");
  const canonical = {
    locale: document.documentElement.lang,
    mode: currentProjection.mode,
    layers: currentProjection.layers.join(","),
    identity: currentIdentity,
    stage:
      currentProjection.named_stage_ids?.[0] ??
      (currentProjection.graph_projection_id.includes("_ALL")
        ? "all"
        : `${currentProjection.period.from}-${currentProjection.period.to}`),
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
      rowsById.get(input.value)?.classList.toggle("is-selected", input.checked);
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

    const candidateNodeIds = loadedGraph
      ? loadedGraph.nodes.map((node) => node.id)
      : rows.map((row) => row.dataset.nodeId ?? "");
    for (const nodeId of candidateNodeIds) {
      const row = rowsById.get(nodeId);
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
      if (row) row.hidden = !matches;
      if (matches) nodeIds.add(nodeId);
    }

    const edgeIds = new Set<string>();
    if (loadedGraph) {
      for (const edge of loadedGraph.edges) {
        const edgeYears = [
          ...edge.work_ids.map((workId) => facets.workYears[workId]),
          ...(typeof edge.period?.from === "number" &&
          typeof edge.period.to === "number" &&
          edge.period.to - edge.period.from <= 400
            ? Array.from(
                { length: edge.period.to - edge.period.from + 1 },
                (_, index) => (edge.period?.from as number) + index,
              )
            : []),
        ].filter((year): year is number => typeof year === "number");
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
      for (const row of edgeRows) {
        row.hidden = !edgeIds.has(row.dataset.edgeId ?? "");
      }
    }
    filterResult = { nodeIds, edgeIds };
    if (cy) {
      cy.elements().removeClass("context-muted");
      island.dataset.focused = "false";
      if (showAllButton) showAllButton.disabled = true;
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
      updateZoomState();
    }
    if (graphData) updateNodeDetails();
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

  const announce = (message: string): void => {
    if (navigationStatus) navigationStatus.textContent = message;
  };

  const updateZoomState = (): void => {
    if (view && cy) view.dataset.zoom = cy.zoom().toFixed(3);
  };

  const updateNodeDetails = (): void => {
    if (!graphData || !nodeDetails) return;
    const selectedId =
      activeNodeId && selectedIds.has(activeNodeId)
        ? activeNodeId
        : (sorted(selectedIds)[0] ?? null);
    const node = selectedId
      ? graphData.nodes.find((candidate) => candidate.id === selectedId)
      : undefined;
    if (!node) {
      nodeDetails.hidden = true;
      return;
    }
    const adjacentEdges = graphData.edges.filter(
      (edge) =>
        filterResult.edgeIds.has(edge.id) &&
        (edge.source === node.id || edge.target === node.id),
    );
    const relationTypes = sorted(
      adjacentEdges.map((edge) => edge.relation_type),
    );
    if (nodeDetailLabel) nodeDetailLabel.textContent = node.label;
    if (nodeDetailId) nodeDetailId.textContent = node.id;
    if (nodeDetailType) {
      nodeDetailType.textContent =
        nodeTypeLabels[node.entity_type] ?? node.entity_type;
    }
    if (nodeDetailConnections) {
      nodeDetailConnections.textContent = String(adjacentEdges.length);
    }
    if (nodeDetailRelations) {
      nodeDetailRelations.textContent =
        relationTypes
          .map((value) => relationLabels[value] ?? value)
          .join(", ") || "—";
    }
    const row = rowsById.get(node.id);
    if (nodeDetailLink) {
      const collection = collectionByEntityType[node.entity_type];
      nodeDetailLink.href =
        row?.dataset.entityUrl ??
        (collection
          ? `${import.meta.env.BASE_URL}${document.documentElement.lang}/catalog/${collection}/${encodeURIComponent(node.id)}/`
          : "#node-table");
    }
    nodeDetails.hidden = false;
  };

  const refreshSelectionUi = (): void => {
    syncSelectionInputs();
    const hasSelection = selectedIds.size > 0;
    if (focusSelectionButton) focusSelectionButton.disabled = !hasSelection;
    if (clearSelectionButton) clearSelectionButton.disabled = !hasSelection;
    updateNodeDetails();
    updateSummary();
  };

  const syncCySelection = (): void => {
    if (!cy) return;
    suppressCySelectionEvents = true;
    cy.nodes().unselect();
    for (const nodeId of selectedIds) {
      cy.getElementById(nodeId).select();
    }
    suppressCySelectionEvents = false;
  };

  const clearGraphFocus = (fit = false): void => {
    if (!cy) return;
    cy.elements().removeClass("context-muted");
    island.dataset.focused = "false";
    if (showAllButton) showAllButton.disabled = true;
    if (fit) cy.fit(cy.elements(":visible"), 36);
    updateZoomState();
  };

  const fitVisibleGraph = (): void => {
    if (!cy) return;
    clearGraphFocus(false);
    cy.fit(cy.elements(":visible"), 36);
    updateZoomState();
  };

  const focusSelection = (): void => {
    if (!cy || selectedIds.size === 0) return;
    let context = cy.collection();
    for (const nodeId of selectedIds) {
      const node = cy.getElementById(nodeId);
      if (node.nonempty() && node.visible()) {
        context = context.union(node.closedNeighborhood());
      }
    }
    const visibleContext = context.filter((element) => element.visible());
    if (visibleContext.empty()) return;
    cy.elements().removeClass("context-muted");
    cy.elements(":visible").not(visibleContext).addClass("context-muted");
    cy.fit(visibleContext, 72);
    island.dataset.focused = "true";
    if (showAllButton) showAllButton.disabled = false;
    updateZoomState();
  };

  const zoomGraph = (factor: number): void => {
    if (!cy || !view) return;
    const level = Math.min(4, Math.max(0.08, cy.zoom() * factor));
    cy.zoom({
      level,
      renderedPosition: { x: view.clientWidth / 2, y: view.clientHeight / 2 },
    });
    updateZoomState();
  };

  const setSingleSelection = (
    nodeId: string,
    options: { center?: boolean } = {},
  ): void => {
    if (!filterResult.nodeIds.has(nodeId)) {
      announce(island.dataset.nodeNotFoundLabel ?? "");
      return;
    }
    selectedIds.clear();
    selectedIds.add(nodeId);
    activeNodeId = nodeId;
    syncCySelection();
    refreshSelectionUi();
    updateSelectedUrl();
    if (options.center && cy) {
      const node = cy.getElementById(nodeId);
      if (node.nonempty()) {
        clearGraphFocus(false);
        cy.animate(
          { center: { eles: node }, zoom: Math.max(cy.zoom(), 1.1) },
          { duration: 220 },
        );
        updateZoomState();
      }
    }
    const row = rowsById.get(nodeId);
    announce(`${row?.dataset.nodeLabel ?? nodeId} (${nodeId})`);
  };

  const clearSelection = (): void => {
    selectedIds.clear();
    activeNodeId = null;
    syncCySelection();
    clearGraphFocus(false);
    refreshSelectionUi();
    updateSelectedUrl();
    announce("");
  };

  const findAndSelectNode = (): void => {
    if (!graphData || !searchInput) return;
    const needle = searchInput.value
      .trim()
      .normalize("NFKC")
      .toLocaleLowerCase();
    if (!needle) return;
    const visibleNodes = graphData.nodes.filter((node) =>
      filterResult.nodeIds.has(node.id),
    );
    const normalized = (value: string) =>
      value.normalize("NFKC").toLocaleLowerCase();
    const match =
      visibleNodes.find(
        (node) =>
          normalized(node.id) === needle || normalized(node.label) === needle,
      ) ??
      visibleNodes.find(
        (node) =>
          normalized(node.id).includes(needle) ||
          normalized(node.label).includes(needle),
      );
    if (!match) {
      announce(island.dataset.nodeNotFoundLabel ?? "");
      searchInput.setAttribute("aria-invalid", "true");
      return;
    }
    searchInput.removeAttribute("aria-invalid");
    searchInput.value = match.id;
    setSingleSelection(match.id, { center: true });
  };

  for (const input of selectionInputs) {
    input.addEventListener("change", () => {
      if (input.checked) selectedIds.add(input.value);
      else selectedIds.delete(input.value);
      activeNodeId = input.checked
        ? input.value
        : (sorted(selectedIds)[0] ?? null);
      syncCySelection();
      refreshSelectionUi();
      updateSelectedUrl();
    });
  }

  findNodeButton?.addEventListener("click", findAndSelectNode);
  searchInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      findAndSelectNode();
    }
  });
  zoomInButton?.addEventListener("click", () => zoomGraph(1.25));
  zoomOutButton?.addEventListener("click", () => zoomGraph(0.8));
  fitGraphButton?.addEventListener("click", fitVisibleGraph);
  focusSelectionButton?.addEventListener("click", focusSelection);
  showAllButton?.addEventListener("click", () => clearGraphFocus(true));
  clearSelectionButton?.addEventListener("click", clearSelection);

  view?.addEventListener("keydown", (event) => {
    if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      zoomGraph(1.25);
    } else if (event.key === "-" || event.key === "_") {
      event.preventDefault();
      zoomGraph(0.8);
    } else if (event.key === "0") {
      event.preventDefault();
      fitVisibleGraph();
    } else if (event.key.toLocaleLowerCase() === "f") {
      event.preventDefault();
      focusSelection();
    } else if (event.key === "Escape") {
      event.preventDefault();
      clearSelection();
    }
  });

  const stageControl = form?.elements.namedItem("stage");
  const fromControl = form?.elements.namedItem("from");
  const toControl = form?.elements.namedItem("to");
  const syncTimeline = (): void => {
    if (
      !(fromControl instanceof HTMLInputElement) ||
      !(toControl instanceof HTMLInputElement) ||
      !fromRange ||
      !toRange
    )
      return;
    const fromValue = fromControl.value || fromRange.min;
    const toValue = toControl.value || toRange.max;
    fromRange.value = fromValue;
    toRange.value = toValue;
    fromRange.max = toValue;
    toRange.min = fromValue;
    if (fromRangeOutput) fromRangeOutput.textContent = fromValue;
    if (toRangeOutput) toRangeOutput.textContent = toValue;
  };

  const markCustomPeriod = (): void => {
    if (stageControl instanceof HTMLSelectElement) {
      stageControl.value = "custom";
    }
  };

  fromRange?.addEventListener("input", () => {
    if (
      !(fromControl instanceof HTMLInputElement) ||
      !(toControl instanceof HTMLInputElement) ||
      !toRange
    )
      return;
    if (Number(fromRange.value) > Number(toRange.value)) {
      toRange.value = fromRange.value;
      toControl.value = fromRange.value;
    }
    fromControl.value = fromRange.value;
    markCustomPeriod();
    syncTimeline();
  });

  toRange?.addEventListener("input", () => {
    if (
      !(fromControl instanceof HTMLInputElement) ||
      !(toControl instanceof HTMLInputElement) ||
      !fromRange
    )
      return;
    if (Number(toRange.value) < Number(fromRange.value)) {
      fromRange.value = toRange.value;
      fromControl.value = toRange.value;
    }
    toControl.value = toRange.value;
    markCustomPeriod();
    syncTimeline();
  });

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
        const target = findProjection(
          new URLSearchParams({
            mode: (form?.elements.namedItem("mode") as HTMLSelectElement).value,
            layers: (form?.elements.namedItem("layers") as HTMLSelectElement)
              .value,
            identity: (
              form?.elements.namedItem("identity") as HTMLSelectElement
            ).value,
            stage: stageControl.value,
          }),
        );
        if (target.named_stage_ids?.includes(stageControl.value)) {
          fromControl.value = String(target.period.from ?? "");
          toControl.value = String(target.period.to ?? "");
        } else {
          const [from, to] = stageControl.value.split("-");
          fromControl.value = from;
          toControl.value = to;
        }
      }
      syncTimeline();
    });
  }
  for (const control of [fromControl, toControl]) {
    if (control instanceof HTMLInputElement) {
      control.addEventListener("input", () => {
        markCustomPeriod();
        syncTimeline();
      });
    }
  }
  syncTimeline();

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
      const nodeElements = loadedGraph.nodes.map((node) => {
        const peripheralIds = new Set(node.peripheral_group_version_ids ?? []);
        const coreIds =
          node.core_group_version_ids ??
          node.group_version_ids.filter((id) => !peripheralIds.has(id));
        const memberships: MembershipSegment[] = [
          ...coreIds.map((groupVersionId) => ({
            groupVersionId,
            kind: "core" as const,
          })),
          ...(includePeripheral
            ? [...peripheralIds].map((groupVersionId) => ({
                groupVersionId,
                kind: "peripheral" as const,
              }))
            : []),
        ];
        return {
          data: {
            id: node.id,
            label: node.label,
            displayLabel: loadedGraph.nodes.length <= 60 ? node.label : "",
            type: node.entity_type,
            groups: memberships.length,
            membershipSegmentCount: memberships.length,
            membershipRing: membershipRingDataUri(memberships),
          },
          position: node.position,
        };
      });
      island.dataset.segmentedMembershipNodes = String(
        nodeElements.filter((node) => node.data.membershipSegmentCount > 1)
          .length,
      );
      island.dataset.labelPolicy =
        loadedGraph.nodes.length <= 60 ? "always" : "on-demand";
      const elements = [
        ...nodeElements,
        ...loadedGraph.edges.map((edge) => ({
          data: {
            id: edge.id,
            source: edge.source,
            target: edge.target,
            weight: edge.weight ?? 1,
            relationType: edge.relation_type,
            directed: edge.directed ? 1 : 0,
            workCount: edge.work_ids.length,
          },
        })),
      ];
      view.hidden = false;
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
              label: "data(displayLabel)",
              "font-size": 8,
              "min-zoomed-font-size": 7,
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
            selector: "node[type = 'group']",
            style: { shape: "hexagon", "background-color": "#6b5b95" },
          },
          {
            selector: "node[type = 'group_version']",
            style: { shape: "round-tag", "background-color": "#176b67" },
          },
          {
            selector: "node[type = 'historical_stage']",
            style: { shape: "barrel", "background-color": "#a64b3c" },
          },
          {
            selector: "node[membershipSegmentCount > 1]",
            style: {
              "background-image": "data(membershipRing)",
              "background-fit": "cover",
              "background-clip": "none",
              "background-image-containment": "over",
              "background-repeat": "no-repeat",
              "bounds-expansion": 3,
            },
          },
          {
            selector: "edge",
            style: {
              width: "mapData(weight, 0, 5, 0.3, 3)",
              "line-color": "#9aa99f",
              opacity: 0.45,
              "curve-style": "bezier",
              "target-arrow-color": "#67766d",
            },
          },
          {
            selector: "edge[directed = 1]",
            style: { "target-arrow-shape": "triangle" },
          },
          {
            selector: "edge[relationType = 'supervised_by']",
            style: { "line-color": "#8b3a3a", "target-arrow-color": "#8b3a3a" },
          },
          {
            selector: "edge[relationType = 'academic_descendant_of']",
            style: { "line-color": "#6e4d91", "target-arrow-color": "#6e4d91" },
          },
          {
            selector: "edge[relationType = 'same_project_as']",
            style: { "line-style": "dashed", "line-color": "#376a8f" },
          },
          {
            selector: "edge[relationType = 'continued_work_of'][directed = 1]",
            style: { "line-style": "dashed", "target-arrow-shape": "triangle" },
          },
          {
            selector:
              "edge[relationType = 'member_of_group_version'], edge[relationType = 'version_of_group'], edge[relationType = 'active_during_stage']",
            style: {
              "line-style": "dotted",
              "line-color": "#5b6570",
              "target-arrow-color": "#5b6570",
            },
          },
          {
            selector: ".context-muted",
            style: { opacity: 0.08 },
          },
          {
            selector: "node.label-visible",
            style: {
              label: "data(label)",
              "text-background-color": "#fffdf7",
              "text-background-opacity": 0.92,
              "text-background-padding": "2px",
            },
          },
          {
            selector: "node:selected",
            style: {
              label: "data(label)",
              "text-background-color": "#fffdf7",
              "text-background-opacity": 0.92,
              "text-background-padding": "2px",
              "outline-color": "#a13e00",
              "outline-width": 4,
              "outline-offset": 3,
            },
          },
          {
            selector: "edge:selected",
            style: { "line-color": "#a13e00", opacity: 1, width: 4 },
          },
        ],
      });
      applyFilters(loadedGraph);
      activeNodeId = sorted(selectedIds)[0] ?? null;
      syncCySelection();
      cy.on("select unselect", "node", (event) => {
        if (suppressCySelectionEvents) return;
        selectedIds.clear();
        cy?.nodes(":selected").forEach((node) => {
          selectedIds.add(node.id());
        });
        activeNodeId = event.target.selected()
          ? event.target.id()
          : (sorted(selectedIds)[0] ?? null);
        refreshSelectionUi();
        updateSelectedUrl();
      });
      cy.on("tap", "edge", (event) => {
        const edge = event.target;
        announce(
          `${String(edge.data("relationType"))}: ${edge.source().id()} → ${edge.target().id()}`,
        );
      });
      cy.on("mouseover", "node", (event) => {
        event.target.addClass("label-visible");
      });
      cy.on("mouseout", "node", (event) => {
        event.target.removeClass("label-visible");
      });
      cy.on("zoom", updateZoomState);
      new ResizeObserver(() => cy?.resize()).observe(view);
      refreshSelectionUi();
      updateZoomState();
      if (navigation) navigation.hidden = false;
      if (exportActions) exportActions.hidden = false;
      island.dataset.loaded = "true";
      button.textContent = island.dataset.loadedLabel ?? "";
    } catch (error) {
      if (view) view.hidden = true;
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
