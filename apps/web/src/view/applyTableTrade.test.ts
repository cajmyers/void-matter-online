import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { buildTradeCargoPrompt } from "./buildTradeCargoPrompt";
import { confirmTableTrade, isTradeConfirmPayloadValid } from "./applyTableTrade";

describe("confirmTableTrade", () => {
  it("delivers cargo to the pool, locks demand, and exhausts Trade token", () => {
    const ship = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-c");
    expect(ship).toBeDefined();
    if (!ship) return;
    const prompt = buildTradeCargoPrompt(
      midGame4SeatView.map,
      midGame4SeatView.ships,
      midGame4SeatView.viewerSeat,
      ship,
      "trade-test-1",
    );
    expect(prompt?.kind).toBe("tradeCargo");
    if (!prompt || prompt.kind !== "tradeCargo" || !prompt.context) return;

    const payload = { harvest: {}, deliver: { qp: 1 } };
    expect(isTradeConfirmPayloadValid(payload, prompt.context)).toBe(true);

    const next = confirmTableTrade(midGame4SeatView, prompt, payload);
    expect(next).not.toBeNull();
    if (!next) return;

    const updatedShip = next.viewerFleet.ships.find((row) => row.instanceId === ship.instanceId);
    expect(updatedShip?.cargoResourceIds).toEqual(["tc"]);
    const you = next.seats.find((row) => row.seat === 1);
    expect(you?.pool.qp).toBe(1);
    const hex = next.map.find((row) => row.q === -1 && row.r === 0);
    expect(hex?.tile.kind).toBe("planet");
    if (hex?.tile.kind === "planet") {
      expect(hex.tile.lockedDemand).toBe(2);
    }
    const tradeToken = next.viewerFleet.generalActionTokens.find((row) => row.kind === "trade");
    expect(tradeToken?.exhausted).toBe(true);
  });

  it("delivers then harvests in one trade action", () => {
    const ship = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-c");
    expect(ship).toBeDefined();
    if (!ship) return;
    const prompt = buildTradeCargoPrompt(
      midGame4SeatView.map,
      midGame4SeatView.ships,
      midGame4SeatView.viewerSeat,
      ship,
      "trade-test-2",
    );
    if (!prompt || prompt.kind !== "tradeCargo" || !prompt.context) return;

    const payload = { harvest: { tc: 1 }, deliver: { qp: 1 } };
    expect(isTradeConfirmPayloadValid(payload, prompt.context)).toBe(true);
    const next = confirmTableTrade(midGame4SeatView, prompt, payload);
    expect(next).not.toBeNull();
    if (!next) return;
    const updatedShip = next.viewerFleet.ships.find((row) => row.instanceId === ship.instanceId);
    expect(updatedShip?.cargoResourceIds).toEqual(["tc", "tc"]);
    const hex = next.map.find((row) => row.q === -1 && row.r === 0);
    if (hex?.tile.kind === "planet") {
      expect(hex.tile.lockedSupply).toBe(2);
      expect(hex.tile.lockedDemand).toBe(2);
    }
  });

  it("harvest-only fills cargo and locks supply", () => {
    const base = {
      ...midGame4SeatView,
      viewerFleet: {
        ...midGame4SeatView.viewerFleet,
        ships: midGame4SeatView.viewerFleet.ships.map((row) =>
          row.instanceId === "seat1-corvette-c"
            ? { ...row, cargoResourceIds: ["qp"] as const }
            : row,
        ),
      },
    };
    const ship = base.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-c");
    expect(ship).toBeDefined();
    if (!ship) return;
    const prompt = buildTradeCargoPrompt(base.map, base.ships, base.viewerSeat, ship, "trade-test-3");
    if (!prompt || prompt.kind !== "tradeCargo" || !prompt.context) return;

    const payload = { harvest: { tc: 1 }, deliver: {} };
    expect(isTradeConfirmPayloadValid(payload, prompt.context)).toBe(true);
    const next = confirmTableTrade(base, prompt, payload);
    expect(next).not.toBeNull();
    if (!next) return;
    const updatedShip = next.viewerFleet.ships.find((row) => row.instanceId === ship.instanceId);
    expect(updatedShip?.cargoResourceIds).toEqual(["qp", "tc"]);
    const you = next.seats.find((row) => row.seat === 1);
    expect(you?.pool.qp).toBe(0);
    const hex = next.map.find((row) => row.q === -1 && row.r === 0);
    if (hex?.tile.kind === "planet") {
      expect(hex.tile.lockedSupply).toBe(2);
    }
  });
});