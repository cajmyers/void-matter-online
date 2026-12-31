import { describe, expect, it } from "vitest";
import { board2SeatHexes } from "../board/boardLayout2Seat";
import { board4SeatHexes } from "../board/boardLayout4Seat";
import { loadTableScenario } from "./scenarioRegistry";
import { setup2SeatView } from "./setup2Seat";
import { setup4SeatView } from "./setup4Seat";
import { midGame2SeatView } from "./midGame2Seat";

describe("wave A table scenarios", () => {
  it("setup2Seat has 19 hexes with only nexuses revealed", () => {
    expect(setup2SeatView.map).toHaveLength(board2SeatHexes.length);
    const faceDown = setup2SeatView.map.filter((hex) => hex.tile.kind === "faceDown");
    const nexuses = setup2SeatView.map.filter(
      (hex) => hex.tile.kind === "nexusCentral" || hex.tile.kind === "nexusRim",
    );
    expect(faceDown.length).toBe(board2SeatHexes.length - nexuses.length);
    expect(nexuses).toHaveLength(3);
  });

  it("setup4Seat has 37 hexes with four rim start nexuses", () => {
    expect(setup4SeatView.map).toHaveLength(board4SeatHexes.length);
    const rim = setup4SeatView.map.filter((hex) => hex.tile.kind === "nexusRim");
    expect(rim).toHaveLength(4);
    expect(setup4SeatView.seatCount).toBe(4);
  });

  it("midGame2Seat is a two-seat mid-game fixture", () => {
    expect(midGame2SeatView.seatCount).toBe(2);
    expect(midGame2SeatView.gameRound).toBeGreaterThan(1);
    const revealed = midGame2SeatView.map.filter((hex) => hex.tile.kind !== "faceDown");
    expect(revealed.length).toBeGreaterThan(3);
  });

  it("loads wave A scenarios through the registry", () => {
    for (const id of ["setup2Seat", "setup4Seat", "midGame2Seat", "midGame4Seat"] as const) {
      expect(loadTableScenario(id).scenarioId).toBe(id);
    }
  });
});