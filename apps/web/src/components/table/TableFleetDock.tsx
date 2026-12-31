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
import type { ActionTokenKind, ResourceId } from "../game/resources";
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
  overlayHost,
  onActiveShip,
  onInspectCard,
  onRequestClosePeer,
  externalCloseSignal,
  openPanelSignal,
  showTurnControls = false,
  showBotTurnContinue = false,
  botTurnContinueLabel = "Rival",
  onPass,
  passPickResources = [],
  passControlsFixtureBot = false,
  onUndo,
  undoDisabled = false,
  hasUndo = false,
  viewerActionsInactive = false,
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
  readonly overlayHost: HTMLElement | null;
  readonly onActiveShip: (instanceId: string) => void;
  readonly onInspectCard?: (target: TableCardInspectTarget) => void;
  /** Markets dock bumps this when a market tab opens so the fleet overlay closes. */
  readonly externalCloseSignal?: number;
  /** Map or fleet rail: open the floating ship details panel for `selectedShipInstanceId`. */
  readonly openPanelSignal?: number;
  readonly onRequestClosePeer?: () => void;
  readonly showTurnControls?: boolean;
  readonly showBotTurnContinue?: boolean;
  readonly botTurnContinueLabel?: string;
  readonly onPass?: () => void;
  readonly passPickResources?: readonly ResourceId[];
  readonly passControlsFixtureBot?: boolean;
  readonly onUndo?: () => void;
  readonly undoDisabled?: boolean;
  readonly hasUndo?: boolean;
  readonly viewerActionsInactive?: boolean;
  readonly onActionTokenPress?: (
    kind: ActionTokenKind,
    shipInstanceId: string,
    officerCrewCatalogueId?: string,
  ) => void;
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
  const [pickedTabId, setPickedTabId] = useState<string>(defaultTabId);
  const activeTabId = selectedShipInstanceId ?? pickedTabId;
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
        viewerActionsInactive,
      ),
    [
      activeTabId,
      fleet,
      map,
      onActiveShip,
      onHoverShip,
      onInspectCard,
      selectedShipInstanceId,
      shipsOnMap,
      viewerActionsInactive,
    ],
  );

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
      const officerCrewCatalogueId = button.dataset.fleetActionCrew;
      if (!kind) {
        return;
      }
      if (shipId) {
        onActionTokenPress(kind, shipId, officerCrewCatalogueId);
        return;
      }
      onGeneralActionPress?.(kind);
    },
    [onActionTokenPress, onGeneralActionPress],
  );
  const panelRef = useRef<HTMLDivElement>(null);
  const ignoreCloseUntil = useRef(0);
  const lastOpenPanelSignal = useRef(0);

  const closeFleet = useCallback(() => setFleetOpen(false), []);

  const onTabSelect = useCallback(
    (tabId: string) => {
      if (fleetOpen && tabId === activeTabId) {
        setFleetOpen(false);
        return;
      }
      onRequestClosePeer?.();
      ignoreCloseUntil.current = performance.now() + 250;
      setPickedTabId(tabId);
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
    // Cross-dock close signal from markets / rival overlays.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional one-shot signal, not derivable from props alone
    closeFleet();
  }, [closeFleet, externalCloseSignal]);

  useEffect(() => {
    if (openPanelSignal === undefined || openPanelSignal === 0) {
      return;
    }
    if (openPanelSignal === lastOpenPanelSignal.current) {
      return;
    }
    lastOpenPanelSignal.current = openPanelSignal;
    if (!selectedShipInstanceId) {
      return;
    }
    onRequestClosePeer?.();
    ignoreCloseUntil.current = performance.now() + 250;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- openPanelSignal is an imperative bump from the map rail
    setPickedTabId(selectedShipInstanceId);
    setFleetOpen(true);
  }, [onRequestClosePeer, openPanelSignal, selectedShipInstanceId]);

  const active = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0];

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
      if (target instanceof Element && target.closest(`.${styles.overlayBackdrop}`)) return;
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
              viewerActionsInactive={viewerActionsInactive}
              onGeneralActionPress={onGeneralActionPress}
            />
          }
          turnControls={
            showTurnControls || showBotTurnContinue ? (
              <FleetTurnControls
                fleet={fleet}
                passPickResources={passPickResources}
                fixtureBotPass={passControlsFixtureBot}
                fixtureBotSeatLabel={botTurnContinueLabel}
                undoDisabled={undoDisabled}
                hasUndo={hasUndo}
                onPass={onPass}
                onUndo={onUndo}
              />
            ) : undefined
          }
        />
      </div>
      {fleetOpen && active && overlayHost
        ? createPortal(
            <FleetPanelOverlay tab={active} panelRef={panelRef} onDismiss={closeFleet} />,
            overlayHost,
          )
        : null}
    </section>
  );
}

function FleetPanelOverlay({
  tab,
  panelRef,
  onDismiss,
}: {
  readonly tab: ZoneTabDockTab;
  readonly panelRef: RefObject<HTMLDivElement | null>;
  readonly onDismiss: () => void;
}) {
  return (
    <div className={styles.overlayRoot} aria-hidden={false}>
      <button
        type="button"
        className={styles.overlayBackdrop}
        aria-label="Close ship details"
        onClick={onDismiss}
      />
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