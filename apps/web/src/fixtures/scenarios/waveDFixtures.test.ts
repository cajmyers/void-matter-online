import { describe, expect, it } from "vitest";
import { loadTableScenario } from "./scenarioRegistry";
import { botTurnPlaybackView } from "./botTurnPlayback";
import { gameOverView } from "./gameOver";
import { maintenanceStepView } from "./maintenanceStep";
import { strandedView } from "./stranded";

describe("wave D table chrome scenarios", () => {
  it("botTurnPlayback is on a rival seat with banner copy", () => {
    expect(botTurnPlaybackView.activeSeat).not.toBe(botTurnPlaybackView.viewerSeat);
    expect(botTurnPlaybackView.botTurnAction).toMatch(/Interact/);
  });

  it("maintenanceStep is Maintenance with a catalog step", () => {
    expect(maintenanceStepView.phase).toBe("Maintenance");
    expect(maintenanceStepView.maintenanceStep).toBe("Market Shift");
  });

  it("gameOver marks a three-VM winner", () => {
    expect(gameOverView.gameOver?.winnerLabel).toBeTruthy();
    const winner = gameOverView.seats.find((row) => row.vmTaken >= 3);
    expect(winner).toBeDefined();
  });

  it("stranded flags the viewer seat", () => {
    expect(strandedView.stranded?.seatLabel).toBe("You");
  });

  it("loads wave D scenarios through the registry", () => {
    for (const id of ["botTurnPlayback", "maintenanceStep", "gameOver", "stranded"] as const) {
      expect(loadTableScenario(id).scenarioId).toBe(id);
    }
  });
});