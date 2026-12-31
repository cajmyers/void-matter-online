import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { axialKey } from "../components/hex/hexGeometry";
import {
  buildNexusHopDestinationPrompt,
  confirmTableNexusHop,
  nexusHopDestinationHexKeys,
} from "./applyTableNexusHop";
import { buildInteractBranchPrompt } from "./buildInteractBranchPrompt";

describe("nexusHopDestinationHexKeys", () => {
  it("lists other Outer Rim Nexus hexes only (`NEX-1`)", () => {
    const ship = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-a");
    expect(ship).toBeDefined();
    if (!ship) return;
    const keys = nexusHopDestinationHexKeys(
      midGame4SeatView.map,
      ship.mapPosition.q,
      ship.mapPosition.r,
    );
    expect(keys).not.toContain(axialKey(ship.mapPosition.q, ship.mapPosition.r));
    expect(keys).not.toContain(axialKey(0, 0));
    expect(keys.length).toBe(3);
  });
});

describe("confirmTableNexusHop", () => {
  it("moves the ship, pays one resource, and exhausts Interact", () => {
    const ship = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-a");
    expect(ship).toBeDefined();
    if (!ship) return;

    const branch = buildInteractBranchPrompt(
      midGame4SeatView,
      ship,
      "nexusHop",
      "hop-test",
    );
    expect(branch.kind).toBe("nexusHopDestination");
    if (branch.kind !== "nexusHopDestination") return;

    const destKey = branch.destinationHexKeys[0]!;
    const [destQRaw, destRRaw] = destKey.split(",");
    const destQ = Number(destQRaw);
    const destR = Number(destRRaw);
    expect(Number.isFinite(destQ) && Number.isFinite(destR)).toBe(true);

    const prompt = {
      kind: "nexusHopConfirm" as const,
      promptId: "hop-confirm",
      shipInstanceId: ship.instanceId,
      shipName: ship.displayName,
      destQ,
      destR,
      payResources: ["pc"] as const,
    };

    const snapshot = {
      ...midGame4SeatView,
      seats: midGame4SeatView.seats.map((row) =>
        row.seat === 1 ? { ...row, pool: { tc: 0, h3: 0, pc: 3, qp: 0 } } : row,
      ),
    };

    const next = confirmTableNexusHop(snapshot, prompt, "pc");
    expect(next).not.toBeNull();
    if (!next) return;

    const moved = next.viewerFleet.ships.find((row) => row.instanceId === ship.instanceId);
    expect(moved?.mapPosition).toEqual({ q: destQ, r: destR });
    const pool = next.seats.find((row) => row.seat === 1)?.pool;
    expect(pool?.pc).toBe(2);
    const interact = next.viewerFleet.generalActionTokens.find((row) => row.kind === "interact");
    expect(interact?.exhausted).toBe(true);
  });
});

describe("buildNexusHopDestinationPrompt", () => {
  it("stubs when the pool is empty", () => {
    const ship = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-a");
    expect(ship).toBeDefined();
    if (!ship) return;
    const view = {
      ...midGame4SeatView,
      seats: midGame4SeatView.seats.map((row) =>
        row.seat === 1 ? { ...row, pool: { tc: 0, h3: 0, pc: 0, qp: 0 } } : row,
      ),
    };
    const prompt = buildNexusHopDestinationPrompt(view, ship, "hop-empty");
    expect(prompt.kind).toBe("interactStub");
  });
});