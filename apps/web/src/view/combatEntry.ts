import type { SeatNumber } from "../components/game/resources";

export const combatEntryStorageKey = "void-matter-combat-entry-v1";

export interface CombatEntryHandoff {
  readonly scenarioId: string;
  readonly hexQ: number;
  readonly hexR: number;
  readonly sectorLabel: string;
  readonly shipInstanceId: string;
  readonly shipName: string;
  readonly viewerSeat: SeatNumber;
}

export function writeCombatEntryHandoff(entry: CombatEntryHandoff): void {
  sessionStorage.setItem(combatEntryStorageKey, JSON.stringify(entry));
}

export function readCombatEntryHandoff(): CombatEntryHandoff | null {
  const raw = sessionStorage.getItem(combatEntryStorageKey);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as CombatEntryHandoff;
  } catch {
    return null;
  }
}

export function clearCombatEntryHandoff(): void {
  sessionStorage.removeItem(combatEntryStorageKey);
}