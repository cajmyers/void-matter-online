import { Button } from "../Button/Button";
import { Typography } from "../Typography/Typography";
import { HexTileFigureSvg } from "../hex/HexTileFigure";
import { mapTileViewToBody } from "../../view/mapHexPresentation";
import {
  orientRotationOptions,
  orientTilePromptHeadline,
} from "../../view/applyTableMove";
import type { MapTileView } from "../../view/mapView";
import { rotateEdges } from "../hex/hexGeometry";
import { gatesForBoardHex } from "../../fixtures/board/boardLayout4Seat";
import { baseGatesForMapTile } from "../../view/baseGatesForMapTile";
import { PromptShell } from "./PromptShell";
import shared from "./promptShared.module.css";

export interface TableOrientTilePromptProps {
  readonly shipName: string;
  readonly entryEdge: string;
  readonly tile: MapTileView;
  readonly rotationSteps: readonly number[];
  readonly selectedRotationSteps: number;
  readonly hexQ: number;
  readonly hexR: number;
  readonly onSelectRotation?: (steps: number) => void;
  readonly onConfirm?: () => void;
  readonly onCancel?: () => void;
}

/** Mid-move orient sub-prompt on `#/` (`MAP-6`). */
export function TableOrientTilePrompt({
  shipName,
  tile,
  rotationSteps,
  selectedRotationSteps,
  hexQ,
  hexR,
  onSelectRotation,
  onConfirm,
  onCancel,
}: TableOrientTilePromptProps) {
  const baseGates = baseGatesForMapTile(tile);
  const options = orientRotationOptions(rotationSteps);
  const headline = orientTilePromptHeadline(tile);

  return (
    <PromptShell
      fitContent
      title="Orient tile"
      headline={`${shipName}: ${headline}`}
      lead="Choose a rotation that keeps your entry gate connected to the hex you moved from."
    >
      <div className={shared.rotationRow}>
        {options.map((option) => {
          const gates =
            baseGates != null
              ? gatesForBoardHex(hexQ, hexR, rotateEdges(baseGates, option.steps))
              : [];
          const body = mapTileViewToBody(tile);
          return (
            <button
              key={option.steps}
              type="button"
              className={shared.rotationPreview}
              aria-pressed={option.steps === selectedRotationSteps}
              onClick={() => onSelectRotation?.(option.steps)}
            >
              <HexTileFigureSvg tiles={[{ body, gates }]} size={64} ariaLabel={option.label} />
              <Typography variant="body1" className={shared.rotationPreviewLabel}>
                {option.label}
              </Typography>
            </button>
          );
        })}
      </div>
      <div className={shared.actions}>
        <Button type="button" onClick={onConfirm}>
          Confirm orientation
        </Button>
        <Button type="button" variant="text" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </PromptShell>
  );
}