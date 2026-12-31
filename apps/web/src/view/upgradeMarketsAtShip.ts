import type { SectorArtDeck } from "../components/game/assetCardArt";
import type { SeatNumber } from "../components/game/resources";
import type { FleetShipView } from "./fleetView";
import { nexusUpgradeMarketSeats } from "./nexusTileRim";
import type { MapHexView } from "./mapView";

const seatToSectorDeck: Readonly<Record<SeatNumber, SectorArtDeck>> = {
  1: "s1",
  2: "s2",
  3: "s3",
  4: "s4",
};

function hexAtShip(map: readonly MapHexView[], ship: FleetShipView): MapHexView | undefined {
  const { q, r } = ship.mapPosition;
  return map.find((row) => row.q === q && row.r === r);
}

/** Sector upgrade decks available at the ship's Nexus hex (`MAP-4`). */
export function upgradeSectorDecksAtShip(
  map: readonly MapHexView[],
  seatCount: 2 | 3 | 4,
  ship: FleetShipView,
): readonly SectorArtDeck[] {
  const hex = hexAtShip(map, ship);
  if (!hex) {
    return [];
  }
  const marketSeats = nexusUpgradeMarketSeats(hex.tile, seatCount);
  if (!marketSeats) {
    return [];
  }
  return marketSeats.map((seat) => seatToSectorDeck[seat]);
}