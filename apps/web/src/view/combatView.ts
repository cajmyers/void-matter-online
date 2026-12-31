import type { CombatLogRowProps } from "../components/game/CombatLogRow";
import type { SeatNumber } from "../components/game/resources";

/** Combat screen fixture (`implementation-plan.md` combat page; engine `CombatView` later). */
export interface CombatView {
  readonly scenarioId: string;
  readonly sectorLabel: string;
  readonly hexQ: number;
  readonly hexR: number;
  readonly initiatorSeat: SeatNumber;
  readonly initiatorShipName: string;
  readonly combatRound: number;
  readonly logRows: readonly CombatLogRowProps[];
}