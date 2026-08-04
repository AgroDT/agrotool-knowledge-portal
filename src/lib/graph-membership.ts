export type MembershipKind = "core" | "peripheral";

export type MembershipSegment = {
  groupVersionId: string;
  kind: MembershipKind;
};

const membershipPalette = [
  "#005a8d",
  "#a13e00",
  "#6b4c9a",
  "#007f5f",
  "#b01e5a",
  "#7a5c00",
  "#005f73",
  "#8f2d56",
  "#3a6b35",
  "#704214",
  "#2f4b7c",
  "#8a4f7d",
] as const;

function stableHash(value: string): number {
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function membershipColor(groupVersionId: string): string {
  return membershipPalette[
    stableHash(groupVersionId) % membershipPalette.length
  ];
}

function coordinate(angle: number, radius: number): [number, number] {
  const radians = ((angle - 90) * Math.PI) / 180;
  return [
    Number((50 + radius * Math.cos(radians)).toFixed(4)),
    Number((50 + radius * Math.sin(radians)).toFixed(4)),
  ];
}

function arcPath(startAngle: number, endAngle: number): string {
  const [startX, startY] = coordinate(startAngle, 42);
  const [endX, endY] = coordinate(endAngle, 42);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${startX} ${startY} A 42 42 0 ${largeArc} 1 ${endX} ${endY}`;
}

function normalizeMemberships(
  memberships: MembershipSegment[],
): MembershipSegment[] {
  const byId = new Map<string, MembershipKind>();
  for (const membership of memberships) {
    if (!membership.groupVersionId) continue;
    const previous = byId.get(membership.groupVersionId);
    if (!previous || membership.kind === "core") {
      byId.set(membership.groupVersionId, membership.kind);
    }
  }
  return [...byId.entries()]
    .map(([groupVersionId, kind]) => ({ groupVersionId, kind }))
    .sort((left, right) =>
      left.groupVersionId.localeCompare(right.groupVersionId, "en"),
    );
}

/**
 * Builds a deterministic SVG ring for nodes with multiple memberships.
 * Core memberships use solid arcs; peripheral memberships use dashed arcs.
 * Exact group IDs remain available in the adjacent HTML table.
 */
export function membershipRingDataUri(
  memberships: MembershipSegment[],
): string {
  const normalized = normalizeMemberships(memberships);
  if (normalized.length < 2) return "";

  const sweep = 360 / normalized.length;
  const gap = Math.min(5, 18 / normalized.length);
  const paths = normalized.map((membership, index) => {
    const start = index * sweep + gap / 2;
    const end = (index + 1) * sweep - gap / 2;
    const dash =
      membership.kind === "peripheral" ? ' stroke-dasharray="7 4"' : "";
    return `<path d="${arcPath(start, end)}" fill="none" stroke="${membershipColor(membership.groupVersionId)}" stroke-width="13" stroke-linecap="butt"${dash}/>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="presentation">${paths.join("")}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
