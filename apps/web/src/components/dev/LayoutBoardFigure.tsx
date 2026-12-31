import type { SeatNumber } from "../game/resources";
import figureStyles from "../hex/HexTileFigure.module.css";
import { axialKey, axialToPixel } from "../hex/hexGeometry";
import type { Axial } from "../hex/hexGeometry";
import { HexGates, HexTileBody } from "../hex/HexTile";
import { hexTileSizeGalleryBoard } from "../hex/hexTileSizes";
import { gatesForBoard2SeatHex } from "../../fixtures/board/boardLayout2Seat";
import { gatesForBoard3SeatHex } from "../../fixtures/board/boardLayout3Seat";
import { gatesForBoardHex } from "../../fixtures/board/boardLayout4Seat";
const size = hexTileSizeGalleryBoard;

export type LayoutBoardPreset = { readonly kind: "2seat" } | { readonly kind: "3seat" } | { readonly kind: "4seat" };

interface LayoutBoardFigureProps {
  readonly hexes: readonly Axial[];
  readonly central: Axial;
  readonly outerRimBySeat: Readonly<Partial<Record<SeatNumber, Axial>>>;
  readonly preset: LayoutBoardPreset;
  readonly ariaLabel: string;
}

function gatesForHex(
  preset: LayoutBoardPreset,
  q: number,
  r: number,
  tileKind: "central" | "rim" | "faceDown",
) {
  if (tileKind === "faceDown") return [];
  if (preset.kind === "2seat") return gatesForBoard2SeatHex(q, r);
  if (preset.kind === "3seat") return gatesForBoard3SeatHex(q, r);
  return gatesForBoardHex(q, r, []);
}

export function LayoutBoardFigure({ hexes, central, outerRimBySeat, preset, ariaLabel }: LayoutBoardFigureProps) {
  const outerRimKeys = new Set(
    Object.values(outerRimBySeat).map((coord) => (coord ? axialKey(coord.q, coord.r) : "")),
  );

  const placed = hexes.map((hex) => {
    const centre = axialToPixel(hex.q, hex.r, size);
    const key = axialKey(hex.q, hex.r);
    let kind: "central" | "rim" | "faceDown" = "faceDown";
    let seat: SeatNumber | undefined;
    if (hex.q === central.q && hex.r === central.r) {
      kind = "central";
    } else if (outerRimKeys.has(key)) {
      kind = "rim";
      for (const seatKey of [1, 2, 3, 4] as const) {
        const coord = outerRimBySeat[seatKey];
        if (coord && coord.q === hex.q && coord.r === hex.r) seat = seatKey;
      }
    }
    const gates = gatesForHex(preset, hex.q, hex.r, kind);
    const body =
      kind === "central"
        ? { kind: "nexusCentral" as const, title: "Central Nexus" }
        : kind === "rim" && seat
          ? {
              kind: "nexusRim" as const,
              title: `Outer Rim Nexus N${seat}`,
              seat,
            }
          : { kind: "faceDown" as const, title: "Undiscovered tile" };
    return { hex, centre, body, gates };
  });

  const gatesByTile = new Map(placed.map(({ hex, gates }) => [axialKey(hex.q, hex.r), gates] as const));
  const pad = size * 1.12;
  const xs = placed.map(({ centre }) => centre.x);
  const ys = placed.map(({ centre }) => centre.y);
  const minX = Math.min(...xs) - pad;
  const minY = Math.min(...ys) - pad;
  const width = Math.max(...xs) - minX + pad;
  const height = Math.max(...ys) - minY + pad;

  return (
    <svg
      className={figureStyles.intrinsic}
      viewBox={`${minX} ${minY} ${width} ${height}`}
      width={width}
      height={height}
      role="img"
      aria-label={ariaLabel}
    >
      {placed.map(({ hex, centre, body }) => (
        <HexTileBody key={axialKey(hex.q, hex.r)} x={centre.x} y={centre.y} size={size} {...body} />
      ))}
      {placed.map(({ hex, centre, gates }) => (
        <HexGates
          key={axialKey(hex.q, hex.r)}
          x={centre.x}
          y={centre.y}
          size={size}
          q={hex.q}
          r={hex.r}
          gates={gates}
          gatesByTile={gatesByTile}
        />
      ))}
    </svg>
  );
}