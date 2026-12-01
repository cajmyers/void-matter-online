import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import type { ZoneTabDockTab } from "../game/ZoneTabDock";
import { galleryCrewCardsById } from "../../fixtures/zoneFixtures";
import type { ActionTokenKind } from "../game/resources";
import type { ViewerFleetView } from "../../view/fleetView";
import type { MapHexView, ShipOnMapView } from "../../view/mapView";
import type { TableCardInspectTarget } from "../../view/marketCardInspect";
import { buildFleetDockTabs, defaultFleetDockTab } from "./fleetDockTabs";
import { FleetDockShipRail } from "./FleetDockShipRail";
import { FleetGeneralActionTokens } from "./FleetGeneralActionTokens";
import { FleetTurnControls } from "./FleetTurnControls";
import styles from "./TableFleetDock.module.css";

export function TableFleetDock({
  fleet,
  selectedShipInstanceId = null,
  overlayHostRef,
  onActiveShip,
  onInspectCard,
  onRequestClosePeer,
  externalCloseSignal,
  showTurnControls = false,
  undoLocked,
  onPass,
  onUndo,
  onActionTokenPress,
  onGeneralActionPress,
  onHoverShip,
  tradeDisabled = false,
  interactDisabled = false,
  tacticalDisabled = false,
  selectableShipInstanceIds,
  map,
  shipsOnMap,
}: {
  readonly fleet: ViewerFleetView;
  readonly map: readonly MapHexView[];
  readonly shipsOnMap: readonly ShipOnMapView[];
  readonly selectedShipInstanceId?: string | null;
  readonly overlayHostRef: RefObject<HTMLElement | null>;
  readonly onActiveShip: (instanceId: string) => void;
  readonly onInspectCard?: (target: TableCardInspectTarget) => void;
  /** Markets dock bumps this when a market tab opens so the fleet overlay closes. */
  readonly externalCloseSignal?: number;
  readonly onRequestClosePeer?: () => void;
  readonly showTurnControls?: boolean;
  readonly undoLocked?: boolean;
  readonly onPass?: () => void;
  readonly onUndo?: () => void;
  readonly onActionTokenPress?: (kind: ActionTokenKind, shipInstanceId: string) => void;
  readonly onGeneralActionPress?: (kind: ActionTokenKind) => void;
  readonly onHoverShip?: (instanceId: string | null) => void;
  readonly tradeDisabled?: boolean;
  readonly interactDisabled?: boolean;
  readonly tacticalDisabled?: boolean;
  readonly selectableShipInstanceIds?: ReadonlySet<string> | null;
}) {
  const barRef = useRef<HTMLElement>(null);
  const defaultTabId = defaultFleetDockTab(fleet);
  const [fleetOpen, setFleetOpen] = useState(false);
  const [activeTabId, setActiveTabId] = useState<string>(defaultTabId);
  const tabs = useMemo(
    () =>
      buildFleetDockTabs(
        fleet,
        galleryCrewCardsById,
        map,
        shipsOnMap,
        onInspectCard,
        onActiveShip,
        selectedShipInstanceId ?? activeTabId,
        onHoverShip,
      ),
    [activeTabId, fleet, map, onActiveShip, onHoverShip, onInspectCard, selectedShipInstanceId, shipsOnMap],
  );

  useEffect(() => {
    if (selectedShipInstanceId) {
      setActiveTabId(selectedShipInstanceId);
    }
  }, [selectedShipInstanceId]);

  const onTabHover = useCallback(
    (tabId: string) => {
      onHoverShip?.(tabId);
    },
    [onHoverShip],
  );

  const onTabHoverEnd = useCallback(() => {
    onHoverShip?.(null);
  }, [onHoverShip]);

  const onFleetDockClick = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      if (!onActionTokenPress) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      if (target.closest("[data-fleet-general-actions]")) {
        return;
      }
      const button = target.closest<HTMLButtonElement>("button[data-fleet-action-token]");
      if (!button || button.disabled) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      const kind = button.dataset.fleetActionToken as ActionTokenKind | undefined;
      const shipId = button.dataset.fleetActionShip;
      if (!kind) {
        return;
      }
      if (shipId) {
        onActionTokenPress(kind, shipId);
        return;
      }
      onGeneralActionPress?.(kind);
    },
    [onActionTokenPress, onGeneralActionPress],
  );
  const panelRef = useRef<HTMLDivElement>(null);
  const ignoreCloseUntil = useRef(0);

  const closeFleet = useCallback(() => setFleetOpen(false), []);

  const onTabSelect = useCallback(
    (tabId: string) => {
      if (fleetOpen && tabId === activeTabId) {
        setFleetOpen(false);
        return;
      }
      onRequestClosePeer?.();
      ignoreCloseUntil.current = performance.now() + 250;
      setActiveTabId(tabId);
      if (selectableShipInstanceIds && !selectableShipInstanceIds.has(tabId)) {
        return;
      }
      onActiveShip(tabId);
      setFleetOpen(true);
    },
    [activeTabId, fleetOpen, onActiveShip, onRequestClosePeer, selectableShipInstanceIds],
  );

  useEffect(() => {
    if (externalCloseSignal === undefined || externalCloseSignal === 0) {
      return;
    }
    closeFleet();
  }, [closeFleet, externalCloseSignal]);

  const active = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0];
  const overlayHost = overlayHostRef.current;

  useEffect(() => {
    if (!fleetOpen) return;
    ignoreCloseUntil.current = performance.now() + 250;
  }, [fleetOpen, activeTabId]);

  useEffect(() => {
    if (!fleetOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeFleet();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeFleet, fleetOpen]);

  useEffect(() => {
    if (!fleetOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (performance.now() < ignoreCloseUntil.current) return;
      const target = event.target;
      if (!(target instanceof Node)) return;
      const panel = panelRef.current;
      if (panel?.contains(target)) return;
      if (barRef.current?.contains(target)) return;
      if (target instanceof Element) {
        if (
          target.closest("[data-market-card-inspector]") ||
          target.closest("[data-market-discard-inspector]") ||
          target.closest("[data-map-hex-inspector]")
        ) {
          return;
        }
      }
      closeFleet();
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => window.removeEventListener("pointerdown", onPointerDown, true);
  }, [closeFleet, fleetOpen]);

  return (
    <section
      ref={barRef}
      className={styles.bar}
      data-table-fleet-dock="true"
      aria-label="Your fleet"
      onClickCapture={onFleetDockClick}
    >
      <div className={styles.navRow}>
        <FleetDockShipRail
          tabs={tabs}
          activeTabId={activeTabId}
          fleetOpen={fleetOpen}
          selectedShipInstanceId={selectedShipInstanceId}
          selectableShipInstanceIds={selectableShipInstanceIds}
          onTabSelect={onTabSelect}
          onTabHover={onHoverShip ? onTabHover : undefined}
          onTabHoverEnd={onHoverShip ? onTabHoverEnd : undefined}
          generalActions={
            <FleetGeneralActionTokens
              tokens={fleet.generalActionTokens}
              tradeDisabled={tradeDisabled}
              interactDisabled={interactDisabled}
              tacticalDisabled={tacticalDisabled}
              onGeneralActionPress={onGeneralActionPress}
            />
          }
          turnControls={
            showTurnControls ? (
              <FleetTurnControls fleet={fleet} undoLocked={undoLocked} onPass={onPass} onUndo={onUndo} />
            ) : undefined
          }
        />
      </div>
      {fleetOpen && active && overlayHost
        ? createPortal(<FleetPanelOverlay tab={active} panelRef={panelRef} />, overlayHost)
        : null}
    </section>
  );
}

function FleetPanelOverlay({
  tab,
  panelRef,
}: {
  readonly tab: ZoneTabDockTab;
  readonly panelRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className={styles.overlayRoot} aria-hidden={false}>
      <div
        ref={panelRef}
        className={styles.floatingPanel}
        data-block-board-wheel="true"
        role="tabpanel"
        aria-label={tab.ariaLabel}
      >
        {tab.panel}
      </div>
    </div>
  );
}