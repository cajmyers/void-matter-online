import { useState } from "react";
import { missionCatalogue } from "@void-matter/content";
import { MissionCard } from "../game/MissionCard";
import { cardWidthDetail } from "../game/cardSizes";
import { Typography } from "../Typography/Typography";
import { Button } from "../Button/Button";
import { PromptShell } from "./PromptShell";
import { SelectablePromptCard } from "./PickOnePrompt";
import shared from "./promptShared.module.css";

const missionsById = Object.fromEntries(missionCatalogue.map((row) => [row.id, row]));

export interface InteractPickMissionPromptProps {
  readonly shipName: string;
  readonly missionIds: readonly string[];
  readonly heldCount: number;
  readonly heldCap?: number;
  readonly onConfirm?: (missionId: string) => void;
  readonly onCancel?: () => void;
  /** Play table: mission list fills the playfield height (gallery omits). */
  readonly fillPlayfield?: boolean;
}

export function InteractPickMissionPrompt({
  shipName,
  missionIds,
  heldCount,
  heldCap = 3,
  onConfirm,
  onCancel,
  fillPlayfield = false,
}: InteractPickMissionPromptProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const atCap = heldCount >= heldCap;
  const selectedId = missionIds[selectedIndex];

  return (
    <PromptShell
      fitContentMissionCard
      fillVertical={fillPlayfield}
      title="Commission"
      headline={
        atCap
          ? `${shipName}: mission hand full`
          : `${shipName}: take a mission`
      }
      lead={
        atCap
          ? `You already hold ${heldCap} missions (\`MSN-2\`). Discard one from the player mat before commissioning.`
          : `Outer Rim Nexus — held missions ${heldCount}/${heldCap}.`
      }
    >
      {!atCap && missionIds.length > 0 ? (
        <>
          <div
            className={[
              shared.cardScrollList,
              fillPlayfield ? shared.cardScrollListFill : undefined,
            ]
              .filter(Boolean)
              .join(" ")}
            role="listbox"
            aria-label="Mission market"
          >
            {missionIds.map((id, index) => {
              const row = missionsById[id];
              if (!row) return null;
              return (
                <SelectablePromptCard
                  key={id}
                  selected={index === selectedIndex}
                  label={row.title}
                  onClick={() => setSelectedIndex(index)}
                >
                  <MissionCard
                    catalogueId={row.id}
                    title={row.title}
                    text={row.text}
                    voidMatter={row.voidMatter}
                    width={cardWidthDetail}
                  />
                </SelectablePromptCard>
              );
            })}
          </div>
          <Typography variant="caption">
            {missionIds.length === 1
              ? "One mission available."
              : `Showing ${missionIds.length} missions — scroll to read each card.`}
          </Typography>
        </>
      ) : null}
      <div className={shared.actions}>
        {!atCap && selectedId ? (
          <Button type="button" onClick={() => onConfirm?.(selectedId)}>
            Take mission
          </Button>
        ) : null}
        <Button type="button" variant="text" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </PromptShell>
  );
}