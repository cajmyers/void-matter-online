import { axialKey, edgeOrder, type Axial, type EdgeName } from "../../components/hex/hexGeometry";
import { hexesFromRowSpecs, rowWidthsFromHexes, type BoardRowSpec } from "./boardLayoutRows";
import { rimNexusGatesOnBoard } from "./boardLayoutGates";

export const centralNexus3Seat: Axial = { q: 0, r: 0 };

export type Board3SeatSlot = 1 | 2 | 3;

/** `MAP-1`, `Q18`: the owner's 3-player diagram, row by row from the top. */
export const board3SeatRows: readonly BoardRowSpec[] = [
  { r: -3, width: 2, qStart: 2 },
  { r: -2, width: 4, qStart: 0 },
  { r: -1, width: 5, qStart: -2 },
  { r: 0, width: 6, qStart: -3 },
  { r: 1, width: 5, qStart: -3 },
  { r: 2, width: 4, qStart: -2 },
  { r: 3, width: 2, qStart: -1 },
];

export const board3SeatHexes: readonly Axial[] = hexesFromRowSpecs(board3SeatRows);

export const board3SeatRowWidths = rowWidthsFromHexes(board3SeatHexes);

/** N1 top right, N2 far left, N3 bottom right. */
export const outerRimNexus3SeatBySeat: Readonly<Record<Board3SeatSlot, Axial>> = {
  1: { q: 3, r: -3 },
  2: { q: -3, r: 0 },
  3: { q: 0, r: 3 },
};

export function outerRimNexus3Seat(seat: Board3SeatSlot): Axial {
  return outerRimNexus3SeatBySeat[seat];
}

export function seatAtOuterRimNexus3Seat(q: number, r: number): Board3SeatSlot | undefined {
  for (const seat of [1, 2, 3] as const) {
    const coord = outerRimNexus3SeatBySeat[seat];
    if (coord.q === q && coord.r === r) return seat;
  }
  return undefined;
}

export function gatesForBoard3SeatHex(q: number, r: number, orientedEdges: readonly EdgeName[] = []): readonly EdgeName[] {
  if (q === centralNexus3Seat.q && r === centralNexus3Seat.r) return edgeOrder;
  if (seatAtOuterRimNexus3Seat(q, r) !== undefined) {
    return rimNexusGatesOnBoard(board3SeatHexes, q, r);
  }
  return orientedEdges;
}

export function board3SeatAxialKeys(): ReadonlySet<string> {
  return new Set(board3SeatHexes.map((hex) => axialKey(hex.q, hex.r)));
}
