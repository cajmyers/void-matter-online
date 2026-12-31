import {
  memo,
  useMemo,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { axialKey, axialToPixel } from "../hex/hexGeometry";
import { HexGates, HexTileBody, ShipBadge } from "../hex/HexTile";
import figureStyles from "../hex/HexTileFigure.module.css";
import { hexTileSizeBoard } from "../hex/hexTileSizes";
import type { SeatNumber } from "../game/resources";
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
  readonly hoveredShipInstanceId?: string | null;
  readonly selectedShipInstanceId?: string | null;
  readonly viewerSeat?: SeatNumber;
  readonly onShipHover?: (instanceId: string | null) => void;
  /** Left or right click on a player/bot ship badge (not enemy faction tokens). */
  readonly onShipPress?: (instanceId: string, seat: SeatNumber) => void;
  readonly selectableShipInstanceIds?: ReadonlySet<string> | null;
  readonly onInspectHex?: (hex: MapHexView, event: ReactMouseEvent<SVGGElement>) => void;
  readonly moveDestinationKeys?: ReadonlySet<string>;
  readonly moveDestinationHex?: { readonly q: number; readonly r: number };
  readonly onPickMoveDestination?: (hex: MapHexView) => void;
  readonly tradeFocusKeys?: ReadonlySet<string>;
}

/** SVG hex map from a `GameView` map slice. Parent must render `<HexDefs />` once on the page. */
function GameBoardInner({
  view,
  hexSize = hexTileSizeBoard,
  inspectedHex,
  hoveredShipInstanceId,
  selectedShipInstanceId,
  viewerSeat,
  onShipHover,
  onShipPress,
  selectableShipInstanceIds,
  onInspectHex,
  moveDestinationKeys,
  moveDestinationHex,
  onPickMoveDestination,
  tradeFocusKeys,
}: GameBoardProps) {
  const movePickActive = moveDestinationKeys !== undefined && moveDestinationKeys.size > 0;
  const tradePickActive = tradeFocusKeys !== undefined && tradeFocusKeys.size > 0;
  const { zoom, interactiveZoom } = useBoardCamera();
  const rasterDpr = boardRasterDpr();
  const layoutZoom = boardRasterZoomScale(zoom, interactiveZoom);
  const shipsOnBoard = useMemo(() => {
    const laidOut = layoutShipsOnMap(view.ships);
    if (hoveredShipInstanceId == null) return laidOut;
    const without = laidOut.filter((ship) => ship.instanceId !== hoveredShipInstanceId);
    const hovered = laidOut.find((ship) => ship.instanceId === hoveredShipInstanceId);
    return hovered ? [...without, hovered] : laidOut;
  }, [hoveredShipInstanceId, view.ships]);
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
        const key = axialKey(hex.q, hex.r);
        const inspected = inspectedHex?.q === hex.q && inspectedHex?.r === hex.r;
        const moveReachable = Boolean(movePickActive && moveDestinationKeys?.has(key));
        const tradeFocused = Boolean(tradePickActive && tradeFocusKeys?.has(key));
        const moveSelected =
          moveDestinationHex?.q === hex.q && moveDestinationHex?.r === hex.r;
        const dimmed =
          (movePickActive && !moveReachable && !moveSelected) ||
          (tradePickActive && !tradeFocused);
        return (
          <HexTileBody
            key={key}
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
            onPickHex={
              moveReachable && onPickMoveDestination
                ? () => {
                    onPickMoveDestination(hex);
                  }
                : undefined
            }
            {...body}
            {...(nexusRim ? { nexusRimEdgeColours: nexusRim } : {})}
            selected={inspected || moveSelected || Boolean(body.selected)}
            dimmed={dimmed}
            moveReachable={moveReachable || tradeFocused}
          />
        );
      })}
      {placed.map(({ hex, centre, gates }) => {
        const key = axialKey(hex.q, hex.r);
        const moveReachable = Boolean(movePickActive && moveDestinationKeys?.has(key));
        const tradeFocused = Boolean(tradePickActive && tradeFocusKeys?.has(key));
        const moveSelected =
          moveDestinationHex?.q === hex.q && moveDestinationHex?.r === hex.r;
        const dimmed =
          (movePickActive && !moveReachable && !moveSelected) ||
          (tradePickActive && !tradeFocused);
        return (
          <g key={`gates-${key}`} opacity={dimmed ? 0.32 : 1}>
            <HexGates
              x={centre.x}
              y={centre.y}
              size={hexSize}
              q={hex.q}
              r={hex.r}
              gates={gates}
              gatesByTile={gatesByTile}
            />
          </g>
        );
      })}
      {shipsOnBoard.map((ship) => {
        const centre = axialToPixel(ship.q, ship.r, hexSize);
        const lanePx = shipLanePixelOffset(ship.laneUnit, hexSize);
        const viewerShip = viewerSeat !== undefined && ship.seat === viewerSeat;
        const fleetShip = Boolean(ship.instanceId && !ship.enemyFactionId);
        const selectable =
          !viewerShip ||
          !ship.instanceId ||
          selectableShipInstanceIds === undefined ||
          selectableShipInstanceIds === null ||
          selectableShipInstanceIds.has(ship.instanceId);
        const interactive = Boolean(
          fleetShip && (onShipHover || (onShipPress && (viewerShip ? selectable : true))),
        );
        const openShipDetails = (event: ReactMouseEvent<SVGGElement>) => {
          if (!ship.instanceId || !onShipPress) {
            return;
          }
          if (viewerShip && !selectable) {
            return;
          }
          event.stopPropagation();
          onShipPress(ship.instanceId, ship.seat);
        };
        const onShipPointerDown = (event: ReactPointerEvent<SVGGElement>) => {
          if (event.button !== 0) {
            return;
          }
          event.stopPropagation();
        };
        return (
          <ShipBadge
            key={`${ship.instanceId ?? ship.seat}-${ship.q},${ship.r}-${ship.laneUnit}`}
            x={centre.x + lanePx}
            y={centre.y}
            size={hexSize}
            seat={ship.seat}
            pinned={ship.pinned}
            selected={Boolean(
              viewerShip && selectedShipInstanceId != null && ship.instanceId === selectedShipInstanceId,
            )}
            hovered={Boolean(
              ship.hovered ||
                (hoveredShipInstanceId != null && ship.instanceId === hoveredShipInstanceId),
            )}
            dimmed={Boolean(
              viewerShip &&
                ship.instanceId &&
                selectableShipInstanceIds != null &&
                !selectableShipInstanceIds.has(ship.instanceId),
            )}
            pointerEvents={interactive}
            onPointerEnter={
              ship.instanceId && onShipHover ? () => onShipHover(ship.instanceId!) : undefined
            }
            onPointerLeave={onShipHover ? () => onShipHover(null) : undefined}
            onPointerDown={onShipPress && fleetShip ? onShipPointerDown : undefined}
            onClick={onShipPress && fleetShip ? openShipDetails : undefined}
            onContextMenu={
              onShipPress && fleetShip
                ? (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    openShipDetails(event);
                  }
                : undefined
            }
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