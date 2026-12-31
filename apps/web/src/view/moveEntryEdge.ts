import {
  canLeaveThroughEdgeOntoFaceDown,
  isFullGateOnEdge,
  neighbourAcross,
  oppositeEdge,
} from "../components/hex/gateConnection";
import { axialKey, type EdgeName } from "../components/hex/hexGeometry";
import type { MapHexView } from "./mapView";

/** Edge on the destination hex that faces the hex the ship moved from (`MAP-6`). */
export function moveEntryEdgeOnDestination(
  map: readonly MapHexView[],
  origin: { readonly q: number; readonly r: number },
  dest: { readonly q: number; readonly r: number },
  speed: number,
): EdgeName | null {
  if (speed <= 0) {
    return null;
  }
  const gatesByTile = new Map(map.map((hex) => [axialKey(hex.q, hex.r), hex.gates] as const));
  const tileByKey = new Map(map.map((hex) => [axialKey(hex.q, hex.r), hex] as const));
  const originKey = axialKey(origin.q, origin.r);
  const destKey = axialKey(dest.q, dest.r);
  if (originKey === destKey || !tileByKey.has(originKey) || !tileByKey.has(destKey)) {
    return null;
  }

  const visited = new Map<string, number>();
  const parentEdgeFrom = new Map<string, EdgeName>();
  visited.set(originKey, 0);
  const queue: string[] = [originKey];

  while (queue.length > 0) {
    const key = queue.shift()!;
    const dist = visited.get(key)!;
    if (key === destKey) {
      const via = parentEdgeFrom.get(key);
      return via ? oppositeEdge(via) : null;
    }
    if (dist >= speed) {
      continue;
    }

    const hex = tileByKey.get(key);
    if (!hex) {
      continue;
    }

    for (const edge of hex.gates) {
      const neighbour = neighbourAcross(edge, hex.q, hex.r);
      const neighbourKey = axialKey(neighbour.q, neighbour.r);
      const neighbourHex = tileByKey.get(neighbourKey);
      if (!neighbourHex) {
        continue;
      }
      const connected =
        neighbourHex.tile.kind === "faceDown"
          ? canLeaveThroughEdgeOntoFaceDown(hex.q, hex.r, edge, gatesByTile)
          : isFullGateOnEdge(hex.q, hex.r, edge, gatesByTile);
      if (!connected) {
        continue;
      }

      const nextDist = dist + 1;
      if (nextDist > speed) {
        continue;
      }

      if (neighbourKey === destKey) {
        return oppositeEdge(edge);
      }

      const endsOnReveal = neighbourHex.tile.kind === "faceDown";
      if (endsOnReveal || nextDist >= speed) {
        continue;
      }

      const previous = visited.get(neighbourKey);
      if (previous === undefined || nextDist < previous) {
        visited.set(neighbourKey, nextDist);
        parentEdgeFrom.set(neighbourKey, edge);
        queue.push(neighbourKey);
      }
    }
  }

  return null;
}