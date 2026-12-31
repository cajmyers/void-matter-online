import {
  canLeaveThroughEdgeOntoFaceDown,
  isFullGateOnEdge,
  neighbourAcross,
} from "../components/hex/gateConnection";
import { axialKey } from "../components/hex/hexGeometry";
import type { MapHexView } from "./mapView";

/** Legal Move destinations for fixture board highlights (`MAP-5`; ends entering face-down). */
export function reachableMoveHexKeys(
  map: readonly MapHexView[],
  origin: { readonly q: number; readonly r: number },
  speed: number,
): readonly string[] {
  if (speed <= 0) {
    return [];
  }
  const gatesByTile = new Map(map.map((hex) => [axialKey(hex.q, hex.r), hex.gates] as const));
  const tileByKey = new Map(map.map((hex) => [axialKey(hex.q, hex.r), hex] as const));
  const originKey = axialKey(origin.q, origin.r);
  if (!tileByKey.has(originKey)) {
    return [];
  }

  const destinations = new Set<string>();
  const visited = new Map<string, number>();
  visited.set(originKey, 0);
  const queue: string[] = [originKey];

  while (queue.length > 0) {
    const key = queue.shift()!;
    const dist = visited.get(key)!;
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

      if (neighbourKey !== originKey) {
        destinations.add(neighbourKey);
      }

      const endsOnReveal = neighbourHex.tile.kind === "faceDown";
      if (endsOnReveal || nextDist >= speed) {
        continue;
      }

      const previous = visited.get(neighbourKey);
      if (previous === undefined || nextDist < previous) {
        visited.set(neighbourKey, nextDist);
        queue.push(neighbourKey);
      }
    }
  }

  return [...destinations];
}