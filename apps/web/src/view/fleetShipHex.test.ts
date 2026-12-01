import { describe, expect, it } from "vitest";
import type { ShipOnMapView } from "./mapView";
import { hasOpposingShipsInHex, isOpposingShipMarker } from "./fleetShipHex";

describe("isOpposingShipMarker", () => {
  it("treats another player seat as opposing", () => {
    const rival: ShipOnMapView = { q: 0, r: 0, seat: 2, instanceId: "seat2-a" };
    expect(isOpposingShipMarker(rival, 1)).toBe(true);
    expect(isOpposingShipMarker({ ...rival, seat: 1 }, 1)).toBe(false);
  });

  it("treats enemy faction ships as opposing every seat", () => {
    const enemy: ShipOnMapView = { q: 0, r: 0, seat: 1, enemyFactionId: "iron" };
    expect(isOpposingShipMarker(enemy, 1)).toBe(true);
    expect(isOpposingShipMarker(enemy, 4)).toBe(true);
  });
});

describe("hasOpposingShipsInHex", () => {
  it("blocks when an enemy shares the hex", () => {
    const ships: ShipOnMapView[] = [
      { q: 1, r: 0, seat: 1, instanceId: "player" },
      { q: 1, r: 0, seat: 1, enemyFactionId: "swarm" },
    ];
    expect(hasOpposingShipsInHex(ships, 1, 0, 1)).toBe(true);
  });
});