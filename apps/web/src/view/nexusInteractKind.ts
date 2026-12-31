import type { MapTileView } from "./mapView";

/** Nexus Interact branches (`MAP-4`, `NEX-1`, design-decisions §7). */
export type NexusInteractKind =
  | "upgrade"
  | "commission"
  | "recruit"
  | "buildShip"
  | "nexusHop"
  | "redeemMission";

export const nexusInteractKindLabel: Readonly<Record<NexusInteractKind, string>> = {
  upgrade: "Upgrade — buy a card",
  commission: "Commission",
  recruit: "Recruit",
  buildShip: "Build ship",
  nexusHop: "Nexus Hop",
  redeemMission: "Redeem completed mission",
};

const centralKinds: readonly NexusInteractKind[] = ["upgrade", "recruit", "redeemMission"];
const rimKinds: readonly NexusInteractKind[] = [
  "commission",
  "upgrade",
  "buildShip",
  "recruit",
  "nexusHop",
];

/** Legal Interact menu for this Nexus tile (before opposing-ship and legality filters). */
export function nexusInteractKindsForTile(tile: MapTileView): readonly NexusInteractKind[] {
  if (tile.kind === "nexusCentral") {
    return centralKinds;
  }
  if (tile.kind === "nexusRim") {
    return rimKinds;
  }
  return [];
}