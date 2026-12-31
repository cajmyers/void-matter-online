import { confirmTableMoveDestination } from "../../view/applyTableMove";
import { buildMoveDestinationPrompt } from "../../view/buildMoveDestinationPrompt";
import type { GameView } from "../../view/gameView";
import { findMidGameRevealedToFaceDownAdjacentPair } from "../../view/orientMoveTestMap";
import { midGame4SeatHiddenTileAt, midGame4SeatView } from "./midGame4Seat";
import { midGame4SeatViewerFleet } from "./midGame4SeatFleet";

export { midGame4SeatHiddenTileAt as tileOrientationHiddenTileAt };

const orientLabShipId = "seat1-corvette-a";

function buildTileOrientationView(): GameView {
  const pair = findMidGameRevealedToFaceDownAdjacentPair();
  if (!pair) {
    throw new Error("tileOrientation fixture needs a revealed-to-face-down hex pair on midGame4Seat.");
  }

  const prepared: GameView = {
    ...midGame4SeatView,
    ships: midGame4SeatView.ships.map((ship) =>
      ship.instanceId === orientLabShipId
        ? { ...ship, q: pair.from.q, r: pair.from.r }
        : ship,
    ),
    viewerFleet: {
      ...midGame4SeatViewerFleet,
      selectedInstanceId: orientLabShipId,
      ships: midGame4SeatViewerFleet.ships.map((ship) =>
        ship.instanceId === orientLabShipId
          ? {
              ...ship,
              mapPosition: { q: pair.from.q, r: pair.from.r },
              moveTokenExhausted: undefined,
            }
          : ship,
      ),
    },
  };

  const ship = prepared.viewerFleet.ships.find((row) => row.instanceId === orientLabShipId);
  if (!ship) {
    throw new Error(`tileOrientation fixture missing ${orientLabShipId}.`);
  }

  const movePrompt = buildMoveDestinationPrompt(
    prepared.map,
    prepared.ships,
    prepared.viewerSeat,
    ship,
    "tile-orientation-entry",
  );
  if (!movePrompt || movePrompt.kind !== "moveDestination") {
    throw new Error("tileOrientation fixture could not build a move destination prompt.");
  }

  const { view, nextPrompt } = confirmTableMoveDestination(
    prepared,
    movePrompt,
    { q: pair.to.q, r: pair.to.r },
    midGame4SeatHiddenTileAt,
  );
  if (!nextPrompt || nextPrompt.kind !== "orientTile") {
    throw new Error("tileOrientation fixture expected a pending orientTile prompt after entry.");
  }

  return {
    ...view,
    scenarioId: "tileOrientation",
    pending: nextPrompt,
  };
}

/** Mid-move orient demo with revealed tile and `GameView.pending` orient prompt. */
export const tileOrientationView: GameView = buildTileOrientationView();