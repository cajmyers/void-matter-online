import {
  useId,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { seatShapePath } from "../game/SeatMark";
import interactIcon from "../../assets/icons/actions/interact.png";
import { resourceArt } from "../game/resourceArt";
import { resourceIds, resourceInfo, seatNumbers, type ResourceId, type SeatNumber } from "../game/resources";
import { isFullGateOnEdge } from "./gateConnection";
import {
  edgeSegment,
  gateEdgeFraction,
  gateRadiusScale,
  hexBoundingHalfExtents,
  hexCorners,
  hexNexusMarketRimRadius,
  pointsAttribute,
  rimRadiusScale,
  type EdgeName,
} from "./hexGeometry";
import {
  hexTileAnomalyAbilityY,
  hexTileMarketDemandY,
  hexTileMarketLayout,
  hexTileMarketSupplyY,
  hexTileSizeDetail,
  type HexTileMarketLayout,
} from "./hexTileSizes";
import { nexusDetailArt } from "./nexusTileArt";
import styles from "./HexTile.module.css";

export type TileKind = "faceDown" | "planet" | "anomaly" | "nexusCentral" | "nexusRim";

export interface HexTileBodyProps {
  /** Centre of the tile in board coordinates. */
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly kind: TileKind;
  readonly title: string;
  /** Rim Nexus only. */
  readonly seat?: SeatNumber;
  /** Planet only: supply (harvest) and demand (fulfil) resource types (`TRD-1`: no per-planet caps). */
  readonly supply?: readonly ResourceId[];
  readonly demand?: readonly ResourceId[];
  /**
   * Planet only: damage cubes on the supply or demand area (harvest/fulfil each add 2; blocked while any remain;
   * Market Shift removes 1 per game round — design-decisions harvest/fulfil + Market Shift).
   */
  readonly lockedSupply?: number;
  readonly lockedDemand?: number;
  /** Anomaly only: bottom marker for Interact vs passive (`MSN-1`). */
  readonly anomalyAbility?: "interact" | "passive";
  readonly selected?: boolean;
  /** Static specimen (gallery); live boards use `interactive` and CSS `:hover` instead. */
  readonly hovered?: boolean;
  /** Rim highlight on pointer hover (`:hover`); used on the style specimen board. */
  readonly interactive?: boolean;
  /** Planet only: owner art clipped inside the hex when provided (`assets/tiles/planets`). */
  readonly detailArt?: string;
  /** Nexus only: six outer-edge strokes from sector market colours (`MAP-4`). */
  readonly nexusRimEdgeColours?: readonly string[];
  readonly onContextMenu?: (event: ReactMouseEvent<SVGGElement>) => void;
  /** Move picking: grey non-target tiles on the play table. */
  readonly dimmed?: boolean;
  /** Legal Move destination (`MAP-5`). */
  readonly moveReachable?: boolean;
  readonly onPickHex?: (event: ReactMouseEvent<SVGGElement>) => void;
}

const tileClass: Readonly<Record<TileKind, string>> = {
  faceDown: styles.faceDown ?? "",
  planet: styles.planet ?? "",
  anomaly: styles.anomaly ?? "",
  nexusCentral: styles.nexusCentral ?? "",
  nexusRim: styles.nexusRim ?? "",
};

const starPath = "M0 -1 L0.26 -0.26 L1 0 L0.26 0.26 L0 1 L-0.26 0.26 L-1 0 L-0.26 -0.26 Z";

/**
 * Gradients shared by every tile (lit planets, nebulae, halos). SVG ids are
 * document-wide, so render <HexDefs /> ONCE per page, in any <svg>; every HexTileBody and
 * ShipBadge on the page then finds them. (A page may hide them in a zero-size <svg>.)
 */
export function HexDefs() {
  return (
    <defs>
      {resourceIds.map((resource) => (
        <radialGradient key={resource} id={`vm-planet-${resource}`} cx="34%" cy="28%" r="78%">
          <stop offset="0" style={{ stopColor: `color-mix(in srgb, var(--game-resource-${resource}) 45%, white)` }} />
          <stop offset="0.42" style={{ stopColor: `var(--game-resource-${resource})` }} />
          <stop offset="1" style={{ stopColor: `color-mix(in srgb, var(--game-resource-${resource}) 16%, black)` }} />
        </radialGradient>
      ))}
      {resourceIds.map((resource) => (
        <radialGradient key={`halo-${resource}`} id={`vm-halo-${resource}`}>
          <stop offset="0.45" style={{ stopColor: `var(--game-resource-${resource})`, stopOpacity: 0.5 }} />
          <stop offset="1" style={{ stopColor: `var(--game-resource-${resource})`, stopOpacity: 0 }} />
        </radialGradient>
      ))}
      {seatNumbers.map((seat) => (
        <radialGradient key={`seat-${seat}`} id={`vm-halo-seat-${seat}`}>
          <stop offset="0.3" style={{ stopColor: `var(--game-seat-${seat})`, stopOpacity: 0.4 }} />
          <stop offset="1" style={{ stopColor: `var(--game-seat-${seat})`, stopOpacity: 0 }} />
        </radialGradient>
      ))}
      <radialGradient id="vm-halo-nexus">
        <stop offset="0.25" style={{ stopColor: "var(--game-rim-nexus)", stopOpacity: 0.55 }} />
        <stop offset="1" style={{ stopColor: "var(--game-rim-nexus)", stopOpacity: 0 }} />
      </radialGradient>
      <radialGradient id="vm-nebula-a" cx="42%" cy="40%" r="62%">
        <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--game-rim-anomaly) 55%, white)", stopOpacity: 0.95 }} />
        <stop offset="0.5" style={{ stopColor: "var(--game-space-purple)", stopOpacity: 0.85 }} />
        <stop offset="1" style={{ stopColor: "var(--game-space-purple)", stopOpacity: 0 }} />
      </radialGradient>
      <radialGradient id="vm-nebula-b" cx="60%" cy="58%" r="60%">
        <stop offset="0" style={{ stopColor: "var(--palette-primary-main)", stopOpacity: 0.7 }} />
        <stop offset="1" style={{ stopColor: "var(--game-space-teal)", stopOpacity: 0 }} />
      </radialGradient>
      <radialGradient id="vm-facedown" cx="50%" cy="42%" r="70%">
        <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--game-tile-nexus-rim) 70%, var(--game-space-blue))" }} />
        <stop offset="1" style={{ stopColor: "var(--game-tile-nexus-rim)" }} />
      </radialGradient>
      <linearGradient id="vm-gloss" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
    </defs>
  );
}

