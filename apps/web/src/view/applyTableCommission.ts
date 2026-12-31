import type { GameView } from "./gameView";
import { exhaustTokenAfterAction } from "./applyTableActionTokens";
import { recordTableDecision } from "./recordTableDecision";
import { missionMarketAfterCommission } from "./tableMarketRefill";

const heldMissionCap = 3;

export function canCommissionMission(view: GameView, missionId: string): boolean {
  if (view.viewerMat.heldMissionIds.length >= heldMissionCap) {
    return false;
  }
  return view.markets.mission.faceUpMissionIds.includes(missionId);
}

export function confirmTableCommission(
  view: GameView,
  promptId: string,
  shipInstanceId: string,
  missionId: string,
  officerCrewCatalogueId?: string,
): GameView | null {
  if (!canCommissionMission(view, missionId)) {
    return null;
  }

  recordTableDecision({
    promptId,
    payload: { kind: "commissionMission", shipInstanceId, missionId },
  });

  return exhaustTokenAfterAction(
    {
      ...view,
      markets: {
        ...view.markets,
        mission: missionMarketAfterCommission(view.markets.mission, missionId),
      },
      viewerMat: {
        ...view.viewerMat,
        heldMissionIds: [...view.viewerMat.heldMissionIds, missionId],
      },
    },
    shipInstanceId,
    "interact",
    officerCrewCatalogueId,
  );
}