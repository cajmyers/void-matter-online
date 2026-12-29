import { axialKey } from "../../components/hex/hexGeometry";
import type { MapTileView } from "../../view/mapView";

/** True tile under face-down hexes when uncovered on `#/` (not pre-revealed on the map). */
export const midGame4SeatUndiscoveredTiles: Readonly<Record<string, MapTileView>> = {
  [axialKey(0, -2)]: { kind: "planet", planetName: "Neptunia Prime" },
  [axialKey(-2, -2)]: { kind: "planet", planetName: "Nova Forge" },
};