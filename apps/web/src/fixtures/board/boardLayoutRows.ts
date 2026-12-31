import type { Axial } from "../../components/hex/hexGeometry";

export interface BoardRowSpec {
  readonly r: number;
  readonly width: number;
  readonly qStart: number;
}

export function hexesFromRowSpecs(specs: readonly BoardRowSpec[]): readonly Axial[] {
  return specs.flatMap(({ r, width, qStart }) =>
    Array.from({ length: width }, (_, index) => ({ q: qStart + index, r })),
  );
}

export function rowWidthsFromHexes(hexes: readonly Axial[]): readonly number[] {
  const rowIndexes = [...new Set(hexes.map((hex) => hex.r))].sort((a, b) => a - b);
  return rowIndexes.map((r) => hexes.filter((hex) => hex.r === r).length);
}