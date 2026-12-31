import type { CombatView } from "../../view/combatView";
import type { GameView } from "../../view/gameView";
import type { MapTileView } from "../../view/mapView";
import { combatInProgressView } from "./combatInProgress";
import { midGame2SeatHiddenTileAt, midGame2SeatView } from "./midGame2Seat";
import { midGame4SeatHiddenTileAt, midGame4SeatView } from "./midGame4Seat";
import { blockadeHiddenTileAt, blockadeView } from "./blockade";
import { botTurnPlaybackView } from "./botTurnPlayback";
import { damageChoiceView } from "./damageChoice";
import { gameOverView } from "./gameOver";
import { maintenanceStepView } from "./maintenanceStep";
import { strandedView } from "./stranded";
import { payment3for1View } from "./payment3for1";
import { reactionWindowView } from "./reactionWindow";
import { setup2SeatHiddenTileAt, setup2SeatView } from "./setup2Seat";
import { setup4SeatHiddenTileAt, setup4SeatView } from "./setup4Seat";
import { tileOrientationHiddenTileAt, tileOrientationView } from "./tileOrientation";
import {
  type CombatScenarioId,
  type TableScenarioId,
  combatScenarioIds,
  defaultCombatScenarioId,
  defaultTableScenarioId,
  isTableScenarioId,
  tableScenarioIds,
} from "./scenarioIds";

export type HiddenTileAt = (q: number, r: number) => MapTileView | undefined;

export type TableScenarioDefinition = {
  readonly id: TableScenarioId;
  readonly label: string;
  readonly summary: string;
  /** When false, `loadTableScenario` throws until the fixture is authored. */
  readonly ready: boolean;
  readonly load?: () => GameView;
};

export type CombatScenarioDefinition = {
  readonly id: CombatScenarioId;
  readonly label: string;
  readonly summary: string;
  readonly ready: boolean;
  readonly load?: () => CombatView;
};

const tableScenarios: Record<TableScenarioId, TableScenarioDefinition> = {
  setup2Seat: {
    id: "setup2Seat",
    label: "Setup · 2 seats",
    summary: "Fresh MAP-1 board, face-down tiles, start Nexuses.",
    ready: true,
    load: () => setup2SeatView,
  },
  setup4Seat: {
    id: "setup4Seat",
    label: "Setup · 4 seats",
    summary: "Fresh MAP-4 board, face-down tiles, start Nexuses.",
    ready: true,
    load: () => setup4SeatView,
  },
  midGame2Seat: {
    id: "midGame2Seat",
    label: "Mid-game · 2 seats",
    summary: "Revealed tiles, cargo, pool, installed upgrades.",
    ready: true,
    load: () => midGame2SeatView,
  },
  midGame4Seat: {
    id: "midGame4Seat",
    label: "Mid-game · 4 seats",
    summary: "Signed-off 1c play fixture (MAP-4, round 4 Action).",
    ready: true,
    load: () => midGame4SeatView,
  },
  blockade: {
    id: "blockade",
    label: "Blockade",
    summary: "Opposing ship on Central Nexus, pinned markers, greyed actions.",
    ready: true,
    load: () => blockadeView,
  },
  tileOrientation: {
    id: "tileOrientation",
    label: "Tile orientation",
    summary: "After face-down entry: flip visible, pending orientTile.",
    ready: true,
    load: () => tileOrientationView,
  },
  damageChoice: {
    id: "damageChoice",
    label: "Damage choice",
    summary: "Cubes-or-component prompt, including forced overflow.",
    ready: true,
    load: () => damageChoiceView,
  },
  reactionWindow: {
    id: "reactionWindow",
    label: "Reaction window",
    summary: "Decoy Launcher reaction with 3-for-1 exchange offered.",
    ready: true,
    load: () => reactionWindowView,
  },
  payment3for1: {
    id: "payment3for1",
    label: "3-for-1 payment",
    summary: "Purchase short by one resource.",
    ready: true,
    load: () => payment3for1View,
  },
  botTurnPlayback: {
    id: "botTurnPlayback",
    label: "Bot turn playback",
    summary: "Bot action banner, one action at a time.",
    ready: true,
    load: () => botTurnPlaybackView,
  },
  maintenanceStep: {
    id: "maintenanceStep",
    label: "Maintenance step",
    summary: "Ten-step Maintenance list with current step lit.",
    ready: true,
    load: () => maintenanceStepView,
  },
  gameOver: {
    id: "gameOver",
    label: "Game over",
    summary: "Third VM taken, immediate end.",
    ready: true,
    load: () => gameOverView,
  },
  stranded: {
    id: "stranded",
    label: "Stranded",
    summary: "Soft-lock stranded banner (CON-1).",
    ready: true,
    load: () => strandedView,
  },
};

