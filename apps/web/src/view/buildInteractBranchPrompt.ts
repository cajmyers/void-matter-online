import type { SectorArtDeck } from "../components/game/assetCardArt";
import type { GameView } from "./gameView";
import type { FleetShipView } from "./fleetView";
import type { NexusInteractKind } from "./nexusInteractKind";
import { nexusInteractKindLabel } from "./nexusInteractKind";
import { buildNexusHopDestinationPrompt } from "./applyTableNexusHop";
import { recruitPickBlockReason } from "./applyTableRecruit";
import { upgradePickBlockReason } from "./applyTableUpgrade";
import { upgradeSectorDecksAtShip } from "./upgradeMarketsAtShip";
import type { TablePromptView } from "./tablePromptView";

const stubLead: Partial<Record<NexusInteractKind, string>> = {
  buildShip: "Build Corvette (10 resources) will wire next on the play table.",
  redeemMission: "Redeem a completed mission at Central Nexus will wire next on the play table.",
};

export function buildInteractBranchPrompt(
  view: GameView,
  ship: FleetShipView,
  kind: NexusInteractKind,
  promptId: string,
): TablePromptView {
  const { instanceId: shipInstanceId, displayName: shipName } = ship;

  if (kind === "upgrade") {
    const decks = upgradeSectorDecksAtShip(view.map, view.seatCount, ship);
    type UpgradeOption = Extract<TablePromptView, { kind: "interactPickUpgrade" }>["options"][number];
    const options: UpgradeOption[] = [];
    for (const sectorDeck of decks) {
      const sector = view.markets.sectors.find((row) => row.sectorDeck === sectorDeck);
      if (!sector) continue;
      for (const cardId of sector.faceUpCardIds) {
        const blockReason = upgradePickBlockReason(view, shipInstanceId, cardId);
        options.push({
          sectorDeck,
          cardId,
          ...(blockReason
            ? { pickDisabled: true as const, pickDisabledReason: blockReason }
            : {}),
        });
      }
    }
    return {
      kind: "interactPickUpgrade",
      promptId,
      shipInstanceId,
      shipName,
      options,
    };
  }

  if (kind === "commission") {
    return {
      kind: "interactPickMission",
      promptId,
      shipInstanceId,
      shipName,
      missionIds: [...view.markets.mission.faceUpMissionIds],
    };
  }

  if (kind === "nexusHop") {
    return buildNexusHopDestinationPrompt(view, ship, promptId);
  }

  if (kind === "recruit") {
    type CrewOption = Extract<TablePromptView, { kind: "interactPickCrew" }>["options"][number];
    const options: CrewOption[] = view.markets.crew.faceUpCrewIds.map((crewId) => {
      const blockReason = recruitPickBlockReason(view, shipInstanceId, crewId);
      return {
        crewId,
        ...(blockReason ? { pickDisabled: true as const, pickDisabledReason: blockReason } : {}),
      };
    });
    return {
      kind: "interactPickCrew",
      promptId,
      shipInstanceId,
      shipName,
      options,
    };
  }

  return {
    kind: "interactStub",
    promptId,
    shipInstanceId,
    shipName,
    headline: nexusInteractKindLabel[kind],
    lead: stubLead[kind] ?? "This Interact branch is not on the fixture table yet.",
  };
}