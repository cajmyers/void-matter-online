import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import type { GameView } from "./gameView";
import { buildInteractPrompt } from "./fleetShipInteract";
import { buildUpgradePayPrompt, confirmTableUpgradePurchase } from "./applyTableUpgrade";

describe("confirmTableUpgradePurchase", () => {
  it("installs a market card and exhausts Interact at the seat 1 Nexus", () => {
    const ship = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-a");
    expect(ship).toBeDefined();
    if (!ship) return;

    const view: GameView = {
      ...midGame4SeatView,
      seats: midGame4SeatView.seats.map((row) =>
        row.seat === 1 ? { ...row, pool: { tc: 5, h3: 5, pc: 5, qp: 5 } } : row,
      ),
      viewerFleet: {
        ...midGame4SeatView.viewerFleet,
        ships: midGame4SeatView.viewerFleet.ships.map((row) =>
          row.instanceId === ship.instanceId ? { ...row, installedComponentIds: [] } : row,
        ),
      },
    };

    const choose = buildInteractPrompt(
      view.map,
      view.ships,
      view.viewerSeat,
      { ...ship, installedComponentIds: [] },
      "interact-choose",
    );
    expect(choose.kind).toBe("chooseInteractKind");

    const pay = buildUpgradePayPrompt(
      view,
      ship.instanceId,
      ship.displayName,
      "s1",
      "laser-cannon",
      "upgrade-pay",
    );
    expect(pay?.kind).toBe("payCost");
    if (!pay || pay.kind !== "payCost") return;

    const next = confirmTableUpgradePurchase(view, pay);
    expect(next).not.toBeNull();
    if (!next) return;

    const updated = next.viewerFleet.ships.find((row) => row.instanceId === ship.instanceId);
    expect(updated?.installedComponentIds).toContain("laser-cannon");
    const interact = next.viewerFleet.generalActionTokens.find((row) => row.kind === "interact");
    expect(interact?.exhausted).toBe(true);
    const s1 = next.markets.sectors.find((row) => row.sectorDeck === "s1");
    expect(s1?.faceUpCardIds).not.toContain("laser-cannon");
  });
});