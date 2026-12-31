import { axialKey } from "../../components/hex/hexGeometry";
import type { MapTileView } from "../../view/mapView";

/** Face-down stack under hexes not pre-revealed on the 2-seat mid-game fixture. */
export const midGame2SeatUndiscoveredTiles: Readonly<Record<string, MapTileView>> = {
  [axialKey(-1, -1)]: { kind: "planet", planetName: "Caelum Mining Hub" },
  [axialKey(1, -1)]: { kind: "anomaly", anomalyName: "Dense Asteroid Field" },
  [axialKey(-1, 1)]: { kind: "planet", planetName: "Neptunia Prime" },
  [axialKey(1, 1)]: { kind: "planet", planetName: "Nova Forge" },
  [axialKey(-2, 0)]: { kind: "anomaly", anomalyName: "Volatile Helium Nebula" },
  [axialKey(2, 0)]: { kind: "planet", planetName: "Gorgon Prime" },
};