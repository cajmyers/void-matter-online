import { useMemo, useState } from "react";
import type { SectorArtDeck } from "../game/assetCardArt";
import { AssetCard } from "../game/AssetCard";
import { cardWidthDetail } from "../game/cardSizes";
import { Button } from "../Button/Button";
import { Typography } from "../Typography/Typography";
import { ownerGalleryAssetCardsById, sectorDeckLabel } from "../../fixtures/sectorAssetCards";
import { PromptShell } from "./PromptShell";
import { SelectablePromptCard } from "./PickOnePrompt";
import shared from "./promptShared.module.css";

export type UpgradePickOption = {
  readonly sectorDeck: SectorArtDeck;
  readonly cardId: string;
  readonly pickDisabled?: boolean;
  readonly pickDisabledReason?: "afford" | "slot";
};

function firstSelectableIndex(options: readonly UpgradePickOption[]): number {
  const index = options.findIndex((row) => !row.pickDisabled);
  return index >= 0 ? index : 0;
}

function pickLabel(option: UpgradePickOption, cardTitle: string): string {
  const base = `${sectorDeckLabel[option.sectorDeck]}: ${cardTitle}`;
  if (!option.pickDisabled) {
    return base;
  }
  if (option.pickDisabledReason === "slot") {
    return `${base} (no install slot)`;
  }
  return `${base} (cannot afford)`;
}

export interface InteractPickUpgradePromptProps {
  readonly shipName: string;
  readonly options: readonly UpgradePickOption[];
  readonly onConfirm?: (pick: { readonly sectorDeck: SectorArtDeck; readonly cardId: string }) => void;
  readonly onCancel?: () => void;
  /** Play table: card list fills the playfield height (gallery omits). */
  readonly fillPlayfield?: boolean;
}

export function InteractPickUpgradePrompt({
  shipName,
  options,
  onConfirm,
  onCancel,
  fillPlayfield = false,
}: InteractPickUpgradePromptProps) {
  const defaultIndex = useMemo(() => firstSelectableIndex(options), [options]);
  const [selectedIndex, setSelectedIndex] = useState(defaultIndex);
  const activeIndex = options[selectedIndex]?.pickDisabled ? defaultIndex : selectedIndex;
  const selected = options[activeIndex];
  const selectableCount = options.filter((row) => !row.pickDisabled).length;

  return (
    <PromptShell
      fitContentMissionCard
      fillVertical={fillPlayfield}
      title="Upgrade"
      headline={
        options.length === 0
          ? `${shipName}: no face-up cards`
          : selectableCount === 0
            ? `${shipName}: nothing you can buy`
            : `${shipName}: choose a card to buy`
      }
      lead={
        options.length === 0
          ? "Sector markets at this Nexus have nothing to buy right now."
          : selectableCount === 0
            ? "Every face-up card is over budget or does not fit this ship — free pool resources or install space."
            : "Face-up sector market cards at this Nexus (`DCK-1`). Greyed cards cannot be bought right now."
      }
    >
      {options.length > 0 ? (
        <>
          <div
            className={[shared.cardScrollList, fillPlayfield ? shared.cardScrollListFill : undefined]
              .filter(Boolean)
              .join(" ")}
            role="listbox"
            aria-label="Market cards"
          >
            {options.map((option, index) => {
              const card = ownerGalleryAssetCardsById[option.cardId];
              if (!card) return null;
              return (
                <SelectablePromptCard
                  key={`${option.sectorDeck}-${option.cardId}`}
                  selected={index === activeIndex}
                  disabled={option.pickDisabled}
                  label={pickLabel(option, card.title)}
                  onClick={() => setSelectedIndex(index)}
                >
                  <AssetCard {...card} width={cardWidthDetail} />
                </SelectablePromptCard>
              );
            })}
          </div>
          <Typography variant="caption">
            {selectableCount === 0
              ? "No affordable upgrades on the market."
              : selectableCount === options.length
                ? options.length === 1
                  ? "One card available."
                  : `Showing ${options.length} cards — scroll to read each one.`
                : `${selectableCount} of ${options.length} cards affordable — scroll to compare.`}
          </Typography>
        </>
      ) : null}
      <div className={shared.actions}>
        {options.length > 0 && selectableCount > 0 ? (
          <Button
            type="button"
            disabled={!selected || selected.pickDisabled}
            onClick={() => selected && !selected.pickDisabled && onConfirm?.(selected)}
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