import { useState } from "react";
import { CrewCard } from "../game/CrewCard";
import { cardWidthDetail } from "../game/cardSizes";
import { Button } from "../Button/Button";
import { Typography } from "../Typography/Typography";
import { galleryCrewCardsById } from "../../fixtures/zoneFixtures";
import { PromptShell } from "./PromptShell";
import { SelectablePromptCard } from "./PickOnePrompt";
import shared from "./promptShared.module.css";

export interface InteractRecruitReplaceCrewPromptProps {
  readonly shipName: string;
  readonly incomingCrewId: string;
  readonly outgoingCrewIds: readonly string[];
  readonly onConfirm?: (replaceCrewCatalogueId: string) => void;
  readonly onCancel?: () => void;
}

export function InteractRecruitReplaceCrewPrompt({
  shipName,
  incomingCrewId,
  outgoingCrewIds,
  onConfirm,
  onCancel,
}: InteractRecruitReplaceCrewPromptProps) {
  const incoming = galleryCrewCardsById[incomingCrewId];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const replaceId = outgoingCrewIds[selectedIndex];

  return (
    <PromptShell
      fitContentMissionCard
      title="Recruit"
      headline={`${shipName}: make crew room`}
      lead={incoming ? `Who leaves ${shipName} for ${incoming.title}?` : `Who leaves ${shipName}?`}
    >
      {incoming ? (
        <Typography variant="caption">Incoming: {incoming.title}</Typography>
      ) : null}
      <div className={shared.cardScrollList} role="listbox" aria-label="Crew to replace">
        {outgoingCrewIds.map((id, index) => {
          const crew = galleryCrewCardsById[id];
          if (!crew) return null;
          return (
            <SelectablePromptCard
              key={id}
              selected={index === selectedIndex}
              label={`Replace ${crew.title}`}
              onClick={() => setSelectedIndex(index)}
            >
              <CrewCard {...crew} width={cardWidthDetail} />
            </SelectablePromptCard>
          );
        })}
      </div>
      <div className={shared.actions}>
        <Button type="button" disabled={!replaceId} onClick={() => replaceId && onConfirm?.(replaceId)}>
          Replace and pay
        </Button>
        <Button type="button" variant="text" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </PromptShell>
  );
}