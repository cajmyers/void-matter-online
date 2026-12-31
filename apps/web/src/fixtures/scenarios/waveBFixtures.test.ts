import { describe, expect, it } from "vitest";
import { loadTableScenario } from "./scenarioRegistry";
import { blockadeView } from "./blockade";
import { tileOrientationView } from "./tileOrientation";

describe("wave B table scenarios", () => {
  it("blockade pins viewer and rival on the Central Nexus", () => {
    const central = blockadeView.ships.filter((ship) => ship.q === 0 && ship.r === 0);
    expect(central).toHaveLength(2);
    expect(central.every((ship) => ship.pinned)).toBe(true);
    expect(blockadeView.pending?.kind).toBe("chooseInteractKind");
    if (blockadeView.pending?.kind === "chooseInteractKind") {
      expect(blockadeView.pending.interactBlocked).toBe("opposingShips");
    }
  });

  it("tileOrientation exposes a pending orientTile prompt on a revealed entry", () => {
    const pending = tileOrientationView.pending;
    expect(pending?.kind).toBe("orientTile");
    if (pending?.kind !== "orientTile") {
      return;
    }
    const hex = tileOrientationView.map.find((row) => row.q === pending.hexQ && row.r === pending.hexR);
    expect(hex?.tile.kind).not.toBe("faceDown");
    expect(pending.rotationSteps.length).toBeGreaterThan(0);
  });

  it("loads wave B scenarios through the registry", () => {
    for (const id of ["blockade", "tileOrientation"] as const) {
      expect(loadTableScenario(id).scenarioId).toBe(id);
    }
  });
});