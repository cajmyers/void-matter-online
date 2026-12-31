import {
  board2SeatHexes,
  gatesForBoard2SeatHex,
  outerRimNexus2Seat,
  seatAtOuterRimNexus2Seat,
} from "../board/boardLayout2Seat";
import type { GameView } from "../../view/gameView";
import { initialCentralNexusPassSupply } from "../../view/centralNexusPassSupply";
import { buildSetupMap } from "./buildSetupMap";
import { scenarioGalleryMarkets } from "./scenarioMarkets";
import { setupHiddenTileAt } from "./setupHiddenTile";

const seat1Nexus = outerRimNexus2Seat(1);
const seat2Nexus = outerRimNexus2Seat(2);

export const setup2SeatView: GameView = {
  scenarioId: "setup2Seat",
  seatCount: 2,
  viewerSeat: 1,
  gameRound: 1,
  phase: "Action",
  firstPlayerSeat: 1,
  activeSeat: 1,
  seats: [
    { seat: 1, label: "You", vmTaken: 0, pool: { tc: 0, h3: 0, pc: 0, qp: 0 } },
    { seat: 2, label: "Bot", vmTaken: 0, pool: { tc: 0, h3: 0, pc: 0, qp: 0 } },
  ],
  map: buildSetupMap(board2SeatHexes, gatesForBoard2SeatHex, seatAtOuterRimNexus2Seat),
  ships: [
    { q: seat1Nexus.q, r: seat1Nexus.r, seat: 1, instanceId: "seat1-corvette-a" },
    { q: seat2Nexus.q, r: seat2Nexus.r, seat: 2, instanceId: "seat2-corvette-a" },
  ],
  markets: scenarioGalleryMarkets,
  viewerFleet: {
    seat: 1,
    selectedInstanceId: "seat1-corvette-a",
    generalActionTokens: [{ kind: "trade" }, { kind: "interact" }, { kind: "tactical" }],
    ships: [
      {
        instanceId: "seat1-corvette-a",
        shipCatalogueId: "nomad-corvette",
        displayName: "Corvette",
        damage: 0,
        installedComponentIds: ["impulse-thrusters", "laser-cannon"],
        crewCatalogueIds: ["pilot"],
        cargoResourceIds: [],
        mapPosition: seat1Nexus,
      },
    ],
  },
  viewerMat: { seat: 1, heldMissionIds: [], uninstalledComponentIds: [] },
  rivals: [
    {
      seat: 2,
      label: "Bot",
      vmTaken: 0,
      pool: { tc: 0, h3: 0, pc: 0, qp: 0 },
      ships: [
        {
          instanceId: "seat2-corvette-a",
          shipCatalogueId: "nomad-corvette",
          displayName: "Corvette",
          damage: 0,
          installedComponentIds: ["minigun", "energy-shields"],
          crewCatalogueIds: ["scout"],
          mapPosition: seat2Nexus,
        },
      ],
    },
  ],
  centralNexusPassSupply: initialCentralNexusPassSupply(),
};

export const setup2SeatHiddenTileAt = setupHiddenTileAt;