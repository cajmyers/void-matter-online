import type { FactionPoolView } from "../components/game/FactionPoolCounts";
import type { SeatNumber } from "../components/game/resources";
import type { MapHexView, ShipOnMapView } from "./mapView";
import type { TableMarketsView } from "./tableMarketsView";
import type { ViewerFleetView } from "./fleetView";
import type { ViewerPlayerMatView } from "./playerMatView";
import type { RivalStripView } from "./rivalStripView";
import type { TablePromptView } from "./tablePromptView";

export type GamePhase = "Action" | "Maintenance";

export interface SeatPublicView {
  readonly seat: SeatNumber;
  readonly label: string;
  readonly vmTaken: number;
  /** Faction resource pool (`INF-1`, public). */
  readonly pool: FactionPoolView;
  readonly passed?: boolean;
}

/** Redacted play screen for one seat (`technical-proposal.md` §4.6). Stage 1c: fixture-authored. */
export interface GameView {
  readonly scenarioId: string;
  readonly seatCount: 2 | 3 | 4;
  readonly viewerSeat: SeatNumber;
  readonly gameRound: number;
  readonly phase: GamePhase;
  readonly maintenanceStep?: string;
  readonly firstPlayerSeat: SeatNumber;
  readonly activeSeat: SeatNumber;
  readonly seats: readonly SeatPublicView[];
  readonly map: readonly MapHexView[];
  readonly ships: readonly ShipOnMapView[];
  readonly markets: TableMarketsView;
  readonly viewerFleet: ViewerFleetView;
  readonly viewerMat: ViewerPlayerMatView;
  readonly rivals: readonly RivalStripView[];
  /** Central Nexus pass supply for this Action phase (`design-decisions.md` passing). */
  readonly centralNexusPassSupply: FactionPoolView;
  /** Fixture-only pending prompt; on `#/` local token presses override until cleared. */
  readonly pending?: TablePromptView;
  /** Bot playback copy while `activeSeat` is not the viewer (`design-decisions.md` §2). */
  readonly botTurnAction?: string;
  /** Third VM taken (`implementation-plan.md` §5.4 `gameOver`). */
  readonly gameOver?: { readonly winnerLabel: string };
  /** Connectivity soft-lock flag (`CON-1`). */
  readonly stranded?: { readonly seatLabel: string };
}