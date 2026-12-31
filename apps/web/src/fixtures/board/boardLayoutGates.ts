import { axialKey, edgeDirections, edgeOrder, type Axial, type EdgeName } from "../../components/hex/hexGeometry";

/** Gates on an Outer Rim Nexus: every edge that faces an on-board neighbour (`MAP-5`). */
export function rimNexusGatesOnBoard(hexes: readonly Axial[], q: number, r: number): readonly EdgeName[] {
  const onMap = new Set(hexes.map((hex) => axialKey(hex.q, hex.r)));
  return edgeOrder.filter((edge) => {
    const direction = edgeDirections[edge];
    return onMap.has(axialKey(q + direction.q, r + direction.r));
  });
}