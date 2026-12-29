import { rotateEdges, type EdgeName } from "../components/hex/hexGeometry";

/** Legal rotation steps when orienting a newly revealed tile (`MAP-6`). */
export function legalMap6RotationSteps(
  baseGates: readonly EdgeName[],
  entryEdge: EdgeName,
): readonly number[] {
  const legal: number[] = [];
  for (let steps = 0; steps < 6; steps += 1) {
    const rotated = rotateEdges(baseGates, steps);
    if (rotated.includes(entryEdge)) {
      legal.push(steps);
    }
  }

  const seen = new Set<string>();
  return legal.filter((steps) => {
    const signature = rotateEdges(baseGates, steps).join(",");
    if (seen.has(signature)) {
      return false;
    }
    seen.add(signature);
    return true;
  });
}