function DamageLockCube({ x, y, size }: { readonly x: number; readonly y: number; readonly size: number }) {
  const half = size / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-half} y={-half} width={size} height={size} rx={size * 0.2} className={styles.lock} />
      <path
        d={`M${-half * 0.5} ${-half * 0.5}L${half * 0.5} ${half * 0.5}M${half * 0.5} ${-half * 0.5}L${-half * 0.5} ${half * 0.5}`}
        className={styles.lockMark}
      />
    </g>
  );
}

/** Damage cubes sitting inside the market pill while the row is locked. */
function MarketLockStack({
  count,
  rowLabel,
  layout,
}: {
  readonly count: number;
  readonly rowLabel: "Supply" | "Demand";
  readonly layout: HexTileMarketLayout;
}) {
  if (count <= 0) return null;
  const { cube } = layout;
  const step = cube + Math.max(2, Math.round(cube * 0.12));
  const span = (count - 1) * step;
  return (
    <g>
      <title>
        {`${count} damage cube(s) block ${rowLabel.toLowerCase()}; harvest/fulfil adds 2; Market Shift removes 1 per game round`}
      </title>
      {Array.from({ length: count }, (_, index) => {
        const x = count === 1 ? 0 : -span / 2 + index * step;
        return <DamageLockCube key={index} x={x} y={0} size={cube} />;
      })}
    </g>
  );
}

