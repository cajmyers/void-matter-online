import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { HexDefs } from "../../components/hex/HexTile";
import { PhaseBanner } from "../../components/game/PhaseBanner";
import { VoidMatterLogo } from "../../components/game/VoidMatterLogo";
import { VmTrackerRow } from "../../components/game/VmTrackerRow";
import { SpaceBackdrop } from "../../components/game/SpaceBackdrop";
import { BoardViewport } from "../../components/table/BoardViewport";
import { GameBoard } from "../../components/table/GameBoard";
import { MapHexInspector } from "../../components/table/MapHexInspector";
import { MarketCardInspector } from "../../components/table/MarketCardInspector";
import { MarketDiscardInspector } from "../../components/table/MarketDiscardInspector";
import { PlayerMat } from "../../components/table/PlayerMat";
import { TableFleetDock } from "../../components/table/TableFleetDock";
import { TableMarketsDock } from "../../components/table/TableMarketsDock";
import { BotFleetOverlayLayer } from "../../components/table/BotFleetOverlayLayer";
import { TablePromptDock } from "../../components/table/TablePromptDock";
import type { SeatNumber } from "../../components/game/resources";
import type { MapHexView } from "../../view/mapView";
import type { MarketDiscardInspectTarget, TableCardInspectTarget } from "../../view/marketCardInspect";
import { devPagesEnabled } from "../../app/devPages";
import { DevPagesMenu } from "../../app/DevPagesMenu";
import { appNavLinks } from "../../app/navLinks";
import { useHashRoute } from "../../app/useHashRoute";
import { midGame4SeatHiddenTileAt, midGame4SeatView } from "../../fixtures/scenarios/midGame4Seat";
import {
  cancelTableOrientTile,
  confirmTableMoveDestination,
  confirmTableOrientTile,
  previewOrientRotationOnMap,
} from "../../view/applyTableMove";
import type { GameView } from "../../view/gameView";
import type { ActionTokenKind } from "../../components/game/resources";
import type { SeatPublicView } from "../../view/gameView";
import { buildMoveDestinationPrompt } from "../../view/buildMoveDestinationPrompt";
import { buildChooseGeneralActionShipPrompt } from "../../view/buildChooseGeneralActionShipPrompt";
import { buildInteractPrompt } from "../../view/buildInteractPrompt";
import { buildTradeCargoPrompt } from "../../view/buildTradeCargoPrompt";
import {
  eligibleShipInstanceIdsForGeneralAction,
  isFleetGeneralActionKind,
  isFleetGeneralActionReady,
  type FleetGeneralActionKind,
} from "../../view/fleetGeneralActionEligibility";
import { buildChooseTacticalKindPrompt } from "../../view/fleetShipTactical";
import { tablePromptForAction } from "../../view/tablePromptFromAction";
import { mapHexTitle } from "../../view/mapHexPresentation";
import { axialKey } from "../../components/hex/hexGeometry";
import type { TablePromptView } from "../../view/tablePromptView";
import styles from "./TablePage.module.css";

function vmTrackerSeats(
  seats: readonly SeatPublicView[],
  activeSeat: number,
  firstPlayerSeat: number,
) {
  return seats.map((row) => ({
    seat: row.seat,
    label: row.label,
    voidMatterTaken: row.vmTaken,
    pool: row.pool,
    ...(row.seat === activeSeat ? { activeTurn: true as const } : {}),
    ...(row.seat === firstPlayerSeat ? { firstPlayer: true as const } : {}),
  }));
}

