import type { ResourceId, SeatNumber } from "../components/game/resources";
import type { ViewerActionTokenView } from "./actionTokenView";

/** One player ship instance on the board (`technical-proposal.md` §4.1). */
export interface FleetShipView {
  readonly instanceId: string;
  readonly shipCatalogueId: string;
  readonly displayName: string;
  readonly damage: number;
  /** One hold slot per entry (`LOT-5`); public rival cargo (`INF-1`). */
  readonly cargoResourceIds?: readonly ResourceId[];
  /** Installed sector components in install order (`SLT-1` halves derived from catalogue). */
  readonly installedComponentIds: readonly string[];
  readonly crewCatalogueIds: readonly string[];
  /** Ship Move token exhaustion this game round (`ACT-1`). */
  readonly moveTokenExhausted?: boolean;
  /** Crew officer token exhaustion by catalogue id (`ACT-1`). */
  readonly crewTokenExhausted?: Readonly<Partial<Record<string, boolean>>>;
  readonly mapPosition: {
    readonly q: number;
    readonly r: number;
    readonly laneOffset?: -1 | 1;
  };
  readonly pinned?: boolean;
}

/** Viewer’s own fleet strip on the play table (Stage 1c fixture slice). */
export interface ViewerFleetView {
  readonly seat: SeatNumber;
  readonly ships: readonly FleetShipView[];
  readonly selectedInstanceId: string;
  /** Fleet-wide Trade / Interact / Tactical (`ACT-1`). */
  readonly generalActionTokens: readonly ViewerActionTokenView[];
}