import { axialKey, edgeOrder, hexDisc, type Axial, type EdgeName } from "../../components/hex/hexGeometry";
import { rowWidthsFromHexes } from "./boardLayoutRows";
import { rimNexusGatesOnBoard } from "./boardLayoutGates";

/** `MAP-1`: 2-player board is a radius-2 disc (19 hexes, rows 3-4-5-4-3). */
export const board2SeatRadius = 2;

export const board2SeatHexes: readonly Axial[] = hexDisc(board2SeatRadius);

export const centralNexus2Seat: Axial = { q: 0, r: 0 };

export type Board2SeatSlot = 1 | 2;

const outerRimNexusBySeat: Readonly<Record<Board2SeatSlot, Axial>> = {
  1: { q: 0, r: -2 },
  2: { q: 0, r: 2 },
};

export const board2SeatRowWidths = rowWidthsFromHexes(board2SeatHexes);

export function outerRimNexus2Seat(seat: Board2SeatSlot): Axial {
  return outerRimNexusBySeat[seat];
}

export function seatAtOuterRimNexus2Seat(q: number, r: number): Board2SeatSlot | undefined {
  for (const seat of [1, 2] as const) {
    const coord = outerRimNexusBySeat[seat];
    if (coord.q === q && coord.r === r) return seat;
  }
  return undefined;
}

export function gatesForBoard2SeatHex(q: number, r: number, orientedEdges: readonly EdgeName[] = []): readonly EdgeName[] {
  if (q === 0 && r === 0) return edgeOrder;
  if (seatAtOuterRimNexus2Seat(q, r) !== undefined) {
    return rimNexusGatesOnBoard(board2SeatHexes, q, r);
  }
  return orientedEdges;
}

export function board2SeatAxialKeys(): ReadonlySet<string> {
  return new Set(board2SeatHexes.map((hex) => axialKey(hex.q, hex.r)));
}