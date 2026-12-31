import type { GameView } from "../../view/gameView";
import { midGame4SeatHiddenTileAt, midGame4SeatView } from "./midGame4Seat";
import { midGame4SeatViewerFleet } from "./midGame4SeatFleet";
import { midGame4SeatRivals } from "./midGame4SeatRivalFleets";

export { midGame4SeatHiddenTileAt as blockadeHiddenTileAt };

const viewerShipId = "seat1-corvette-blockade";
const blockaderShipId = "seat2-corvette-blockade";

/** Central Nexus standoff (`implementation-plan.md` §5.4 `blockade`). */
export const blockadeView: GameView = {
  ...midGame4SeatView,
  scenarioId: "blockade",
  gameRound: 5,
  activeSeat: 1,
  ships: [
    ...midGame4SeatView.ships.filter(
      (ship) => ship.instanceId !== "seat1-corvette-b" && ship.instanceId !== "seat2-corvette-b",
    ),
    { q: 0, r: 0, seat: 2, instanceId: blockaderShipId, pinned: true },
    { q: 0, r: 0, seat: 1, instanceId: viewerShipId, pinned: true },
  ],
  viewerFleet: {
    ...midGame4SeatViewerFleet,
    selectedInstanceId: viewerShipId,
    ships: [
      {
        instanceId: viewerShipId,
        shipCatalogueId: "nomad-corvette",
        displayName: "Corvette",
        damage: 0,
        installedComponentIds: ["laser-cannon", "minigun", "energy-shields"],
        crewCatalogueIds: ["pilot"],
        cargoResourceIds: ["tc", "pc"],
        mapPosition: { q: 0, r: 0 },
        pinned: true,
      },
    ],
  },
  rivals: midGame4SeatRivals.map((rival) => {
    if (rival.seat !== 2) {
      return rival;
    }
    return {
      ...rival,
      ships: [
        {
          instanceId: blockaderShipId,
          shipCatalogueId: "nomad-corvette",
          displayName: "Blockader",
          damage: 0,
          installedComponentIds: ["beam-projector", "minigun", "laser-cannon", "crew-quarters"],
          crewCatalogueIds: ["weapons-officer"],
          mapPosition: { q: 0, r: 0 },
          pinned: true,
        },
      ],
    };
  }),
  pending: {
    kind: "chooseInteractKind",
    promptId: "blockade-interact-blocked",
    shipInstanceId: viewerShipId,
    shipName: "Corvette",
    interactBlocked: "opposingShips",
  },
};