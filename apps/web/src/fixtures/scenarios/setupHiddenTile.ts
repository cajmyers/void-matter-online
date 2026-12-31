import type { MapTileView } from "../../view/mapView";

/** Placeholder body when a setup scenario reveals a face-down hex (fixture-only). */
export function setupHiddenTileAt(_q: number, _r: number): MapTileView {
  return { kind: "planet", planetName: "Aethel-9" };
}