import type { MapTileView } from "./mapView";
import { anomalyGatesForName, planetGatesForName } from "./mapHexPresentation";

/** Printed gate pattern at rotation 0 before the revealing player orients (`MAP-6`). */
export function baseGatesForMapTile(tile: MapTileView): readonly import("../components/hex/hexGeometry").EdgeName[] | null {
  if (tile.kind === "planet") {
    return planetGatesForName(tile.planetName);
  }
  if (tile.kind === "anomaly") {
    return anomalyGatesForName(tile.anomalyName);
  }
  return null;
}