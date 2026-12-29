import type { CSSProperties, KeyboardEvent, MouseEvent } from "react";
import { playerShips } from "@void-matter/content";
import { ShipCard } from "../game/ShipCard";
import { cardWidthDetail } from "../game/cardSizes";
import { shipCardPropsFromPlayerShip } from "../../fixtures/shipCardFixtures";
import type { GalleryCrewCard } from "../../fixtures/crewCardFixtures";
import type { SeatNumber } from "../game/resources";
import { ownerGalleryAssetCardsById } from "../../fixtures/sectorAssetCards";
import { deriveFleetShipStats, fleetCargoHoldSlots } from "../../view/fleetShipStats";
import type { FleetShipView } from "../../view/fleetView";
import { FleetShipStatsSummary } from "./FleetShipStatsSummary";
import type { TableCardInspectTarget } from "../../view/marketCardInspect";
import { Typography } from "../Typography/Typography";
import { InspectableMarketCard } from "./InspectableMarketCard";
import { InstalledComponentStack } from "./InstalledComponentStack";
import styles from "./FleetShipInfoBox.module.css";

const fleetCardWidth = cardWidthDetail;

export function FleetShipInfoBox({
  ship,
  seat,
  crewById,
  onInspectCard,
  highlighted = false,
  onHighlight,
  onBoardHover,
  onBoardHoverEnd,
}: {
  readonly ship: FleetShipView;
  readonly seat: SeatNumber;
  readonly crewById: Readonly<Record<string, GalleryCrewCard>>;
  readonly onInspectCard?: (target: TableCardInspectTarget) => void;
  /** Matches the selected ship token on the board when this panel is active. */
  readonly highlighted?: boolean;
  readonly onHighlight?: () => void;
  readonly onBoardHover?: () => void;
  readonly onBoardHoverEnd?: () => void;
}) {
  const catalogue = playerShips.find((row) => row.id === ship.shipCatalogueId);
  if (!catalogue) {
    return null;
  }
  const shipProps = shipCardPropsFromPlayerShip(catalogue);
  const stats = deriveFleetShipStats(catalogue, ship, ownerGalleryAssetCardsById);
  const cargoHoldSlots = fleetCargoHoldSlots(stats.cargo, ship.cargoResourceIds);
  const style = {
    "--zone-rim": "var(--game-ship-rim)",
    "--fleet-seat": `var(--game-seat-${seat})`,
  } as CSSProperties;
  const panelClassName = [
    styles.panel,
    highlighted ? styles.panelHighlighted : undefined,
    onHighlight ? styles.panelSelectable : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  const activateHighlight = () => onHighlight?.();

  const onPanelClick = (event: MouseEvent<HTMLElement>) => {
    if (!onHighlight) return;
    const target = event.target;
    if (target instanceof Element && target.closest("[data-fleet-ship-select-ignore]")) return;
    activateHighlight();
  };

  const onPanelKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!onHighlight) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    activateHighlight();
  };

  return (
    <article
      className={panelClassName}
      style={style}
      data-fleet-ship-panel="true"
      onPointerEnter={onBoardHover}
      onPointerLeave={onBoardHoverEnd}
      {...(onHighlight
        ? {
            role: "button" as const,
            tabIndex: 0,
            "aria-pressed": highlighted,
            onClick: onPanelClick,
            onKeyDown: onPanelKeyDown,
          }
        : {})}
    >
      <header className={styles.head}>
        <Typography variant="subtitle1" className={styles.title}>
          {ship.displayName}
        </Typography>
        {ship.pinned ? (
          <Typography variant="caption" className={styles.subtitle}>
            Pinned — Move blocked until you Evade or Attack
          </Typography>
        ) : null}
      </header>
      <FleetShipStatsSummary stats={stats} />
      <div className={styles.shipColumn}>
        <div className={styles.shipCard}>
          {onInspectCard ? (
            <InspectableMarketCard
              label={ship.displayName}
              onInspect={() =>
                onInspectCard({
                  kind: "ship",
                  catalogueId: ship.shipCatalogueId,
                  damage: ship.damage,
                })
              }
            >
              <ShipCard
                {...shipProps}
                width={fleetCardWidth}
                damage={ship.damage}
                cargo={stats.cargo}
                cargoHoldSlots={cargoHoldSlots}
              />
            </InspectableMarketCard>
          ) : (
            <ShipCard
              {...shipProps}
              width={fleetCardWidth}
              damage={ship.damage}
              cargo={stats.cargo}
              cargoHoldSlots={cargoHoldSlots}
            />
          )}
        </div>
        <InstalledComponentStack
          installedComponentIds={ship.installedComponentIds}
          crewCatalogueIds={ship.crewCatalogueIds}
          crewById={crewById}
          cardWidth={fleetCardWidth}
          onInspectCard={onInspectCard}
        />
      </div>
    </article>
  );
}