function ResourceRow({
  items,
  y,
  rowLabel,
  locked,
  layout,
}: {
  readonly items: readonly ResourceId[];
  readonly y: number;
  readonly rowLabel: "Supply" | "Demand";
  readonly locked: number;
  readonly layout: HexTileMarketLayout;
}) {
  if (items.length === 0 && locked === 0) return null;
  const { cube, pillHeight, pillWidth, pillPadY } = layout;
  const entryGap = Math.round(cube * 0.2);
  const entryWidth = cube + entryGap;
  const contentWidth = items.length * entryWidth - entryGap;
  const lockStep = cube + Math.max(2, Math.round(cube * 0.12));
  const lockSpan = locked > 1 ? (locked - 1) * lockStep : 0;
  const lockExtent = locked > 0 ? lockSpan + cube : 0;
  const iconsWidth = items.length > 0 ? contentWidth : 0;
  const iconsLocksGap = locked > 0 && iconsWidth > 0 ? Math.round(cube * 0.35) : 0;
  const rowContentWidth = iconsWidth + iconsLocksGap + lockExtent;
  const rowStart = -rowContentWidth / 2;
  const pillW = Math.max(pillWidth, rowContentWidth + cube * 0.6);
  const lockCenterX = rowStart + iconsWidth + iconsLocksGap + lockExtent / 2;
  return (
    <g transform={`translate(0 ${y})`}>
      <rect
        x={-pillW / 2}
        y={-cube / 2 - pillPadY}
        width={pillW}
        height={pillHeight}
        rx={pillHeight / 2}
        className={styles.marketPill}
      />
      {items.map((resource, index) => {
        const info = resourceInfo[resource];
        const left = rowStart + index * entryWidth;
        return (
          <g key={resource} transform={`translate(${left} ${-cube / 2})`}>
            <image
              href={resourceArt[resource]}
              width={cube}
              height={cube}
              className={locked > 0 ? styles.marketResourceMuted : undefined}
            >
              <title>{`${rowLabel}: ${info.name}`}</title>
            </image>
          </g>
        );
      })}
      {locked > 0 ? (
        <g transform={`translate(${lockCenterX} 0)`}>
          <MarketLockStack count={locked} rowLabel={rowLabel} layout={layout} />
        </g>
      ) : null}
    </g>
  );
}

function HexTileClippedArt({
  clipId,
  href,
  artTitle,
  artClip,
  artBounds,
}: {
  readonly clipId: string;
  readonly href: string;
  readonly artTitle: string;
  readonly artClip: ReturnType<typeof hexCorners>;
  readonly artBounds: ReturnType<typeof hexBoundingHalfExtents>;
}) {
  return (
    <>
      <defs>
        <clipPath id={clipId}>
          <polygon points={pointsAttribute(artClip)} />
        </clipPath>
      </defs>
      <image
        href={href}
        x={-artBounds.halfWidth}
        y={-artBounds.halfHeight}
        width={artBounds.halfWidth * 2}
        height={artBounds.halfHeight * 2}
        preserveAspectRatio="xMidYMid slice"
        clipPath={`url(#${clipId})`}
        className={styles.planetDetailArt}
      >
        {artTitle ? <title>{artTitle}</title> : null}
      </image>
    </>
  );
}

/** Bottom-of-hex badge: Interact glyph or Passive label (`implementation-plan` 1b). */
function AnomalyAbilityMarker({ ability, hexSize }: { readonly ability: "interact" | "passive"; readonly hexSize: number }) {
  const { pillHeight, fontSize } = hexTileMarketLayout(hexSize);
  const y = hexTileAnomalyAbilityY(hexSize);
  const icon = Math.round(pillHeight * 0.82);
  const passiveWidth = Math.round(pillHeight * 3.4);
  const interactWidth = Math.round(pillHeight * 1.55);
  const width = ability === "passive" ? passiveWidth : interactWidth;
  return (
    <g transform={`translate(0 ${y})`}>
      <title>{ability === "interact" ? "Interact ability" : "Passive effect"}</title>
      <rect x={-width / 2} y={-pillHeight / 2} width={width} height={pillHeight} rx={pillHeight / 2} className={styles.pill} />
      {ability === "interact" ? (
        <image href={interactIcon} x={-icon / 2} y={-icon / 2} width={icon} height={icon} aria-hidden="true" />
      ) : (
        <text y={0} textAnchor="middle" dominantBaseline="central" className={styles.anomalyAbilityLabel} fontSize={fontSize}>
          Passive
        </text>
      )}
    </g>
  );
}

