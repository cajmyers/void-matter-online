import type { SeatNumber } from "../../components/game/resources";
import type { Axial, EdgeName } from "../../components/hex/hexGeometry";
import type { MapHexView, MapTileView } from "../../view/mapView";

/** Fresh game board: central + outer start Nexuses revealed, all other hexes face-down (`§5.4` setup*). */
export function buildSetupMap(
  hexes: readonly Axial[],
  gatesForHex: (q: number, r: number, orientedEdges: readonly EdgeName[]) => readonly EdgeName[],
  seatAtRimNexus: (q: number, r: number) => SeatNumber | undefined,
): readonly MapHexView[] {
  return hexes.map((hex) => {
    const { q, r } = hex;
    let tile: MapTileView;
    if (q === 0 && r === 0) {
      tile = { kind: "nexusCentral" };
    } else {
      const seat = seatAtRimNexus(q, r);
      tile = seat !== undefined ? { kind: "nexusRim", seat } : { kind: "faceDown" };
    }
    return {
      q,
      r,
      tile,
      gates: gatesForHex(q, r, []),
    };
  });
}