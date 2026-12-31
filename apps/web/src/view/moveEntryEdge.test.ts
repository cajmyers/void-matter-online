import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { moveEntryEdgeOnDestination } from "./moveEntryEdge";
import { playerShips } from "@void-matter/content";
import { deriveFleetShipStats } from "./fleetShipStats";
import { ownerGalleryAssetCardsById } from "../fixtures/sectorAssetCards";
import { findMidGameRevealedToFaceDownAdjacentPair, gameViewForAdjacentFaceDownMove } from "./orientMoveTestMap";

describe("moveEntryEdgeOnDestination", () => {
  it("returns an entry edge for an adjacent face-down hex in the lab map", () => {
    const pair = findMidGameRevealedToFaceDownAdjacentPair();
    expect(pair).not.toBeNull();
    if (!pair) return;
    const labView = gameViewForAdjacentFaceDownMove(pair.from, pair.to, "seat1-corvette-a");
    const ship = labView.viewerFleet.ships[0]!;
    const catalogue = playerShips.find((row) => row.id === ship.shipCatalogueId);
    expect(catalogue).toBeDefined();
    if (!catalogue) return;
    const stats = deriveFleetShipStats(catalogue, ship, ownerGalleryAssetCardsById);
    const edge = moveEntryEdgeOnDestination(
      labView.map,
      ship.mapPosition,
      { q: pair.to.q, r: pair.to.r },
      stats.speed,
    );
    expect(edge).toBeTruthy();
  });

  it("returns entry edge for adjacent revealed Steelhold Alpha", () => {
    const ship = midGame4SeatView.viewerFleet.ships[0]!;
    const catalogue = playerShips.find((row) => row.id === ship.shipCatalogueId);
    expect(catalogue).toBeDefined();
    if (!catalogue) return;
    const stats = deriveFleetShipStats(catalogue, ship, ownerGalleryAssetCardsById);
    const edge = moveEntryEdgeOnDestination(
      midGame4SeatView.map,
      ship.mapPosition,
      { q: -1, r: -1 },
      stats.speed,
    );
    expect(edge).toBe("TL");
  });
});