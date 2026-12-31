import { describe, expect, it } from "vitest";
import { allStartsEquidistantFromCentral, startNexusDistancesFromCentral } from "./boardLayoutDistance";
import { board2SeatHexes, board2SeatRowWidths, centralNexus2Seat, outerRimNexus2Seat } from "./boardLayout2Seat";
import {
  board3SeatHexes,
  board3SeatRows,
  board3SeatRowWidths,
  centralNexus3Seat,
  outerRimNexus3Seat,
} from "./boardLayout3Seat";
import { board4SeatHexes, outerRimNexusCoord } from "./boardLayout4Seat";

describe("board layout data (MAP-1, Q1)", () => {
  it("2-seat: 19 hexes, row widths, opposite-corner starts equidistant from centre", () => {
    expect(board2SeatHexes).toHaveLength(19);
    expect([...board2SeatRowWidths]).toEqual([3, 4, 5, 4, 3]);
    const starts = [outerRimNexus2Seat(1), outerRimNexus2Seat(2)];
    expect(allStartsEquidistantFromCentral(centralNexus2Seat, starts)).toBe(true);
    expect(startNexusDistancesFromCentral(centralNexus2Seat, starts)).toEqual([2, 2]);
  });

  it("4-seat: 37 hexes and equidistant starts from Appendix A", () => {
    expect(board4SeatHexes).toHaveLength(37);
    const starts = ([1, 2, 3, 4] as const).map((seat) => outerRimNexusCoord(seat));
    expect(allStartsEquidistantFromCentral({ q: 0, r: 0 }, starts)).toBe(true);
  });

  it("3-seat: rows sit where the owner's diagram draws them (Q18)", () => {
    expect(board3SeatHexes).toHaveLength(28);
    expect([...board3SeatRowWidths]).toEqual([2, 4, 5, 6, 5, 4, 2]);
    // Left edge of each row, in hex widths right of the leftmost hex, as drawn.
    const leftEdges = board3SeatRows.map((row) => row.qStart + row.r / 2);
    const leftmost = Math.min(...leftEdges);
    expect(leftEdges.map((edge) => edge - leftmost)).toEqual([3.5, 2, 0.5, 0, 0.5, 2, 3.5]);
  });

  it("3-seat: starts are all three steps from the Central Nexus", () => {
    const starts = ([1, 2, 3] as const).map((seat) => outerRimNexus3Seat(seat));
    expect(startNexusDistancesFromCentral(centralNexus3Seat, starts)).toEqual([3, 3, 3]);
    for (const start of starts) expect(board3SeatHexes).toContainEqual(start);
  });
});
