import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { exhaustOfficerCrewToken, exhaustTokenAfterAction } from "./applyTableActionTokens";
import { exhaustFleetInteractToken } from "./applyTableInteract";

describe("applyTableActionTokens (ACT-1)", () => {
  it("exhausts only the officer token when an officer action completes", () => {
    const ship = midGame4SeatView.viewerFleet.ships.find((row) => row.crewCatalogueIds.includes("scout"));
    expect(ship).toBeDefined();
    const crewId = "scout";
    const after = exhaustTokenAfterAction(midGame4SeatView, ship!.instanceId, "interact", crewId);
    const updated = after.viewerFleet.ships.find((row) => row.instanceId === ship!.instanceId);
    expect(updated?.crewTokenExhausted?.[crewId]).toBe(true);
    const generalInteract = after.viewerFleet.generalActionTokens.find((token) => token.kind === "interact");
    expect(generalInteract?.exhausted).toBeFalsy();
  });

  it("exhausts fleet Interact when no officer source is recorded", () => {
    const after = exhaustFleetInteractToken(midGame4SeatView);
    const generalInteract = after.viewerFleet.generalActionTokens.find((token) => token.kind === "interact");
    expect(generalInteract?.exhausted).toBe(true);
  });

  it("marks one officer crew id on the ship", () => {
    const ship = midGame4SeatView.viewerFleet.ships[0]!;
    const after = exhaustOfficerCrewToken(midGame4SeatView, ship.instanceId, "pilot");
    const updated = after.viewerFleet.ships.find((row) => row.instanceId === ship.instanceId);
    expect(updated?.crewTokenExhausted?.pilot).toBe(true);
    expect(updated?.moveTokenExhausted).not.toBe(true);
  });
});