function rimColour(kind: TileKind, seat: SeatNumber | undefined, supply: readonly ResourceId[]): string {
  if (kind === "nexusCentral") return "var(--game-rim-nexus)";
  if (kind === "nexusRim" && seat) return `var(--game-seat-${seat})`;
  if (kind === "anomaly") return "var(--game-rim-anomaly)";
  const first = supply[0];
  if (kind === "planet" && first) return `var(--game-resource-${first})`;
  return "var(--game-tile-edge)";
}

function NexusMarketRim({
  rimCorners,
  edgeColours,
}: {
  readonly rimCorners: readonly { readonly x: number; readonly y: number }[];
  readonly edgeColours: readonly string[];
}) {
  return (
    <g className={styles.nexusMarketRim} pointerEvents="none">
      {edgeColours.map((stroke, index) => {
        const first = rimCorners[index];
        const second = rimCorners[(index + 1) % rimCorners.length];
        if (!first || !second) {
          return null;
        }
        return (
          <line
            key={index}
            x1={first.x}
            y1={first.y}
            x2={second.x}
            y2={second.y}
            className={styles.nexusMarketRimEdge}
            style={{ stroke }}
          />
        );
      })}
    </g>
  );
}

/** The tile body. Draw all bodies first, then all gates, so a neighbour never covers a gate on a shared edge. */
export function HexTileBody(props: HexTileBodyProps) {
  const {
    x,
    y,
    size,
    kind,
    title,
    seat,
    supply = [],
    demand = [],
    lockedSupply = 0,
    lockedDemand = 0,
    anomalyAbility,
    selected = false,
    hovered = false,
    interactive = false,
    detailArt,
    nexusRimEdgeColours,
    onContextMenu,
    dimmed = false,
    moveReachable = false,
    onPickHex,
  } = props;
  const hexArtClipId = useId();
  const corners = hexCorners(size);
  const rimCorners = hexCorners(size * rimRadiusScale);
  const nexusMarketRimCorners = hexCorners(hexNexusMarketRimRadius(size));
  const inner = hexCorners(size * 0.78);
  const innermost = hexCorners(size * 0.5);
  const firstSupplyResource = supply[0];
  const usePlanetDetailArt = kind === "planet" && detailArt !== undefined;
  const nexusArt =
    kind === "nexusCentral"
      ? nexusDetailArt("nexusCentral")
      : kind === "nexusRim" && seat !== undefined
        ? nexusDetailArt("nexusRim", seat)
        : undefined;
  const showTileTooltip = size < hexTileSizeDetail;
  const marketLayout = kind === "planet" ? hexTileMarketLayout(size) : undefined;
  const artClipRadius = size * 0.94;
  const artClip = hexCorners(artClipRadius);
  const artBounds = hexBoundingHalfExtents(artClipRadius);
  const accent = rimColour(kind, seat, supply);
  const tileStyle = {
    "--rim": accent,
    "--plate-border": "var(--game-tile-plate-border)",
  } as CSSProperties;

  return (
    <g
      transform={`translate(${x} ${y})`}
      className={[
        styles.tile,
        interactive ? styles.interactive : undefined,
        hovered ? styles.hovered : undefined,
        selected ? styles.selected : undefined,
        dimmed ? styles.dimmed : undefined,
        moveReachable ? styles.moveReachable : undefined,
      ]
        .filter(Boolean)
        .join(" ")}
      style={tileStyle}
      onContextMenu={onContextMenu}
      onPointerDown={
        moveReachable && onPickHex
          ? (event) => {
              if (event.button !== 0) return;
              event.stopPropagation();
              onPickHex(event);
            }
          : undefined
      }
    >
      {showTileTooltip ? <title>{title}</title> : null}
      <polygon points={pointsAttribute(corners)} className={`${styles.body} ${tileClass[kind]}`} />

      {kind === "faceDown" ? (
        <>
          <polygon points={pointsAttribute(corners)} fill="url(#vm-facedown)" />
          <polygon points={pointsAttribute(inner)} className={styles.faceDownInner} />
          <text y={size * 0.2} textAnchor="middle" className={styles.questionMark} fontSize={size * 0.58}>
            ?
          </text>
        </>
      ) : null}

      {kind === "planet" ? (
        <>
          {usePlanetDetailArt ? (
            <HexTileClippedArt
              clipId={hexArtClipId}
              href={detailArt}
              artTitle={showTileTooltip ? title : ""}
              artClip={artClip}
              artBounds={artBounds}
            />
          ) : (
            <>
              {firstSupplyResource ? (
                <circle cy={-size * 0.2} r={size * 0.66} fill={`url(#vm-halo-${firstSupplyResource})`} />
              ) : null}
              <circle
                cy={-size * 0.2}
                r={size * 0.36}
                fill={
                  firstSupplyResource
                    ? `url(#vm-planet-${firstSupplyResource})`
                    : "var(--game-tile-planet)"
                }
                className={styles.sphere}
              />
            </>
          )}
          {marketLayout ? (
            <>
              <ResourceRow items={demand} y={hexTileMarketDemandY(size)} rowLabel="Demand" locked={lockedDemand} layout={marketLayout} />
              <ResourceRow items={supply} y={hexTileMarketSupplyY(size)} rowLabel="Supply" locked={lockedSupply} layout={marketLayout} />
            </>
          ) : null}
        </>
      ) : null}

      {kind === "anomaly" ? (
        <>
          {detailArt !== undefined ? (
            <HexTileClippedArt
              clipId={`${hexArtClipId}-anomaly`}
              href={detailArt}
              artTitle={showTileTooltip ? title : ""}
              artClip={artClip}
              artBounds={artBounds}
            />
          ) : (
            <>
              <circle cy={-size * 0.12} r={size * 0.74} fill="url(#vm-nebula-a)" />
              <circle cx={size * 0.1} cy={-size * 0.04} r={size * 0.5} fill="url(#vm-nebula-b)" />
              <g transform={`translate(0 ${-size * 0.14}) scale(${size * 0.3})`}>
                <path d={starPath} className={styles.anomalyStar} />
              </g>
            </>
          )}
          {anomalyAbility ? (
            <AnomalyAbilityMarker ability={anomalyAbility} hexSize={size} />
          ) : null}
        </>
      ) : null}

      {kind === "nexusCentral" ? (
        <>
          {nexusArt ? (
            <HexTileClippedArt
              clipId={`${hexArtClipId}-central`}
              href={nexusArt}
              artTitle={showTileTooltip ? title : ""}
              artClip={artClip}
              artBounds={artBounds}
            />
          ) : (
            <>
              <circle r={size * 0.85} fill="url(#vm-halo-nexus)" />
              <polygon points={pointsAttribute(inner)} className={styles.nexusRing} />
              <polygon points={pointsAttribute(innermost)} className={styles.nexusRing} />
            </>
          )}
        </>
      ) : null}

      {kind === "nexusRim" && seat ? (
        <>
          {nexusArt ? (
            <HexTileClippedArt
              clipId={`${hexArtClipId}-rim-${seat}`}
              href={nexusArt}
              artTitle={showTileTooltip ? title : ""}
              artClip={artClip}
              artBounds={artBounds}
            />
          ) : (
            <>
              <circle r={size * 0.75} fill={`url(#vm-halo-seat-${seat})`} />
              <polygon points={pointsAttribute(inner)} className={styles.nexusRing} style={{ stroke: `var(--game-seat-${seat})`, strokeWidth: 2 }} />
            </>
          )}
          {/* The label sits low so a ship parked on the tile (drawn at the centre) never covers it. */}
          {/* A pill behind the label keeps it legible over the busy tile art. */}
          <rect
            x={-size * 0.24}
            y={size * 0.66 - size * 0.18}
            width={size * 0.48}
            height={size * 0.36}
            rx={size * 0.18}
            className={styles.pill}
          />
          <text y={size * 0.66} textAnchor="middle" dominantBaseline="central" className={styles.nexusLabel} fontSize={size * 0.24}>
            {`N${seat}`}
          </text>
        </>
      ) : null}

      <polygon points={pointsAttribute(corners)} fill="url(#vm-gloss)" pointerEvents="none" />
      {nexusRimEdgeColours && nexusRimEdgeColours.length === 6 ? (
        <NexusMarketRim rimCorners={nexusMarketRimCorners} edgeColours={nexusRimEdgeColours} />
      ) : (
        <polygon points={pointsAttribute(rimCorners)} className={styles.rim} pointerEvents="none" />
      )}
    </g>
  );
}

