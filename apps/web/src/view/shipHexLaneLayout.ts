import { axialKey } from "../components/hex/hexGeometry";
import type { ShipOnMapView } from "./mapView";

/** Horizontal lane spacing as a fraction of hex size (`GameBoard`, `HexTileFigure`). */
export const shipLaneHexFraction = 0.34;

export interface ShipOnMapPlaced extends ShipOnMapView {
  /** Lane index from hex centre; 0 = centred. */
  readonly laneUnit: number;
}

function compareShipsForLane(a: ShipOnMapView, b: ShipOnMapView): number {
  if (a.seat !== b.seat) return a.seat - b.seat;
  const idA = a.instanceId ?? "";
  const idB = b.instanceId ?? "";
  return idA.localeCompare(idB);
}

/** Spread ships on a crowded hex: 1 centred, 2 split left/right, 3+ one lane unit apart. */
export function laneUnitOffset(index: number, count: number): number {
  if (count <= 1) return 0;
  if (count === 2) return index === 0 ? -1 : 1;
  const center = (count - 1) / 2;
  return index - center;
}

/** Assign lane offsets from hex occupancy; optional `laneOffset` on a ship overrides its slot. */
export function layoutShipsOnMap(ships: readonly ShipOnMapView[]): readonly ShipOnMapPlaced[] {
  const byHex = new Map<string, ShipOnMapView[]>();
  for (const ship of ships) {
    const key = axialKey(ship.q, ship.r);
    const group = byHex.get(key) ?? [];
    group.push(ship);
    byHex.set(key, group);
  }

  const placed: ShipOnMapPlaced[] = [];
  for (const group of byHex.values()) {
    const sorted = [...group].sort(compareShipsForLane);
    sorted.forEach((ship, index) => {
      placed.push({
        ...ship,
        laneUnit: ship.laneOffset ?? laneUnitOffset(index, sorted.length),
      });
    });
  }
  return placed;
}

export function shipLanePixelOffset(laneUnit: number, hexSize: number): number {
  return Math.round(hexSize * shipLaneHexFraction) * laneUnit;
}