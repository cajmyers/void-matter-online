import {
  canLeaveThroughEdgeOntoFaceDown,
  isFullGateOnEdge,
  neighbourAcross,
} from "../components/hex/gateConnection";
import { axialKey } from "../components/hex/hexGeometry";
import { midGame4SeatHiddenTileAt, midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { midGame4SeatViewerFleet } from "../fixtures/scenarios/midGame4SeatFleet";
import type { GameView } from "./gameView";
import type { MapHexView } from "./mapView";

export function findMidGameRevealedToFaceDownAdjacentPair(): {
  readonly from: MapHexView;
  readonly to: MapHexView;
} | null {
  const gatesByTile = new Map(
    midGame4SeatView.map.map((hex) => [axialKey(hex.q, hex.r), hex.gates] as const),
  );
  const byKey = new Map(midGame4SeatView.map.map((hex) => [axialKey(hex.q, hex.r), hex] as const));

  for (const from of midGame4SeatView.map) {
    if (from.tile.kind === "faceDown") {
      continue;
    }
    for (const edge of from.gates) {
      const neighborCoord = neighbourAcross(edge, from.q, from.r);
      const to = byKey.get(axialKey(neighborCoord.q, neighborCoord.r));
      if (to?.tile.kind !== "faceDown") {
        continue;
      }
      if (
        canLeaveThroughEdgeOntoFaceDown(from.q, from.r, edge, gatesByTile) &&
        midGame4SeatHiddenTileAt(to.q, to.r)
      ) {
        return { from, to };
      }
    }
  }
  return null;
}

/** Minimal `GameView` slice: one viewer ship on `from`, adjacent face-down `to`. */
export function gameViewForAdjacentFaceDownMove(
  from: MapHexView,
  to: MapHexView,
  shipInstanceId: string,
): GameView {
  const shipRow = midGame4SeatViewerFleet.ships.find((row) => row.instanceId === shipInstanceId);
  if (!shipRow) {
    throw new Error(`Unknown ship ${shipInstanceId}`);
  }
  return {
    ...midGame4SeatView,
    map: [from, to],
    ships: [{ q: from.q, r: from.r, seat: 1, instanceId: shipInstanceId }],
    viewerFleet: {
      ...midGame4SeatViewerFleet,
      ships: [
        {
          ...shipRow,
          mapPosition: { q: from.q, r: from.r },
          moveTokenExhausted: undefined,
        },
      ],
    },
  };
}