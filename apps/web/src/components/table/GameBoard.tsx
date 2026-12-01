import { memo, useMemo, type CSSProperties, type MouseEvent as ReactMouseEvent } from "react";
import { axialKey, axialToPixel } from "../hex/hexGeometry";
import { HexGates, HexTileBody, ShipBadge } from "../hex/HexTile";
import figureStyles from "../hex/HexTileFigure.module.css";
import { hexTileSizeBoard } from "../hex/hexTileSizes";
import type { GameView } from "../../view/gameView";
import { mapTileViewToBody } from "../../view/mapHexPresentation";
import type { MapHexView } from "../../view/mapView";
import { nexusRimEdgeColoursForTile } from "../../view/nexusTileRim";
import { layoutShipsOnMap, shipLanePixelOffset } from "../../view/shipHexLaneLayout";
import { boardRasterDpr, boardRasterZoomScale, useBoardCamera } from "./boardCameraContext";

export interface GameBoardProps {
  readonly view: Pick<GameView, "map" | "ships" | "seatCount">;
  readonly hexSize?: number;
  readonly inspectedHex?: { readonly q: number; readonly r: number };
  readonly selectedShipInstanceId?: string;
  readonly onInspectHex?: (hex: MapHexView, event: ReactMouseEvent<SVGGElement>) => void;
}

/** SVG hex map from a `GameView` map slice. Parent must render `<HexDefs />` once on the page. */
function GameBoardInner({
  view,
  hexSize = hexTileSizeBoard,
  inspectedHex,
  selectedShipInstanceId,
  onInspectHex,
}: GameBoardProps) {
  const { zoom, interactiveZoom } = useBoardCamera();
  const rasterDpr = boardRasterDpr();
  const layoutZoom = boardRasterZoomScale(zoom, interactiveZoom);
  const shipsOnBoard = useMemo(() => layoutShipsOnMap(view.ships), [view.ships]);
  const placed = useMemo(
    () =>
      view.map.map((hex) => {
        const centre = axialToPixel(hex.q, hex.r, hexSize);
        const body = mapTileViewToBody(hex.tile);
        const nexusRim = nexusRimEdgeColoursForTile(hex.tile, view.seatCount);
        return { hex, centre, body, gates: hex.gates, nexusRim };
      }),
    [hexSize, view.map, view.seatCount],
  );
  const gatesByTile = useMemo(
    () => new Map(view.map.map((hex) => [axialKey(hex.q, hex.r), hex.gates] as const)),
    [view.map],
  );

  const pad = hexSize * 1.15;
  const { minX, minY, width, height } = useMemo(() => {
    const xs = placed.map(({ centre }) => centre.x);
    const ys = placed.map(({ centre }) => centre.y);
    const minX = Math.min(...xs) - pad;
    const minY = Math.min(...ys) - pad;
    const width = Math.max(...xs) - minX + pad;
    const height = Math.max(...ys) - minY + pad;
    return { minX, minY, width, height };
  }, [pad, placed]);

  const backingScale = rasterDpr * layoutZoom;
  const layoutWidth = width * layoutZoom;
  const layoutHeight = height * layoutZoom;
  const svgStyle = { width: layoutWidth, height: layoutHeight } satisfies CSSProperties;

  return (
    <svg
      className={figureStyles.intrinsic}
      viewBox={`${minX} ${minY} ${width} ${height}`}
      width={width * backingScale}
      height={height * backingScale}
      style={svgStyle}
      role="img"
      aria-label="Void Matter game board"
    >
      {placed.map(({ hex, centre, body, nexusRim }) => {
        const inspected = inspectedHex?.q === hex.q && inspectedHex?.r === hex.r;
        return (
          <HexTileBody
            key={axialKey(hex.q, hex.r)}
            x={centre.x}
            y={centre.y}
            size={hexSize}
            interactive
            onContextMenu={
              onInspectHex
                ? (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    onInspectHex(hex, event);
                  }
                : undefined
            }
            {...body}
            {...(nexusRim ? { nexusRimEdgeColours: nexusRim } : {})}
            selected={inspected || Boolean(body.selected)}
          />
        );
      })}
      {placed.map(({ hex, centre, gates }) => (
        <HexGates
          key={`gates-${axialKey(hex.q, hex.r)}`}
          x={centre.x}
          y={centre.y}
          size={hexSize}
          q={hex.q}
          r={hex.r}
          gates={gates}
          gatesByTile={gatesByTile}
        />
      ))}
      {shipsOnBoard.map((ship) => {
        const centre = axialToPixel(ship.q, ship.r, hexSize);
        const lanePx = shipLanePixelOffset(ship.laneUnit, hexSize);
        return (
          <ShipBadge
            key={`${ship.instanceId ?? ship.seat}-${ship.q},${ship.r}-${ship.laneUnit}`}
            x={centre.x + lanePx}
            y={centre.y}
            size={hexSize}
            seat={ship.seat}
            pinned={ship.pinned}
            selected={
              selectedShipInstanceId !== undefined
                ? ship.instanceId === selectedShipInstanceId
                : Boolean(ship.selected)
            }
            hovered={ship.hovered}
            pointerEvents={false}
          />
        );
      })}
    </svg>
  );
}

/**
 * Memoized pan repaints only; settled zoom still bumps backing-store via context.
 * Interactive zoom uses CSS scale so the heavy SVG does not resize each wheel tick.
 */
export const GameBoard = memo(GameBoardInner);