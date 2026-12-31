import { describe, expect, it } from "vitest";
import { midGame4SeatHiddenTileAt, midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { confirmTableMoveDestination, confirmTableOrientTile } from "./applyTableMove";
import { buildMoveDestinationPrompt } from "./buildMoveDestinationPrompt";
import {
  findMidGameRevealedToFaceDownAdjacentPair,
  gameViewForAdjacentFaceDownMove,
} from "./orientMoveTestMap";

describe("confirmTableMoveDestination", () => {
  it("moves ship and exhausts Move token on a revealed hex", () => {
    const ship = midGame4SeatView.viewerFleet.ships[0]!;
    const prompt = buildMoveDestinationPrompt(
      midGame4SeatView.map,
      midGame4SeatView.ships,
      midGame4SeatView.viewerSeat,
      ship,
      "test-move",
    );
    expect(prompt?.kind).toBe("moveDestination");
    if (!prompt || prompt.kind !== "moveDestination") return;

    const result = confirmTableMoveDestination(
      midGame4SeatView,
      prompt,
      { q: -1, r: -1 },
      midGame4SeatHiddenTileAt,
    );
    expect(result.nextPrompt).toBeNull();
    expect(result.breaksUndoChain).toBe(false);
    const moved = result.view.viewerFleet.ships.find((row) => row.instanceId === ship.instanceId);
    expect(moved?.mapPosition).toEqual({ q: -1, r: -1 });
    expect(moved?.moveTokenExhausted).toBe(true);
    const onMap = result.view.ships.find((row) => row.instanceId === ship.instanceId);
    expect(onMap).toMatchObject({ q: -1, r: -1 });
  });

  it("opens orient prompt when entering face-down hex", () => {
    const pair = findMidGameRevealedToFaceDownAdjacentPair();
    expect(pair).not.toBeNull();
    if (!pair) return;
    const shipId = "seat1-corvette-a";
    const labView = gameViewForAdjacentFaceDownMove(pair.from, pair.to, shipId);
    const ship = labView.viewerFleet.ships[0]!;
    const prompt = buildMoveDestinationPrompt(
      labView.map,
      labView.ships,
      labView.viewerSeat,
      ship,
      "test-move-fd",
    );
    if (!prompt || prompt.kind !== "moveDestination") return;
    expect(prompt.reachableHexKeys).toContain(`${pair.to.q},${pair.to.r}`);

    const result = confirmTableMoveDestination(
      labView,
      prompt,
      { q: pair.to.q, r: pair.to.r },
      midGame4SeatHiddenTileAt,
    );
    expect(result.nextPrompt?.kind).toBe("orientTile");
    expect(result.breaksUndoChain).toBe(true);
    if (result.nextPrompt?.kind !== "orientTile") return;
    expect(result.nextPrompt.rotationSteps.length).toBeGreaterThan(0);
    const mapHex = result.view.map.find((hex) => hex.q === pair.to.q && hex.r === pair.to.r);
    expect(mapHex?.tile.kind).not.toBe("faceDown");

    const finished = confirmTableOrientTile(
      result.view,
      result.nextPrompt,
      result.nextPrompt.selectedRotationSteps,
    );
    const after = finished.viewerFleet.ships.find((row) => row.instanceId === shipId);
    expect(after?.moveTokenExhausted).toBe(true);
  });
});