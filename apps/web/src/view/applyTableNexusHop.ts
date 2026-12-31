import { axialKey } from "../components/hex/hexGeometry";
import type { ResourceId, SeatNumber } from "../components/game/resources";
import type { GameView } from "./gameView";
import { exhaustTokenAfterAction } from "./applyTableActionTokens";
import type { FleetShipView } from "./fleetView";
import type { MapHexView, ShipOnMapView } from "./mapView";
import {
  applyPoolPayment,
  poolCanPayHop,
  poolResourcesAvailable,
  type PoolCostLine,
} from "./poolPayment";
import { recordTableDecision } from "./recordTableDecision";
import type { TablePromptView } from "./tablePromptView";
import { fieldsFromActionPrompt } from "./promptActionToken";

/** Outer Rim Nexus tiles legal for hop (`NEX-1` — never Central, never current hex). */
export function nexusHopDestinationHexKeys(
  map: readonly MapHexView[],
  originQ: number,
  originR: number,
): readonly string[] {
  return map
    .filter(
      (hex) =>
        hex.tile.kind === "nexusRim" && !(hex.q === originQ && hex.r === originR),
    )
    .map((hex) => axialKey(hex.q, hex.r));
}

export function buildNexusHopDestinationPrompt(
  view: GameView,
  ship: FleetShipView,
  promptId: string,
): TablePromptView {
  const { instanceId: shipInstanceId, displayName: shipName } = ship;
  const pool = view.seats.find((row) => row.seat === view.viewerSeat)?.pool;
  if (!pool || !poolCanPayHop(pool)) {
    return {
      kind: "interactStub",
      promptId,
      shipInstanceId,
      shipName,
      headline: "Cannot Nexus Hop",
      lead: "Pay 1 resource from your faction pool (`NEX-1`).",
    };
  }
  const destinationHexKeys = nexusHopDestinationHexKeys(
    view.map,
    ship.mapPosition.q,
    ship.mapPosition.r,
  );
  if (destinationHexKeys.length === 0) {
    return {
      kind: "interactStub",
      promptId,
      shipInstanceId,
      shipName,
      headline: "No Nexus Hop target",
      lead: "No other Outer Rim Nexus on the map.",
    };
  }
  return {
    kind: "nexusHopDestination",
    promptId,
    shipInstanceId,
    shipName,
    destinationHexKeys,
  };
}

function hexHasOpposingShips(
  ships: readonly ShipOnMapView[],
  q: number,
  r: number,
  viewerSeat: SeatNumber,
): boolean {
  return ships.some(
    (ship) =>
      ship.q === q &&
      ship.r === r &&
      (ship.seat !== viewerSeat || ship.enemyFactionId !== undefined),
  );
}

function hopShipToHex(
  view: GameView,
  shipInstanceId: string,
  q: number,
  r: number,
  pinned: boolean,
): GameView {
  return {
    ...view,
    ships: view.ships.map((ship) =>
      ship.instanceId === shipInstanceId ? { ...ship, q, r, pinned } : ship,
    ),
    viewerFleet: {
      ...view.viewerFleet,
      ships: view.viewerFleet.ships.map((ship) =>
        ship.instanceId === shipInstanceId
          ? { ...ship, mapPosition: { q, r }, pinned }
          : ship,
      ),
    },
  };
}

export function buildNexusHopConfirmPrompt(
  view: GameView,
  destination: Extract<TablePromptView, { kind: "nexusHopDestination" }>,
  destQ: number,
  destR: number,
  promptId: string,
): TablePromptView | null {
  const key = axialKey(destQ, destR);
  if (!destination.destinationHexKeys.includes(key)) {
    return null;
  }
  const pool = view.seats.find((row) => row.seat === view.viewerSeat)?.pool;
  const payResources = pool ? poolResourcesAvailable(pool, 1) : [];
  if (payResources.length === 0) {
    return null;
  }
  return {
    kind: "nexusHopConfirm",
    promptId,
    shipInstanceId: destination.shipInstanceId,
    shipName: destination.shipName,
    destQ,
    destR,
    ...fieldsFromActionPrompt(destination),
    payResources,
  };
}

export function confirmTableNexusHop(
  view: GameView,
  prompt: Extract<TablePromptView, { kind: "nexusHopConfirm" }>,
  payResource: ResourceId,
): GameView | null {
  if (!prompt.payResources.includes(payResource)) {
    return null;
  }
  const ship = view.viewerFleet.ships.find((row) => row.instanceId === prompt.shipInstanceId);
  if (!ship) {
    return null;
  }
  const key = axialKey(prompt.destQ, prompt.destR);
  if (
    !nexusHopDestinationHexKeys(view.map, ship.mapPosition.q, ship.mapPosition.r).includes(key)
  ) {
    return null;
  }
  const costs: readonly PoolCostLine[] = [{ resource: payResource, amount: 1 }];
  const poolRow = view.seats.find((row) => row.seat === view.viewerSeat);
  if (!poolRow || (poolRow.pool[payResource] ?? 0) < 1) {
    return null;
  }

  const pinned = hexHasOpposingShips(view.ships, prompt.destQ, prompt.destR, view.viewerSeat);

  recordTableDecision({
    promptId: prompt.promptId,
    payload: {
      kind: "nexusHop",
      shipInstanceId: prompt.shipInstanceId,
      destQ: prompt.destQ,
      destR: prompt.destR,
      payResource,
    },
  });

  return exhaustTokenAfterAction(
    {
      ...hopShipToHex(view, prompt.shipInstanceId, prompt.destQ, prompt.destR, pinned),
      seats: view.seats.map((row) =>
        row.seat === view.viewerSeat ? { ...row, pool: applyPoolPayment(row.pool, costs) } : row,
    ),
    },
    prompt.shipInstanceId,
    "interact",
    prompt.officerCrewCatalogueId,
  );
}