/** Stage 1c play table at `#/`. Fixture-driven; no engine. */
export default function TablePage() {
  const tableRegionRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLElement>(null);
  const path = useHashRoute();
  const [tableView, setTableView] = useState<GameView>(() => midGame4SeatView);
  const view = tableView;
  const devLinks = appNavLinks;
  const [inspectorHex, setInspectorHex] = useState<MapHexView | null>(null);
  const [inspectorCard, setInspectorCard] = useState<TableCardInspectTarget | null>(null);
  const [inspectorDiscard, setInspectorDiscard] = useState<MarketDiscardInspectTarget | null>(null);
  const [selectedShipInstanceId, setSelectedShipInstanceId] = useState<string | null>(null);
  const [hoveredShipInstanceId, setHoveredShipInstanceId] = useState<string | null>(null);
  const [closeMarketsSignal, setCloseMarketsSignal] = useState(0);
  const [closeFleetSignal, setCloseFleetSignal] = useState(0);
  const [closeRivalSignal, setCloseRivalSignal] = useState(0);
  const [openRivalSeat, setOpenRivalSeat] = useState<SeatNumber | null>(null);
  const [rivalOpenStamp, setRivalOpenStamp] = useState(0);
  const [actionPrompt, setActionPrompt] = useState<TablePromptView | null>(null);
  const [moveDestinationHex, setMoveDestinationHex] = useState<MapHexView | null>(null);
  const promptSeq = useRef(0);

  useEffect(() => {
    if (closeRivalSignal === 0) return;
    setOpenRivalSeat(null);
  }, [closeRivalSignal]);

  const onRivalSeatPress = useCallback(
    (seat: SeatNumber) => {
      if (openRivalSeat === seat) {
        setOpenRivalSeat(null);
        return;
      }
      setCloseFleetSignal((signal) => signal + 1);
      setCloseMarketsSignal((signal) => signal + 1);
      setRivalOpenStamp((stamp) => stamp + 1);
      setOpenRivalSeat(seat);
    },
    [openRivalSeat],
  );

  const openRival = openRivalSeat !== null ? view.rivals.find((rival) => rival.seat === openRivalSeat) : undefined;

  useEffect(() => {
    if (!openRival) return;
    const rivalIds = new Set(openRival.ships.map((ship) => ship.instanceId));
    if (selectedShipInstanceId === null || !rivalIds.has(selectedShipInstanceId)) {
      const first = openRival.ships[0];
      if (first) setSelectedShipInstanceId(first.instanceId);
    }
  }, [openRival, selectedShipInstanceId]);

  const onInspectHex = useCallback((hex: MapHexView) => {
    setInspectorCard(null);
    setInspectorDiscard(null);
    setInspectorHex(hex);
  }, []);

  const onInspectTableCard = useCallback((target: TableCardInspectTarget) => {
    setInspectorHex(null);
    setInspectorDiscard(null);
    setInspectorCard(target);
  }, []);

  const onInspectMarketDiscard = useCallback((target: MarketDiscardInspectTarget) => {
    setInspectorHex(null);
    setInspectorCard(null);
    setInspectorDiscard(target);
  }, []);

  const viewerSeatRow = view.seats.find((row) => row.seat === view.viewerSeat);
  const showTurnControls =
    view.phase === "Action" &&
    view.activeSeat === view.viewerSeat &&
    viewerSeatRow !== undefined &&
    !viewerSeatRow.passed;

  const pendingPrompt = actionPrompt ?? view.pending;

  const dismissPrompt = useCallback(() => {
    setActionPrompt(null);
    setMoveDestinationHex(null);
    setHoveredShipInstanceId(null);
  }, []);

  const dismissActionPrompt = useCallback(() => {
    setActionPrompt((current) => {
      if (current?.kind === "orientTile") {
        setTableView((prior) => cancelTableOrientTile(prior, current));
      }
      return null;
    });
    setMoveDestinationHex(null);
    setHoveredShipInstanceId(null);
  }, []);

  const shipPickPrompt = actionPrompt?.kind === "chooseGeneralActionShip" ? actionPrompt : undefined;

  const onHoverShip = useCallback((instanceId: string | null) => {
    setHoveredShipInstanceId(instanceId);
  }, []);

  const onActionTokenPress = useCallback(
    (kind: ActionTokenKind, shipInstanceId: string) => {
      if (!showTurnControls) {
        return;
      }
      setCloseMarketsSignal((signal) => signal + 1);
      const ship = view.viewerFleet.ships.find((row) => row.instanceId === shipInstanceId);
      if (!ship) {
        return;
      }
      promptSeq.current += 1;
      const promptId = `table-${kind}-${shipInstanceId}-${promptSeq.current}`;
      if (kind === "move") {
        const movePrompt = buildMoveDestinationPrompt(
          view.map,
          view.ships,
          view.viewerSeat,
          ship,
          promptId,
        );
        if (movePrompt) {
          setMoveDestinationHex(null);
          setActionPrompt(movePrompt);
        }
        return;
      }
      if (kind === "trade") {
        const tradePrompt = buildTradeCargoPrompt(
          view.map,
          view.ships,
          view.viewerSeat,
          ship,
          promptId,
        );
        if (tradePrompt) {
          setMoveDestinationHex(null);
          setActionPrompt(tradePrompt);
        }
        return;
      }
      if (kind === "interact") {
        setMoveDestinationHex(null);
        setActionPrompt(buildInteractPrompt(view.map, view.ships, view.viewerSeat, ship, promptId));
        return;
      }
      if (kind === "tactical") {
        setMoveDestinationHex(null);
        setActionPrompt(buildChooseTacticalKindPrompt(view.ships, view.viewerSeat, ship, promptId));
        return;
      }
      const next = tablePromptForAction(kind, {
        promptId,
        shipName: ship.displayName,
      });
      if (next) {
        setMoveDestinationHex(null);
        setActionPrompt(next);
      }
    },
    [showTurnControls, view.map, view.ships, view.viewerFleet.ships, view.viewerSeat],
  );

  const tradeEligibleShipIds = useMemo(
    () =>
      new Set(
        eligibleShipInstanceIdsForGeneralAction(
          "trade",
          view.map,
          view.ships,
          view.viewerSeat,
          view.viewerFleet,
        ),
      ),
    [view.map, view.ships, view.viewerFleet, view.viewerSeat],
  );

  const interactEligibleShipIds = useMemo(
    () =>
      new Set(
        eligibleShipInstanceIdsForGeneralAction(
          "interact",
          view.map,
          view.ships,
          view.viewerSeat,
          view.viewerFleet,
        ),
      ),
    [view.map, view.ships, view.viewerFleet, view.viewerSeat],
  );

  const tacticalEligibleShipIds = useMemo(
    () =>
      new Set(
        eligibleShipInstanceIdsForGeneralAction(
          "tactical",
          view.map,
          view.ships,
          view.viewerSeat,
          view.viewerFleet,
        ),
      ),
    [view.map, view.ships, view.viewerFleet, view.viewerSeat],
  );

  const eligibleIdsForKind = useCallback(
    (kind: FleetGeneralActionKind) => {
      if (kind === "trade") {
        return tradeEligibleShipIds;
      }
      if (kind === "interact") {
        return interactEligibleShipIds;
      }
      return tacticalEligibleShipIds;
    },
    [interactEligibleShipIds, tacticalEligibleShipIds, tradeEligibleShipIds],
  );

  const runGeneralActionForShip = useCallback(
    (kind: FleetGeneralActionKind, shipInstanceId: string) => {
      setSelectedShipInstanceId(shipInstanceId);
      onActionTokenPress(kind, shipInstanceId);
    },
    [onActionTokenPress],
  );

  const openGeneralActionShipPicker = useCallback(
    (kind: FleetGeneralActionKind, eligible: ReadonlySet<string>) => {
      setCloseMarketsSignal((signal) => signal + 1);
      promptSeq.current += 1;
      const ships = view.viewerFleet.ships
        .filter((row) => eligible.has(row.instanceId))
        .map((row) => ({ instanceId: row.instanceId, shipName: row.displayName }));
      setActionPrompt(
        buildChooseGeneralActionShipPrompt(
          kind,
          `table-pick-ship-${kind}-${promptSeq.current}`,
          ships,
        ),
      );
    },
    [view.viewerFleet.ships],
  );

  const onGeneralActionPress = useCallback(
    (kind: ActionTokenKind) => {
      if (!showTurnControls || !isFleetGeneralActionKind(kind)) {
        return;
      }
      const eligible = eligibleIdsForKind(kind);
      if (eligible.size === 0) {
        return;
      }
      if (eligible.size === 1) {
        const onlyShipId = eligible.values().next().value;
        if (onlyShipId) {
          runGeneralActionForShip(kind, onlyShipId);
        }
        return;
      }
      openGeneralActionShipPicker(kind, eligible);
    },
    [eligibleIdsForKind, openGeneralActionShipPicker, runGeneralActionForShip, selectedShipInstanceId, showTurnControls],
  );

  const completeGeneralActionShipPick = useCallback(
    (instanceId: string) => {
      if (shipPickPrompt && shipPickPrompt.ships.some((row) => row.instanceId === instanceId)) {
        runGeneralActionForShip(shipPickPrompt.actionKind, instanceId);
        return;
      }
      setSelectedShipInstanceId(instanceId);
    },
    [runGeneralActionForShip, shipPickPrompt],
  );

  const onChooseGeneralActionShip = useCallback(
    (instanceId: string) => {
      if (!shipPickPrompt) {
        return;
      }
      runGeneralActionForShip(shipPickPrompt.actionKind, instanceId);
    },
    [runGeneralActionForShip, shipPickPrompt],
  );

  const onSelectShip = useCallback(
    (instanceId: string) => {
      completeGeneralActionShipPick(instanceId);
    },
    [completeGeneralActionShipPick],
  );

  const onActiveShip = useCallback(
    (instanceId: string) => {
      completeGeneralActionShipPick(instanceId);
    },
    [completeGeneralActionShipPick],
  );

  const selectableShipInstanceIds = useMemo(() => {
    if (!shipPickPrompt) {
      return null;
    }
    return new Set(shipPickPrompt.ships.map((row) => row.instanceId));
  }, [shipPickPrompt]);

  const tradeTokenDisabled = useMemo(
    () => !isFleetGeneralActionReady("trade", view.map, view.ships, view.viewerSeat, view.viewerFleet),
    [view.map, view.ships, view.viewerFleet, view.viewerSeat],
  );

  const interactTokenDisabled = useMemo(
    () => !isFleetGeneralActionReady("interact", view.map, view.ships, view.viewerSeat, view.viewerFleet),
    [view.map, view.ships, view.viewerFleet, view.viewerSeat],
  );

  const tacticalTokenDisabled = useMemo(
    () => !isFleetGeneralActionReady("tactical", view.map, view.ships, view.viewerSeat, view.viewerFleet),
    [view.map, view.ships, view.viewerFleet, view.viewerSeat],
  );

  const movePrompt =
    actionPrompt?.kind === "moveDestination" ? actionPrompt : undefined;
  const tradePrompt = actionPrompt?.kind === "tradeCargo" ? actionPrompt : undefined;
  const tradeFocusKeys = useMemo(() => {
    if (!tradePrompt?.context || tradePrompt.tradeBlocked) {
      return undefined;
    }
    return new Set([tradePrompt.context.hexKey]);
  }, [tradePrompt]);
  const moveDestinationKeys = useMemo(
    () => (movePrompt ? new Set(movePrompt.reachableHexKeys) : undefined),
    [movePrompt],
  );

  const onPickMoveDestination = useCallback(
    (hex: MapHexView) => {
      if (!movePrompt) {
        return;
      }
      const key = axialKey(hex.q, hex.r);
      if (!movePrompt.reachableHexKeys.includes(key)) {
        return;
      }
      setMoveDestinationHex(hex);
    },
    [movePrompt],
  );

  const moveDestinationLabel = moveDestinationHex ? mapHexTitle(moveDestinationHex) : undefined;

  const orientPrompt = actionPrompt?.kind === "orientTile" ? actionPrompt : undefined;

  const onMoveConfirm = useCallback(() => {
    if (!movePrompt || !moveDestinationHex || movePrompt.moveBlocked) {
      return;
    }
    const result = confirmTableMoveDestination(
      tableView,
      movePrompt,
      { q: moveDestinationHex.q, r: moveDestinationHex.r },
      midGame4SeatHiddenTileAt,
    );
    setTableView(result.view);
    const nextPrompt = result.nextPrompt;
    if (nextPrompt?.kind === "orientTile") {
      const orientHex = result.view.map.find(
        (hex) => hex.q === nextPrompt.hexQ && hex.r === nextPrompt.hexR,
      );
      setMoveDestinationHex(orientHex ?? null);
    } else {
      setMoveDestinationHex(null);
      setHoveredShipInstanceId(null);
    }
    setActionPrompt(nextPrompt);
  }, [moveDestinationHex, movePrompt, tableView]);

  const onOrientSelectRotation = useCallback((steps: number) => {
    setActionPrompt((current) => {
      if (current?.kind !== "orientTile") {
        return current;
      }
      const nextPrompt = { ...current, selectedRotationSteps: steps };
      setTableView((prior) => previewOrientRotationOnMap(prior, nextPrompt, steps));
      return nextPrompt;
    });
  }, []);

  const onOrientConfirm = useCallback(() => {
    if (!orientPrompt) {
      return;
    }
    setTableView((current) =>
      confirmTableOrientTile(current, orientPrompt, orientPrompt.selectedRotationSteps),
    );
    setActionPrompt(null);
    setMoveDestinationHex(null);
    setHoveredShipInstanceId(null);
  }, [orientPrompt]);

  const onOrientCancel = useCallback(() => {
    if (!orientPrompt) {
      return;
    }
    setTableView((current) => cancelTableOrientTile(current, orientPrompt));
    dismissPrompt();
  }, [dismissPrompt, orientPrompt]);

  const boardMoveDestinationHex = useMemo(() => {
    if (orientPrompt) {
      return { q: orientPrompt.hexQ, r: orientPrompt.hexR };
    }
    if (moveDestinationHex) {
      return { q: moveDestinationHex.q, r: moveDestinationHex.r };
    }
    return undefined;
  }, [moveDestinationHex, orientPrompt]);

  return (
    <div className={styles.page}>
      <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden="true">
        <HexDefs />
      </svg>

      <header ref={hudRef} className={styles.hud}>
        <div className={styles.hudStart}>
          <VoidMatterLogo compact />
          <PhaseBanner
            compact
            showFirstPlayer={false}
            gameRound={view.gameRound}
            phase={view.phase}
            maintenanceStep={view.maintenanceStep}
          />
          <VmTrackerRow
            seats={vmTrackerSeats(view.seats, view.activeSeat, view.firstPlayerSeat)}
            viewerSeat={view.viewerSeat}
            rivals={view.rivals}
            openRivalSeat={openRivalSeat}
            onRivalSeatPress={onRivalSeatPress}
          />
        </div>
        <div className={styles.hudMenu}>
          {devPagesEnabled ? <DevPagesMenu path={path} links={devLinks} embedded /> : null}
        </div>
      </header>

      <TableMarketsDock
        view={view}
        overlayHostRef={tableRegionRef}
        onInspectCard={onInspectTableCard}
        onInspectDiscard={onInspectMarketDiscard}
        externalCloseSignal={closeMarketsSignal}
        onRequestClosePeer={() => {
          setCloseFleetSignal((signal) => signal + 1);
          setCloseRivalSignal((signal) => signal + 1);
        }}
      />

      <div className={styles.playfield}>
        <div className={styles.playfieldRow}>
          <div ref={tableRegionRef} className={styles.table}>
          <SpaceBackdrop />
          <BoardViewport wheelRegionRef={tableRegionRef}>
            <GameBoard
              view={view}
              inspectedHex={inspectorHex ? { q: inspectorHex.q, r: inspectorHex.r } : undefined}
              hoveredShipInstanceId={hoveredShipInstanceId}
              selectedShipInstanceId={selectedShipInstanceId}
              onShipHover={onHoverShip}
              onShipSelect={onSelectShip}
              selectableShipInstanceIds={selectableShipInstanceIds}
              viewerSeat={view.viewerSeat}
              onInspectHex={onInspectHex}
              moveDestinationKeys={movePrompt ? moveDestinationKeys : undefined}
              moveDestinationHex={boardMoveDestinationHex}
              onPickMoveDestination={movePrompt ? onPickMoveDestination : undefined}
              tradeFocusKeys={tradeFocusKeys}
            />
          </BoardViewport>
          {inspectorHex ? (
            <MapHexInspector hex={inspectorHex} view={view} onClose={() => setInspectorHex(null)} />
          ) : null}
          {inspectorCard ? (
            <MarketCardInspector target={inspectorCard} onClose={() => setInspectorCard(null)} />
          ) : null}
          {inspectorDiscard ? (
            <MarketDiscardInspector target={inspectorDiscard} onClose={() => setInspectorDiscard(null)} />
          ) : null}
          <BotFleetOverlayLayer
            rival={openRival}
            overlayHostRef={tableRegionRef}
            hudRef={hudRef}
            onInspectCard={onInspectTableCard}
            onClose={() => setOpenRivalSeat(null)}
            openStamp={rivalOpenStamp}
            selectedShipInstanceId={selectedShipInstanceId ?? undefined}
            onSelectShip={onSelectShip}
            onHoverShip={onHoverShip}
          />
          <TablePromptDock
            prompt={pendingPrompt}
            onDismiss={actionPrompt ? dismissActionPrompt : undefined}
            moveDestinationLabel={moveDestinationLabel}
            moveCanConfirm={moveDestinationHex !== null}
            onMoveConfirm={onMoveConfirm}
            onMoveCancel={dismissPrompt}
            orientSelectedRotationSteps={orientPrompt?.selectedRotationSteps}
            onOrientSelectRotation={orientPrompt ? onOrientSelectRotation : undefined}
            onOrientConfirm={orientPrompt ? onOrientConfirm : undefined}
            onOrientCancel={orientPrompt ? onOrientCancel : undefined}
            onTradeConfirm={dismissPrompt}
            onTradeCancel={dismissPrompt}
            onInteractCancel={dismissPrompt}
            onChooseGeneralActionShip={onChooseGeneralActionShip}
            onChooseGeneralActionShipHover={onHoverShip}
            onChooseGeneralActionShipCancel={dismissPrompt}
          />
          </div>
        </div>
      </div>

      <footer className={styles.playerDock} aria-label="Your fleet">
        <PlayerMat mat={view.viewerMat} onInspectCard={onInspectTableCard} />
        <TableFleetDock
          fleet={view.viewerFleet}
          map={view.map}
          shipsOnMap={view.ships}
          selectedShipInstanceId={selectedShipInstanceId}
          overlayHostRef={tableRegionRef}
          onActiveShip={onActiveShip}
          onInspectCard={onInspectTableCard}
          externalCloseSignal={closeFleetSignal}
          onRequestClosePeer={() => {
            setCloseMarketsSignal((signal) => signal + 1);
            setCloseRivalSignal((signal) => signal + 1);
          }}
          showTurnControls={showTurnControls}
          tradeDisabled={tradeTokenDisabled}
          interactDisabled={interactTokenDisabled}
          tacticalDisabled={tacticalTokenDisabled}
          selectableShipInstanceIds={selectableShipInstanceIds}
          onHoverShip={onHoverShip}
          onActionTokenPress={onActionTokenPress}
          onGeneralActionPress={onGeneralActionPress}
          onPass={dismissPrompt}
        />
      </footer>
    </div>
  );
}