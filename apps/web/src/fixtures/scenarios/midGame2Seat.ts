import { axialKey, rotateEdges } from "../../components/hex/hexGeometry";
import {
  board2SeatHexes,
  gatesForBoard2SeatHex,
  outerRimNexus2Seat,
} from "../board/boardLayout2Seat";
import type { GameView } from "../../view/gameView";
import type { MapHexView, MapTileView } from "../../view/mapView";
import { anomalyGatesForName, planetGatesForName } from "../../view/mapHexPresentation";
import { initialCentralNexusPassSupply } from "../../view/centralNexusPassSupply";
import { scenarioGalleryMarkets } from "./scenarioMarkets";
import { midGame2SeatUndiscoveredTiles } from "./midGame2SeatUndiscovered";

const seat1Nexus = outerRimNexus2Seat(1);
const seat2Nexus = outerRimNexus2Seat(2);

/** Revealed tiles for mid-game 2-seat (`implementation-plan.md` §5.4 `midGame2Seat`). */
export const midGame2SeatTileByCoord: Readonly<Record<string, MapTileView>> = {
  [axialKey(0, 0)]: { kind: "nexusCentral" },
  [axialKey(0, -2)]: { kind: "nexusRim", seat: 1 },
  [axialKey(0, 2)]: { kind: "nexusRim", seat: 2 },
  [axialKey(0, -1)]: { kind: "planet", planetName: "Vulkan's Forge", lockedDemand: 1 },
  [axialKey(0, 1)]: { kind: "planet", planetName: "Stallos Prime" },
  [axialKey(-1, 0)]: { kind: "planet", planetName: "Solaria Prime" },
  [axialKey(1, 0)]: { kind: "planet", planetName: "Kraken's Breath", lockedSupply: 1 },
};

function orientedGates(q: number, r: number, tile: MapTileView) {
  let base: readonly import("../../components/hex/hexGeometry").EdgeName[] = [];
  if (tile.kind === "planet") {
    base = planetGatesForName(tile.planetName);
    if (tile.planetName === "Stallos Prime") {
      base = rotateEdges(base, -1);
    }
  }
  if (tile.kind === "anomaly") {
    base = anomalyGatesForName(tile.anomalyName);
  }
  return gatesForBoard2SeatHex(q, r, base);
}

export function midGame2SeatHiddenTileAt(q: number, r: number): MapTileView | undefined {
  const key = axialKey(q, r);
  return midGame2SeatTileByCoord[key] ?? midGame2SeatUndiscoveredTiles[key];
}

function buildMap(): readonly MapHexView[] {
  return board2SeatHexes.map((hex) => {
    const key = axialKey(hex.q, hex.r);
    const tile = midGame2SeatTileByCoord[key] ?? ({ kind: "faceDown" } as const);
    return {
      q: hex.q,
      r: hex.r,
      tile,
      gates: orientedGates(hex.q, hex.r, tile),
    };
  });
}

export const midGame2SeatView: GameView = {
  scenarioId: "midGame2Seat",
  seatCount: 2,
  viewerSeat: 1,
  gameRound: 3,
  phase: "Action",
  firstPlayerSeat: 2,
  activeSeat: 1,
  seats: [
    { seat: 1, label: "You", vmTaken: 0, pool: { tc: 2, h3: 0, pc: 2, qp: 1 } },
    { seat: 2, label: "Bot", vmTaken: 1, pool: { tc: 1, h3: 3, pc: 0, qp: 2 } },
  ],
  map: buildMap(),
  ships: [
    { q: seat1Nexus.q, r: seat1Nexus.r, seat: 1, instanceId: "seat1-corvette-a" },
    { q: 0, r: -1, seat: 1, instanceId: "seat1-corvette-b" },
    { q: seat2Nexus.q, r: seat2Nexus.r, seat: 2, instanceId: "seat2-corvette-a", pinned: true },
    { q: 1, r: 0, seat: 2, instanceId: "seat2-corvette-b" },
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
        displayName: "Corvette A",
        damage: 0,
        installedComponentIds: ["beam-projector", "laser-cannon", "impulse-thrusters"],
        crewCatalogueIds: ["pilot"],
        cargoResourceIds: ["tc"],
        mapPosition: seat1Nexus,
      },
      {
        instanceId: "seat1-corvette-b",
        shipCatalogueId: "nomad-corvette",
        displayName: "Corvette B",
        damage: 0,
        installedComponentIds: ["energy-shields", "minigun"],
        crewCatalogueIds: ["scout"],
        cargoResourceIds: ["pc", "qp"],
        mapPosition: { q: 0, r: -1 },
      },
    ],
  },
  viewerMat: {
    seat: 1,
    heldMissionIds: ["tri-system-supply-run"],
    uninstalledComponentIds: ["cargo-container"],
  },
  rivals: [
    {
      seat: 2,
      label: "Bot",
      vmTaken: 1,
      pool: { tc: 1, h3: 3, pc: 0, qp: 2 },
      ships: [
        {
          instanceId: "seat2-corvette-a",
          shipCatalogueId: "nomad-corvette",
          displayName: "Corvette",
          damage: 0,
          installedComponentIds: ["nested-overdrive", "thermal-sinks", "crew-quarters"],
          crewCatalogueIds: ["tactical", "merchant"],
          cargoResourceIds: ["h3"],
          mapPosition: seat2Nexus,
          pinned: true,
        },
        {
          instanceId: "seat2-corvette-b",
          shipCatalogueId: "nomad-corvette",
          displayName: "Corvette B",
          damage: 1,
          installedComponentIds: ["side-mounted-laser"],
          crewCatalogueIds: ["weapons-officer"],
          mapPosition: { q: 1, r: 0 },
        },
      ],
    },
  ],
  centralNexusPassSupply: initialCentralNexusPassSupply(),
};