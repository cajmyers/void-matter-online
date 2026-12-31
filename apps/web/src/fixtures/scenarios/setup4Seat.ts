import {
  board4SeatHexes,
  gatesForBoardHex,
  outerRimNexusCoord,
  seatAtOuterRimNexus,
} from "../board/boardLayout4Seat";
import type { GameView } from "../../view/gameView";
import type { SeatNumber } from "../../components/game/resources";
import { initialCentralNexusPassSupply } from "../../view/centralNexusPassSupply";
import { buildSetupMap } from "./buildSetupMap";
import { scenarioGalleryMarkets } from "./scenarioMarkets";
import { setupHiddenTileAt } from "./setupHiddenTile";

function startShip(seat: SeatNumber) {
  const nexus = outerRimNexusCoord(seat);
  const instanceId = `seat${seat}-corvette-a`;
  return {
    map: { q: nexus.q, r: nexus.r, seat, instanceId },
    fleet: {
      instanceId,
      shipCatalogueId: "nomad-corvette",
      displayName: "Corvette",
      damage: 0,
      installedComponentIds: ["impulse-thrusters", "laser-cannon"],
      crewCatalogueIds: ["pilot"],
      cargoResourceIds: [] as const,
      mapPosition: nexus,
    },
  };
}

const seat1 = startShip(1);
const seat2 = startShip(2);
const seat3 = startShip(3);
const seat4 = startShip(4);

export const setup4SeatView: GameView = {
  scenarioId: "setup4Seat",
  seatCount: 4,
  viewerSeat: 1,
  gameRound: 1,
  phase: "Action",
  firstPlayerSeat: 1,
  activeSeat: 1,
  seats: [
    { seat: 1, label: "You", vmTaken: 0, pool: { tc: 0, h3: 0, pc: 0, qp: 0 } },
    { seat: 2, label: "Bot A", vmTaken: 0, pool: { tc: 0, h3: 0, pc: 0, qp: 0 } },
    { seat: 3, label: "Bot B", vmTaken: 0, pool: { tc: 0, h3: 0, pc: 0, qp: 0 } },
    { seat: 4, label: "Bot C", vmTaken: 0, pool: { tc: 0, h3: 0, pc: 0, qp: 0 } },
  ],
  map: buildSetupMap(board4SeatHexes, gatesForBoardHex, seatAtOuterRimNexus),
  ships: [seat1.map, seat2.map, seat3.map, seat4.map],
  markets: scenarioGalleryMarkets,
  viewerFleet: {
    seat: 1,
    selectedInstanceId: seat1.fleet.instanceId,
    generalActionTokens: [{ kind: "trade" }, { kind: "interact" }, { kind: "tactical" }],
    ships: [seat1.fleet],
  },
  viewerMat: { seat: 1, heldMissionIds: [], uninstalledComponentIds: [] },
  rivals: [
    { seat: 2, label: "Bot A", vmTaken: 0, pool: { tc: 0, h3: 0, pc: 0, qp: 0 }, ships: [seat2.fleet] },
    { seat: 3, label: "Bot B", vmTaken: 0, pool: { tc: 0, h3: 0, pc: 0, qp: 0 }, ships: [seat3.fleet] },
    { seat: 4, label: "Bot C", vmTaken: 0, pool: { tc: 0, h3: 0, pc: 0, qp: 0 }, ships: [seat4.fleet] },
  ],
  centralNexusPassSupply: initialCentralNexusPassSupply(),
};

export const setup4SeatHiddenTileAt = setupHiddenTileAt;