import { useEffect, useRef, type RefObject } from "react";
import { createPortal } from "react-dom";
import { galleryCrewCardsById } from "../../fixtures/zoneFixtures";
import type { TableCardInspectTarget } from "../../view/marketCardInspect";
import type { RivalStripView } from "../../view/rivalStripView";
import { FleetShipInfoBox } from "./FleetShipInfoBox";
import styles from "./BotFleetOverlayLayer.module.css";

export function BotFleetOverlayLayer({
  rival,
  overlayHostRef,
  hudRef,
  onInspectCard,
  onClose,
  openStamp,
  selectedShipInstanceId,
  onSelectShip,
  onHoverShip,
}: {
  readonly rival: RivalStripView | undefined;
  readonly overlayHostRef: RefObject<HTMLElement | null>;
  readonly hudRef: RefObject<HTMLElement | null>;
  readonly onInspectCard?: (target: TableCardInspectTarget) => void;
  readonly onClose: () => void;
  /** Bumped when the overlay opens so outside-click handlers ignore the opening click. */
  readonly openStamp: number;
  readonly selectedShipInstanceId?: string;
  readonly onSelectShip: (instanceId: string) => void;
  readonly onHoverShip?: (instanceId: string | null) => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const overlayHost = overlayHostRef.current;
  const open = rival !== undefined;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, open]);

  useEffect(() => {
    if (!open) return;
    const openedAt = performance.now();
    const onPointerDown = (event: PointerEvent) => {
      if (performance.now() - openedAt < 250 && openStamp > 0) return;
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (panelRef.current?.contains(target)) return;
      if (hudRef.current?.contains(target)) return;
      if (target instanceof Element) {
        if (
          target.closest("[data-table-fleet-dock]") ||
          target.closest("[data-table-markets-dock]") ||
          target.closest("[data-market-card-inspector]") ||
          target.closest("[data-market-discard-inspector]") ||
          target.closest("[data-map-hex-inspector]")
        ) {
          return;
        }
      }
      onClose();
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => window.removeEventListener("pointerdown", onPointerDown, true);
  }, [hudRef, onClose, open, openStamp]);

  if (!open || !overlayHost) {
    return null;
  }

  return createPortal(
    <div className={styles.overlayRoot} aria-hidden={false}>
      <button
        type="button"
        className={styles.overlayBackdrop}
        aria-label={`Close ${rival.label} fleet`}
        onClick={onClose}
      />
      <div
        ref={panelRef}
        className={styles.floatingPanel}
        data-block-board-wheel="true"
        role="dialog"
        aria-label={`${rival.label} fleet`}
      >
        <div className={styles.shipRow}>
          {rival.ships.map((ship) => (
            <FleetShipInfoBox
              key={ship.instanceId}
              ship={ship}
              seat={rival.seat}
              crewById={galleryCrewCardsById}
              onInspectCard={onInspectCard}
              highlighted={ship.instanceId === selectedShipInstanceId}
              onHighlight={() => onSelectShip(ship.instanceId)}
              onBoardHover={onHoverShip ? () => onHoverShip(ship.instanceId) : undefined}
              onBoardHoverEnd={onHoverShip ? () => onHoverShip(null) : undefined}
            />
          ))}
        </div>
      </div>
    </div>,
    overlayHost,
  );
}