const combatScenarios: Record<CombatScenarioId, CombatScenarioDefinition> = {
  combatInProgress: {
    id: "combatInProgress",
    label: "Combat in progress",
    summary: "Multi-ship fight mock on #/combat with log chrome.",
    ready: true,
    load: () => combatInProgressView,
  },
};

/** All §5.4 table scenarios in toolbar order. */
export const tableScenarioCatalog: readonly TableScenarioDefinition[] = tableScenarioIds.map(
  (id) => tableScenarios[id],
);

export const combatScenarioCatalog: readonly CombatScenarioDefinition[] = combatScenarioIds.map(
  (id) => combatScenarios[id],
);

export function tableScenarioDefinition(id: TableScenarioId): TableScenarioDefinition {
  return tableScenarios[id];
}

export function combatScenarioDefinition(id: CombatScenarioId): CombatScenarioDefinition {
  return combatScenarios[id];
}

export function loadTableScenario(id: TableScenarioId = defaultTableScenarioId): GameView {
  const entry = tableScenarios[id];
  if (!entry.ready || !entry.load) {
    throw new Error(`Table scenario "${id}" is not implemented yet (Stage 1d).`);
  }
  const view = entry.load();
  if (view.scenarioId !== id) {
    throw new Error(
      `Table scenario "${id}" loader returned scenarioId "${view.scenarioId}" (expected "${id}").`,
    );
  }
  return view;
}

export function loadCombatScenario(id: CombatScenarioId = defaultCombatScenarioId): CombatView {
  const entry = combatScenarios[id];
  if (!entry.ready || !entry.load) {
    throw new Error(`Combat scenario "${id}" is not implemented yet (Stage 1d).`);
  }
  const view = entry.load();
  if (view.scenarioId !== id) {
    throw new Error(
      `Combat scenario "${id}" loader returned scenarioId "${view.scenarioId}" (expected "${id}").`,
    );
  }
  return view;
}

export function defaultTableScenario(): GameView {
  return loadTableScenario(defaultTableScenarioId);
}

export function defaultCombatScenario(): CombatView {
  return loadCombatScenario(defaultCombatScenarioId);
}

export function readyTableScenarioIds(): readonly TableScenarioId[] {
  return tableScenarioCatalog.filter((row) => row.ready).map((row) => row.id);
}

const hiddenTileAtByScenario: Partial<Record<TableScenarioId, HiddenTileAt>> = {
  setup2Seat: setup2SeatHiddenTileAt,
  setup4Seat: setup4SeatHiddenTileAt,
  midGame2Seat: midGame2SeatHiddenTileAt,
  midGame4Seat: midGame4SeatHiddenTileAt,
  blockade: blockadeHiddenTileAt,
  tileOrientation: tileOrientationHiddenTileAt,
};

export function tableScenarioHiddenTileAt(id: TableScenarioId): HiddenTileAt {
  return hiddenTileAtByScenario[id] ?? midGame4SeatHiddenTileAt;
}

export function hiddenTileAtForScenarioId(scenarioId: string): HiddenTileAt {
  if (isTableScenarioId(scenarioId)) {
    return tableScenarioHiddenTileAt(scenarioId);
  }
  return midGame4SeatHiddenTileAt;
}