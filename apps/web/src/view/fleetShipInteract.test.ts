import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { nexusInteractKindsForTile } from "./nexusInteractKind";
import {
  buildInteractPrompt,
  interactKindsForShip,
  isInteractTokenDisabled,
} from "./fleetShipInteract";

describe("fleetShipInteract", () => {
  const { map, ships, viewerSeat, viewerFleet } = midGame4SeatView;

  it("offers no Interact kinds on Aethel-9 (Trade only)", () => {
    const corvetteC = viewerFleet.ships.find((row) => row.displayName === "Corvette C");
    expect(corvetteC).toBeDefined();
    expect(interactKindsForShip(map, ships, viewerSeat, corvetteC!)).toEqual([]);
    const prompt = buildInteractPrompt(map, ships, viewerSeat, corvetteC!, "i-c");
    if (prompt.kind !== "chooseInteractKind") {
      throw new Error("expected chooseInteractKind");
    }
    expect(prompt.kinds).toEqual([]);
    expect(prompt.interactBlocked).toBeUndefined();
  });

  it("disables officer Interact on a planet (Scout on Corvette C)", () => {
    const corvetteC = viewerFleet.ships.find((row) => row.displayName === "Corvette C");
    expect(corvetteC?.crewCatalogueIds).toContain("scout");
    expect(isInteractTokenDisabled(map, ships, viewerSeat, corvetteC!, false)).toBe(true);
  });

  it("offers Nexus kinds on the seat 1 Outer Rim Nexus", () => {
    const corvetteA = viewerFleet.ships.find((row) => row.displayName === "Corvette A");
    expect(corvetteA).toBeDefined();
    const rimTile = map.find(
      (hex) => hex.q === corvetteA!.mapPosition.q && hex.r === corvetteA!.mapPosition.r,
    )?.tile;
    expect(rimTile?.kind).toBe("nexusRim");
    expect(interactKindsForShip(map, ships, viewerSeat, corvetteA!)).toEqual(
      rimTile?.kind === "nexusRim" ? nexusInteractKindsForTile(rimTile) : [],
    );
  });
});