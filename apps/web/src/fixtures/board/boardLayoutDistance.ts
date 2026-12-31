import type { Axial } from "../../components/hex/hexGeometry";

/** Cube-coordinate hex distance (`MAP-1` equidistant-start check, technical-proposal Q1). */
export function hexDistance(a: Axial, b: Axial): number {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  const ds = -dq - dr;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(ds)) / 2;
}

export function startNexusDistancesFromCentral(
  central: Axial,
  starts: readonly Axial[],
): readonly number[] {
  return starts.map((start) => hexDistance(start, central));
}

export function allStartsEquidistantFromCentral(central: Axial, starts: readonly Axial[]): boolean {
  if (starts.length === 0) return true;
  const distances = startNexusDistancesFromCentral(central, starts);
  return distances.every((distance) => distance === distances[0]);
}