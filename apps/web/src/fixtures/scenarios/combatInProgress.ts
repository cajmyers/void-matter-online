import { galleryCombatLogRows } from "../chromeFixtures";
import type { CombatView } from "../../view/combatView";
import type { CombatEntryHandoff } from "../../view/combatEntry";

/** Default combat fixture when no handoff or for gallery-aligned mock. */
export const combatInProgressView: CombatView = {
  scenarioId: "combatInProgress",
  sectorLabel: "Vulkan's Forge",
  hexQ: 1,
  hexR: 0,
  initiatorSeat: 1,
  initiatorShipName: "Corvette B",
  combatRound: 1,
  logRows: [
    { kind: "phase", children: "Combat begins in sector Vulkan's Forge." },
    ...galleryCombatLogRows.slice(1),
  ],
};

export function combatViewFromHandoff(entry: CombatEntryHandoff): CombatView {
  return {
    scenarioId: entry.scenarioId,
    sectorLabel: entry.sectorLabel,
    hexQ: entry.hexQ,
    hexR: entry.hexR,
    initiatorSeat: entry.viewerSeat,
    initiatorShipName: entry.shipName,
    combatRound: 1,
    logRows: [
      {
        kind: "phase",
        children: `${entry.shipName} initiates combat in ${entry.sectorLabel} (Tactical → Attack).`,
      },
      { kind: "action", seat: entry.viewerSeat, children: "Resolve initiative and weapon fire on this screen." },
      { kind: "combat", children: "Combat engine not wired — fixture log only." },
    ],
  };
}