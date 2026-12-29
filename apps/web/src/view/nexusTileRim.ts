import type { SeatNumber } from "../components/game/resources";
import { zoneDockTabMeta } from "../fixtures/zoneFixtures";
import type { ZoneDockTabId } from "./marketZoneView";
import { upgradeMarketsAtRimNexus } from "./mapHexInspector";
import type { MapTileView } from "./mapView";

const sectorTabForSeat: Readonly<Record<SeatNumber, ZoneDockTabId>> = {
  1: "s1",
  2: "s2",
  3: "s3",
  4: "s4",
};

/** Sector upgrade market seats present on this Nexus tile (`MAP-4`). */
export function nexusUpgradeMarketSeats(
  tile: MapTileView,
  seatCount: 2 | 3 | 4,
): readonly SeatNumber[] | undefined {
  if (tile.kind === "nexusCentral") {
    return [1, 2, 3, 4];
  }
  if (tile.kind === "nexusRim") {
    return upgradeMarketsAtRimNexus(tile.seat, seatCount);
  }
  return undefined;
}

function sectorRimColour(marketSeat: SeatNumber): string {
  return zoneDockTabMeta(sectorTabForSeat[marketSeat]).rim;
}

const centralNexusRimColour = "var(--palette-common-white)";

/** Fixed outer-rim colours for start Outer Rim Nexus tiles (N1–N4). */
const outerRimNexusTileRimColour: Readonly<Partial<Record<SeatNumber, string>>> = {
  4: "var(--game-nexus-rim-n4)",
};

/** Outer rim strokes for a Nexus tile (central: black; rim: sector market colours). */
export function nexusRimEdgeColoursForTile(tile: MapTileView, seatCount: 2 | 3 | 4): readonly string[] | undefined {
  if (tile.kind === "nexusCentral") {
    return Array.from({ length: 6 }, () => centralNexusRimColour);
  }
  if (tile.kind === "nexusRim") {
    const fixed = outerRimNexusTileRimColour[tile.seat];
    if (fixed) {
      return Array.from({ length: 6 }, () => fixed);
    }
  }
  const marketSeats = nexusUpgradeMarketSeats(tile, seatCount);
  if (!marketSeats) {
    return undefined;
  }
  return nexusRimEdgeColours(marketSeats);
}

/** Six rim edge strokes (clockwise from top) tinted by sector markets on the tile. */
export function nexusRimEdgeColours(marketSeats: readonly SeatNumber[]): readonly string[] {
  const palette = marketSeats.map((seat) => sectorRimColour(seat));
  if (palette.length === 0) {
    return [];
  }
  if (palette.length === 1) {
    return Array.from({ length: 6 }, () => palette[0]!);
  }
  return Array.from({ length: 6 }, (_, edgeIndex) => {
    const paletteIndex = Math.floor((edgeIndex * palette.length) / 6);
    return palette[paletteIndex] ?? palette[0]!;
  });
}