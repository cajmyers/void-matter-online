import type { FleetShipView } from "../../view/fleetView";
import type { RivalStripView } from "../../view/rivalStripView";

function rival(
  seat: RivalStripView["seat"],
  label: string,
  vmTaken: number,
  pool: RivalStripView["pool"],
  ships: readonly FleetShipView[],
  passed?: boolean,
): RivalStripView {
  return { seat, label, vmTaken, pool, ships, ...(passed ? { passed: true } : {}) };
}

/** Bot fleets for `midGame4Seat` — public ship details (`INF-1`). */
export const midGame4SeatRivals: readonly RivalStripView[] = [
  rival(2, "Bot A", 1, { tc: 0, h3: 4, pc: 1, qp: 2 }, [
    {
      instanceId: "seat2-corvette-a",
      shipCatalogueId: "nomad-corvette",
      displayName: "Corvette",
      damage: 0,
      installedComponentIds: ["laser-cannon", "minigun", "beam-projector", "crew-quarters"],
      crewCatalogueIds: ["pilot", "weapons-officer"],
      mapPosition: { q: 3, r: -2 },
      pinned: true,
    },
    {
      instanceId: "seat2-corvette-b",
      shipCatalogueId: "nomad-corvette",
      displayName: "Corvette B",
      damage: 1,
      installedComponentIds: ["energy-shields", "side-mounted-laser"],
      crewCatalogueIds: ["scout"],
      cargoResourceIds: ["tc", "qp"],
      mapPosition: { q: 1, r: 0 },
      pinned: true,
    },
  ]),
  rival(3, "Bot B", 1, { tc: 1, h3: 0, pc: 0, qp: 3 }, [
    {
      instanceId: "seat3-corvette-a",
      shipCatalogueId: "nomad-corvette",
      displayName: "Corvette",
      damage: 0,
      installedComponentIds: ["impulse-thrusters", "compressor-gun"],
      crewCatalogueIds: ["tactical"],
      cargoResourceIds: ["pc"],
      mapPosition: { q: 0, r: -1 },
    },
  ], true),
  rival(4, "Bot C", 2, { tc: 3, h3: 2, pc: 2, qp: 1 }, [
    {
      instanceId: "seat4-corvette-a",
      shipCatalogueId: "nomad-corvette",
      displayName: "Corvette",
      damage: 1,
      installedComponentIds: ["nested-overdrive", "thermal-sinks", "crew-quarters"],
      crewCatalogueIds: ["merchant", "shield-specialist"],
      cargoResourceIds: ["h3", "pc"],
      mapPosition: { q: 1, r: 2 },
    },
    {
      instanceId: "seat4-corvette-b",
      shipCatalogueId: "nomad-corvette",
      displayName: "Corvette B",
      damage: 0,
      installedComponentIds: ["side-mounted-laser", "compact-storage"],
      crewCatalogueIds: ["pilot"],
      cargoResourceIds: ["h3", "tc", "qp"],
      mapPosition: { q: 1, r: 0 },
      pinned: true,
    },
  ]),
];