import { playerShips } from "@void-matter/content";
import { describe, expect, it } from "vitest";
import { ownerGalleryAssetCardsById } from "../../fixtures/sectorAssetCards";
import type { FleetShipView } from "../../view/fleetView";
import { fleetShipLegalityIssues } from "../../view/fleetShipLegality";
import { midGame4SeatView } from "./midGame4Seat";
import { board4SeatHexes } from "../board/boardLayout4Seat";

function expectFleetLegal(ships: readonly FleetShipView[]) {
  for (const ship of ships) {
    const catalogue = playerShips.find((row) => row.id === ship.shipCatalogueId);
    expect(catalogue).toBeDefined();
    if (!catalogue) return;
    const issues = fleetShipLegalityIssues(catalogue, ship, ownerGalleryAssetCardsById);
    expect(issues, issues.map((row) => row.message).join("; ")).toEqual([]);
  }
}

describe("midGame4Seat fixture", () => {
  it("fills the 4-seat board (`MAP-1`)", () => {
    expect(midGame4SeatView.map).toHaveLength(board4SeatHexes.length);
    expect(midGame4SeatView.map).toHaveLength(37);
    expect(midGame4SeatView.seatCount).toBe(4);
  });

  it("includes shared market zones", () => {
    expect(midGame4SeatView.markets.sectors).toHaveLength(4);
    expect(midGame4SeatView.markets.crew.faceUpCrewIds.length).toBeGreaterThan(0);
  });

  it("includes player mat and rival fleet panels", () => {
    expect(midGame4SeatView.viewerMat.heldMissionIds.length).toBeGreaterThan(0);
    expect(midGame4SeatView.rivals).toHaveLength(3);
    expect(midGame4SeatView.rivals.some((rival) => rival.passed)).toBe(true);
    expect(midGame4SeatView.rivals.every((rival) => rival.ships.length > 0)).toBe(true);
    expect(midGame4SeatView.rivals.find((rival) => rival.seat === 2)?.ships).toHaveLength(2);
  });

  it("keeps every viewer and rival ship within crew, hull, cargo, and slot limits", () => {
    expectFleetLegal(midGame4SeatView.viewerFleet.ships);
    for (const rival of midGame4SeatView.rivals) {
      expectFleetLegal(rival.ships);
    }
  });

  it("includes viewer fleet linked to map ships", () => {
    expect(midGame4SeatView.viewerFleet.ships).toHaveLength(3);
    const mapIds = midGame4SeatView.ships
      .map((ship) => ship.instanceId)
      .filter((id): id is string => id !== undefined);
    expect(mapIds).toContain(midGame4SeatView.viewerFleet.selectedInstanceId);
  });

  it("auto-lanes stacks on Vulkan's Forge (you, Bot A, Bot C)", () => {
    const onForge = midGame4SeatView.ships.filter((ship) => ship.q === 1 && ship.r === 0);
    expect(onForge).toHaveLength(3);
    expect(onForge.map((ship) => ship.instanceId).sort()).toEqual([
      "seat1-corvette-b",
      "seat2-corvette-b",
      "seat4-corvette-b",
    ]);
  });

  it("matches one map badge per fleet ship for each seat", () => {
    const viewerIds = new Set(midGame4SeatView.viewerFleet.ships.map((ship) => ship.instanceId));
    const viewerMap = midGame4SeatView.ships.filter((ship) => ship.seat === midGame4SeatView.viewerFleet.seat);
    expect(viewerMap).toHaveLength(viewerIds.size);
    expect(viewerMap.map((ship) => ship.instanceId).sort()).toEqual([...viewerIds].sort());

    for (const rival of midGame4SeatView.rivals) {
      const rivalIds = new Set(rival.ships.map((ship) => ship.instanceId));
      const rivalMap = midGame4SeatView.ships.filter((ship) => ship.seat === rival.seat);
      expect(rivalMap).toHaveLength(rivalIds.size);
      expect(rivalMap.map((ship) => ship.instanceId).sort()).toEqual([...rivalIds].sort());
    }
  });

  it("places one Outer Rim Nexus per seat", () => {
    const rim = midGame4SeatView.map.filter((hex) => hex.tile.kind === "nexusRim");
    expect(rim).toHaveLength(4);
    expect(rim.map((hex) => (hex.tile.kind === "nexusRim" ? hex.tile.seat : 0)).sort()).toEqual([1, 2, 3, 4]);
  });
});