export interface HexGatesProps {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  /** Printed warp gates on this tile (`MAP-5`). Half-connected edges look the same; only one hex has a gate there. */
  readonly gates: readonly EdgeName[];
  /** With axial coords and the board gate map, connected edges render white (`MAP-5`). */
  readonly q?: number;
  readonly r?: number;
  readonly gatesByTile?: ReadonlyMap<string, readonly EdgeName[]>;
}

export function HexGates({ x, y, size, gates, q, r, gatesByTile }: HexGatesProps) {
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      {gates.map((edge) => {
        const full =
          q !== undefined && r !== undefined && gatesByTile !== undefined && isFullGateOnEdge(q, r, edge, gatesByTile);
        const [first, second] = edgeSegment(size, edge, gateEdgeFraction, gateRadiusScale);
        return (
          <line
            key={edge}
            x1={first.x}
            y1={first.y}
            x2={second.x}
            y2={second.y}
            className={full ? (styles.gateFull ?? styles.gate) : styles.gate}
          />
        );
      })}
    </g>
  );
}

export interface ShipBadgeProps {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly seat: SeatNumber;
  readonly pinned?: boolean;
  readonly selected?: boolean;
  readonly hovered?: boolean;
  readonly dimmed?: boolean;
  /** When false, pan and hex inspect pass through the badge (play table). */
  readonly pointerEvents?: boolean;
  readonly onPointerEnter?: () => void;
  readonly onPointerLeave?: () => void;
  readonly onPointerDown?: (event: ReactPointerEvent<SVGGElement>) => void;
  readonly onClick?: (event: ReactMouseEvent<SVGGElement>) => void;
  readonly onContextMenu?: (event: ReactMouseEvent<SVGGElement>) => void;
}

