import { playerShips } from "@void-matter/content";
import { describe, expect, it } from "vitest";
import { ownerGalleryAssetCardsById } from "../fixtures/sectorAssetCards";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { deriveFleetShipStats } from "./fleetShipStats";
import { isTradeTokenDisabled, tradeLegalityForShip } from "./fleetShipTrade";

function statsFor(instanceId: string) {
  const ship = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === instanceId);
  expect(ship).toBeDefined();
  if (!ship) throw new Error("missing ship");
  const catalogue = playerShips.find((row) => row.id === ship.shipCatalogueId);
  expect(catalogue).toBeDefined();
  if (!catalogue) throw new Error("missing catalogue");
  return deriveFleetShipStats(catalogue, ship, ownerGalleryAssetCardsById);
}

describe("tradeLegalityForShip", () => {
  it("blocks Trade on a Nexus", () => {
    const ship = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-a");
    expect(ship).toBeDefined();
    if (!ship) return;
    const legality = tradeLegalityForShip(
      midGame4SeatView.map,
      midGame4SeatView.ships,
      midGame4SeatView.viewerSeat,
      ship,
      statsFor("seat1-corvette-a"),
    );
    expect(legality.legal).toBe(false);
    expect(legality.reason).toBe("notOnPlanet");
  });

  it("blocks Trade on Vulkan's Forge while rival ships share the hex (`TRD-2`)", () => {
    const ship = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-b");
    expect(ship).toBeDefined();
    if (!ship) return;
    const legality = tradeLegalityForShip(
      midGame4SeatView.map,
      midGame4SeatView.ships,
      midGame4SeatView.viewerSeat,
      ship,
      statsFor("seat1-corvette-b"),
    );
    expect(legality.legal).toBe(false);
    expect(legality.reason).toBe("opposingShips");
  });

  it("allows deliver on Aethel-9 with matching cargo", () => {
    const ship = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-c");
    expect(ship).toBeDefined();
    if (!ship) return;
    const legality = tradeLegalityForShip(
      midGame4SeatView.map,
      midGame4SeatView.ships,
      midGame4SeatView.viewerSeat,
      ship,
      statsFor("seat1-corvette-c"),
    );
    expect(legality.legal).toBe(true);
    expect(legality.context?.planetName).toBe("Aethel-9");
    expect(legality.context?.canDeliver).toBe(true);
  });
});

describe("isTradeTokenDisabled", () => {
  it("disables on Nexus; enables on planet with cargo", () => {
    const nexusShip = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-a");
    const planetShip = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-c");
    expect(nexusShip && planetShip).toBeTruthy();
    if (!nexusShip || !planetShip) return;
    expect(
      isTradeTokenDisabled(
        midGame4SeatView.map,
        midGame4SeatView.ships,
        midGame4SeatView.viewerSeat,
        nexusShip,
        statsFor("seat1-corvette-a"),
        false,
      ),
    ).toBe(true);
    expect(
      isTradeTokenDisabled(
        midGame4SeatView.map,
        midGame4SeatView.ships,
        midGame4SeatView.viewerSeat,
        planetShip,
        statsFor("seat1-corvette-c"),
        false,
      ),
    ).toBe(false);
  });
});