import { playerShips } from "@void-matter/content";
import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { ownerGalleryAssetCardsById } from "../fixtures/sectorAssetCards";
import { deriveFleetShipStats } from "./fleetShipStats";
import { reachableMoveHexKeys } from "./reachableMoveHexes";

describe("midGame4Seat move reachability", () => {
  it("Corvette A from start nexus has destinations", () => {
    const ship = midGame4SeatView.viewerFleet.ships[0]!;
    const catalogue = playerShips.find((row) => row.id === ship.shipCatalogueId);
    expect(catalogue).toBeDefined();
    if (!catalogue) return;
    const stats = deriveFleetShipStats(catalogue, ship, ownerGalleryAssetCardsById);
    const keys = reachableMoveHexKeys(midGame4SeatView.map, ship.mapPosition, stats.speed);
    expect(keys.length).toBeGreaterThanOrEqual(4);
    expect(keys).toContain("-1,-1");
  });
});