/** A ship on the board: the seat colour and the seat shape (never colour alone). */
export function ShipBadge({
  x,
  y,
  size,
  seat,
  pinned = false,
  selected = false,
  hovered = false,
  dimmed = false,
  pointerEvents = true,
  onPointerEnter,
  onPointerLeave,
  onPointerDown,
  onClick,
  onContextMenu,
}: ShipBadgeProps) {
  const radius = size * 0.2;
  const glow = { "--ship": `var(--game-seat-${seat})` } as CSSProperties;
  const style = { ...glow, pointerEvents: pointerEvents ? undefined : "none" } as CSSProperties;
  const emphasized = hovered || selected;
  const className = [
    styles.ship,
    emphasized ? styles.shipEmphasis : "",
    pointerEvents && (onPointerEnter || onClick || onContextMenu) ? styles.shipInteractive : "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <g
      transform={`translate(${x} ${y})`}
      data-ship-badge="true"
      style={style}
      opacity={dimmed ? 0.35 : undefined}
      className={className}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown}
      onClick={onClick}
      onContextMenu={onContextMenu}
    >
      <title>{`Ship, seat ${seat}${pinned ? ", pinned" : ""}${selected ? ", selected" : ""}`}</title>
      {pinned ? <circle r={radius + 5} className={styles.pinned} /> : null}
      {hovered && !selected ? <circle r={radius + 9} className={styles.hoverRing} /> : null}
      {selected ? <circle r={radius + 9} className={styles.selectRing} /> : null}
      <circle r={radius} style={{ fill: `var(--game-seat-${seat})` }} className={styles.shipDisc} />
      <g transform={`translate(${-radius * 0.62} ${-radius * 0.62}) scale(${(radius * 1.24) / 24})`}>
        <path d={seatShapePath(seat)} style={{ fill: `var(--game-seat-${seat}-contrast)` }} />
      </g>
    </g>
  );
}
