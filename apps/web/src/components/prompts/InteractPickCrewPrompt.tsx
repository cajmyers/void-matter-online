import { useMemo, useState } from "react";
import { CrewCard } from "../game/CrewCard";
import { cardWidthDetail } from "../game/cardSizes";
import { Button } from "../Button/Button";
import { Typography } from "../Typography/Typography";
import { galleryCrewCardsById } from "../../fixtures/zoneFixtures";
import { PromptShell } from "./PromptShell";
import { SelectablePromptCard } from "./PickOnePrompt";
import shared from "./promptShared.module.css";

export type CrewPickOption = {
  readonly crewId: string;
  readonly pickDisabled?: boolean;
  readonly pickDisabledReason?: "afford";
};

function firstSelectableIndex(options: readonly CrewPickOption[]): number {
  const index = options.findIndex((row) => !row.pickDisabled);
  return index >= 0 ? index : 0;
}

function pickLabel(option: CrewPickOption, crewTitle: string): string {
  return option.pickDisabled ? `${crewTitle} (cannot afford)` : crewTitle;
}

export interface InteractPickCrewPromptProps {
  readonly shipName: string;
  readonly options: readonly CrewPickOption[];
  readonly onConfirm?: (crewId: string) => void;
  readonly onCancel?: () => void;
  /** Play table: card list fills the playfield height (gallery omits). */
  readonly fillPlayfield?: boolean;
}

export function InteractPickCrewPrompt({
  shipName,
  options,
  onConfirm,
  onCancel,
  fillPlayfield = false,
}: InteractPickCrewPromptProps) {
  const defaultIndex = useMemo(() => firstSelectableIndex(options), [options]);
  const [selectedIndex, setSelectedIndex] = useState(defaultIndex);
  const activeIndex = options[selectedIndex]?.pickDisabled ? defaultIndex : selectedIndex;
  const selected = options[activeIndex];
  const selectableCount = options.filter((row) => !row.pickDisabled).length;

  return (
    <PromptShell
      fitContentMissionCard
      fillVertical={fillPlayfield}
      title="Recruit"
      headline={
        options.length === 0
          ? `${shipName}: no face-up crew`
          : selectableCount === 0
            ? `${shipName}: cannot recruit`
            : `${shipName}: recruit crew`
      }
      lead={
        options.length === 0
          ? "Crew market at this Nexus has no face-up cards right now."
          : selectableCount === 0
            ? "Not enough in your faction pool for any face-up crew."
            : "Nexus crew market. Greyed cards are over budget; a full ship can replace crew on the next step."
      }
    >
      {options.length > 0 ? (
        <>
          <div
            className={[shared.cardScrollList, fillPlayfield ? shared.cardScrollListFill : undefined]
              .filter(Boolean)
              .join(" ")}
            role="listbox"
            aria-label="Crew market"
          >
            {options.map((option, index) => {
              const crew = galleryCrewCardsById[option.crewId];
              if (!crew) return null;
              return (
                <SelectablePromptCard
                  key={option.crewId}
                  selected={index === activeIndex}
                  disabled={option.pickDisabled}
                  label={pickLabel(option, crew.title)}
                  onClick={() => setSelectedIndex(index)}
                >
                  <CrewCard {...crew} width={cardWidthDetail} />
                </SelectablePromptCard>
              );
            })}
          </div>
          <Typography variant="caption">
            {selectableCount === 0
              ? "No recruits available on the market."
              : selectableCount === options.length
                ? options.length === 1
                  ? "One crew card available."
                  : `Showing ${options.length} crew — scroll to read each card.`
                : `${selectableCount} of ${options.length} affordable — scroll to compare.`}
          </Typography>
        </>
      ) : null}
      <div className={shared.actions}>
        {options.length > 0 && selectableCount > 0 ? (
          <Button
            type="button"
            disabled={!selected || selected.pickDisabled}
            onClick={() => selected && !selected.pickDisabled && onConfirm?.(selected.crewId)}
          >
            Continue
          </Button>
        ) : null}
        <Button type="button" variant="text" onClick={onCancel}>
          {options.length === 0 || selectableCount === 0 ? "Close" : "Cancel"}
        </Button>
      </div>
    </PromptShell>
  );
}