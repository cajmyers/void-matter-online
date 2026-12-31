import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { HexDefs } from "../../components/hex/HexTile";
import { BotTurnBanner } from "../../components/game/BotTurnBanner";
import { GameOverBanner } from "../../components/game/GameOverBanner";
import { MaintenanceStepList } from "../../components/game/MaintenanceStepList";
import { PhaseBanner } from "../../components/game/PhaseBanner";
import { StrandedBanner } from "../../components/game/StrandedBanner";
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
import {
  defaultTableScenario,
  hiddenTileAtForScenarioId,
  loadTableScenario,
} from "../../fixtures/scenarios/scenarioRegistry";
import type { TableScenarioId } from "../../fixtures/scenarios/scenarioIds";
import { ScenarioToolbar } from "../../components/table/ScenarioToolbar";
import {
  cancelTableOrientTile,
  confirmTableMoveDestination,
  confirmTableOrientTile,
  previewOrientRotationOnMap,
} from "../../view/applyTableMove";
import { confirmTableTrade, type TradeConfirmPayload } from "../../view/applyTableTrade";
import { popTableUndoSnapshot, pushTableUndoSnapshot } from "../../view/tableTurnUndo";
import type { GameView } from "../../view/gameView";
import type { ActionTokenKind, ResourceId } from "../../components/game/resources";
import type { SeatPublicView } from "../../view/gameView";
import { buildMoveDestinationPrompt } from "../../view/buildMoveDestinationPrompt";
import { buildChooseGeneralActionShipPrompt } from "../../view/buildChooseGeneralActionShipPrompt";
import { confirmTableCommission } from "../../view/applyTableCommission";
import { confirmTableInteractPayCost } from "../../view/applyTableInteractPay";
import {
  buildRecruitPayPromptAfterReplace,
  buildRecruitStepAfterMarketPick,
} from "../../view/applyTableRecruit";
import { buildUpgradePayPrompt } from "../../view/applyTableUpgrade";
import {
  buildNexusHopConfirmPrompt,
  confirmTableNexusHop,
} from "../../view/applyTableNexusHop";
import { buildInteractBranchPrompt } from "../../view/buildInteractBranchPrompt";
import { buildInteractPrompt } from "../../view/buildInteractPrompt";
import type { NexusInteractKind } from "../../view/nexusInteractKind";
import type { SectorArtDeck } from "../../components/game/assetCardArt";
import { buildTradeCargoPrompt } from "../../view/buildTradeCargoPrompt";
import {
  eligibleShipInstanceIdsForGeneralAction,
  isFleetGeneralActionKind,
  isFleetGeneralActionReady,
  type FleetGeneralActionKind,
} from "../../view/fleetGeneralActionEligibility";
import { buildChooseTacticalKindPrompt } from "../../view/fleetShipTactical";
import { writeCombatEntryHandoff } from "../../view/combatEntry";
import {
  buildEvadeDestinationPrompt,
  buildTacticalRepairPrompt,
  confirmTableEvade,
  confirmTableTacticalRepair,
} from "../../view/applyTableTactical";
import { exhaustTokenAfterAction } from "../../view/applyTableActionTokens";
import { fieldsFromActionPrompt, officerCrewFields } from "../../view/promptActionToken";
import {
  buildPassPickResourcePrompt,
  confirmContinueNonViewerTurn,
  confirmTablePassPick,
  confirmTablePassWithoutResource,
} from "../../view/applyTablePass";
import { availablePassPickResources } from "../../view/centralNexusPassSupply";
import { resolveGeneralActionShip } from "../../view/resolveGeneralActionShip";
import { tablePromptForAction } from "../../view/tablePromptFromAction";
import { mapHexTitle } from "../../view/mapHexPresentation";
import { axialKey } from "../../components/hex/hexGeometry";
import type { TablePromptView } from "../../view/tablePromptView";
import styles from "./TablePage.module.css";

/** Picker choice is for this action only; do not pin the fleet tab (`ACT-1` auto-resolve). */
const generalActionShipFromPicker = { syncFleetSelection: false } as const;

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
  const [tableOverlayHost, setTableOverlayHost] = useState<HTMLDivElement | null>(null);
  const onTableRegionRef = useCallback((node: HTMLDivElement | null) => {
    tableRegionRef.current = node;
    setTableOverlayHost(node);
  }, []);
  const hudRef = useRef<HTMLElement>(null);
  const path = useHashRoute();
  const [tableView, setTableView] = useState<GameView>(() => defaultTableScenario());
  const view = tableView;
  const hiddenTileAt = useMemo(
    () => hiddenTileAtForScenarioId(view.scenarioId),
    [view.scenarioId],
  );
  const devLinks = appNavLinks;
  const [inspectorHex, setInspectorHex] = useState<MapHexView | null>(null);
  const [inspectorCard, setInspectorCard] = useState<TableCardInspectTarget | null>(null);
  const [inspectorDiscard, setInspectorDiscard] = useState<MarketDiscardInspectTarget | null>(null);
  const [selectedShipInstanceId, setSelectedShipInstanceId] = useState<string | null>(null);
  const [hoveredShipInstanceId, setHoveredShipInstanceId] = useState<string | null>(null);
  const [closeMarketsSignal, setCloseMarketsSignal] = useState(0);
  const [closeFleetSignal, setCloseFleetSignal] = useState(0);
  const [openFleetPanelSignal, setOpenFleetPanelSignal] = useState(0);
  const [openRivalSeat, setOpenRivalSeat] = useState<SeatNumber | null>(null);
  const [rivalOpenStamp, setRivalOpenStamp] = useState(0);
  const [actionPrompt, setActionPrompt] = useState<TablePromptView | null>(null);
  const [moveDestinationHex, setMoveDestinationHex] = useState<MapHexView | null>(null);
  const [undoStack, setUndoStack] = useState<readonly GameView[]>([]);
  const promptSeq = useRef(0);
  const prevShowTurnControlsRef = useRef(false);

  const onRivalSeatPress = useCallback(
    (seat: SeatNumber) => {
      if (openRivalSeat === seat) {
        setOpenRivalSeat(null);
        return;
      }
      const rival = view.rivals.find((row) => row.seat === seat);
      setCloseFleetSignal((signal) => signal + 1);
      setCloseMarketsSignal((signal) => signal + 1);
      setRivalOpenStamp((stamp) => stamp + 1);
      setOpenRivalSeat(seat);
      const firstRivalShip = rival?.ships[0];
      if (rival && firstRivalShip) {
        const rivalShipIds = new Set(rival.ships.map((ship) => ship.instanceId));
        const defaultShipId = firstRivalShip.instanceId;
        setSelectedShipInstanceId((current) =>
          current !== null && rivalShipIds.has(current) ? current : defaultShipId,
        );
      }
    },
    [openRivalSeat, view.rivals],
  );

  const openRival = openRivalSeat !== null ? view.rivals.find((rival) => rival.seat === openRivalSeat) : undefined;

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

  const viewerActionsInactive = !showTurnControls;

  const showBotTurnContinue =
    view.phase === "Action" && view.activeSeat !== view.viewerSeat;

  const activeSeatLabel =
    view.seats.find((row) => row.seat === view.activeSeat)?.label ?? `Seat ${view.activeSeat}`;

  const passPickResources = useMemo(
    () => availablePassPickResources(view.centralNexusPassSupply),
    [view.centralNexusPassSupply],
  );

  useEffect(() => {
    if (prevShowTurnControlsRef.current !== showTurnControls) {
      setUndoStack([]);
    }
    prevShowTurnControlsRef.current = showTurnControls;
  }, [showTurnControls]);

  const pendingPrompt = actionPrompt ?? view.pending;

  const dismissPrompt = useCallback(() => {
    setActionPrompt(null);
    setMoveDestinationHex(null);
    setHoveredShipInstanceId(null);
  }, []);

  const onScenarioSelect = useCallback(
    (id: TableScenarioId) => {
      let next;
      try {
        next = loadTableScenario(id);
      } catch {
        return;
      }
      setTableView(next);
      setUndoStack([]);
      dismissPrompt();
      setInspectorHex(null);
      setInspectorCard(null);
      setInspectorDiscard(null);
      setSelectedShipInstanceId(null);
      setOpenRivalSeat(null);
      setCloseMarketsSignal((signal) => signal + 1);
      setCloseFleetSignal((signal) => signal + 1);
    },
    [dismissPrompt],
  );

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
    (kind: ActionTokenKind, shipInstanceId: string, officerCrewCatalogueId?: string) => {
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
          setActionPrompt({ ...movePrompt, ...officerCrewFields(officerCrewCatalogueId) });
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
          setActionPrompt({ ...tradePrompt, ...officerCrewFields(officerCrewCatalogueId) });
        }
        return;
      }
      if (kind === "interact") {
        setMoveDestinationHex(null);
        setActionPrompt({
          ...buildInteractPrompt(view.map, view.ships, view.viewerSeat, ship, promptId),
          ...officerCrewFields(officerCrewCatalogueId),
        });
        return;
      }
      if (kind === "tactical") {
        setMoveDestinationHex(null);
        setActionPrompt({
          ...buildChooseTacticalKindPrompt(view.map, view.ships, view.viewerSeat, ship, promptId),
          ...officerCrewFields(officerCrewCatalogueId),
        });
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
    (
      kind: FleetGeneralActionKind,
      shipInstanceId: string,
      options?: { readonly syncFleetSelection?: boolean },
    ) => {
      if (options?.syncFleetSelection !== false) {
        setSelectedShipInstanceId(shipInstanceId);
      }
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
      const shipId = resolveGeneralActionShip(eligible, selectedShipInstanceId);
      if (shipId) {
        runGeneralActionForShip(kind, shipId);
        return;
      }
      if (eligible.size > 0) {
        openGeneralActionShipPicker(kind, eligible);
      }
    },
    [eligibleIdsForKind, openGeneralActionShipPicker, runGeneralActionForShip, selectedShipInstanceId, showTurnControls],
  );

  const completeGeneralActionShipPick = useCallback(
    (instanceId: string) => {
      if (shipPickPrompt && shipPickPrompt.ships.some((row) => row.instanceId === instanceId)) {
        runGeneralActionForShip(
          shipPickPrompt.actionKind,
          instanceId,
          generalActionShipFromPicker,
        );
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
      runGeneralActionForShip(
        shipPickPrompt.actionKind,
        instanceId,
        generalActionShipFromPicker,
      );
    },
    [runGeneralActionForShip, shipPickPrompt],
  );

  const onMapShipPress = useCallback(
    (instanceId: string, seat: SeatNumber) => {
      if (
        shipPickPrompt &&
        shipPickPrompt.ships.some((row) => row.instanceId === instanceId)
      ) {
        runGeneralActionForShip(
          shipPickPrompt.actionKind,
          instanceId,
          generalActionShipFromPicker,
        );
        return;
      }
      setSelectedShipInstanceId(instanceId);
      if (seat === view.viewerSeat) {
        setOpenRivalSeat(null);
        setCloseMarketsSignal((signal) => signal + 1);
        setOpenFleetPanelSignal((signal) => signal + 1);
        return;
      }
      if (view.rivals.some((rival) => rival.seat === seat)) {
        setCloseFleetSignal((signal) => signal + 1);
        setCloseMarketsSignal((signal) => signal + 1);
        setRivalOpenStamp((stamp) => stamp + 1);
        setOpenRivalSeat(seat);
      }
    },
    [runGeneralActionForShip, shipPickPrompt, view.rivals, view.viewerSeat],
  );

  const onSelectShip = useCallback((instanceId: string) => {
    setSelectedShipInstanceId(instanceId);
  }, []);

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
  const nexusHopDestinationPrompt =
    actionPrompt?.kind === "nexusHopDestination" ? actionPrompt : undefined;
  const evadeDestinationPrompt =
    actionPrompt?.kind === "evadeDestination" ? actionPrompt : undefined;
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
  const nexusHopDestinationKeys = useMemo(
    () =>
      nexusHopDestinationPrompt
        ? new Set(nexusHopDestinationPrompt.destinationHexKeys)
        : undefined,
    [nexusHopDestinationPrompt],
  );
  const evadeDestinationKeys = useMemo(
    () =>
      evadeDestinationPrompt
        ? new Set(evadeDestinationPrompt.destinationHexKeys)
        : undefined,
    [evadeDestinationPrompt],
  );
  const boardPickDestinationKeys = movePrompt
    ? moveDestinationKeys
    : nexusHopDestinationPrompt
      ? nexusHopDestinationKeys
      : evadeDestinationPrompt
        ? evadeDestinationKeys
        : undefined;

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

  const onPickNexusHopDestination = useCallback(
    (hex: MapHexView) => {
      if (!nexusHopDestinationPrompt) {
        return;
      }
      const key = axialKey(hex.q, hex.r);
      if (!nexusHopDestinationPrompt.destinationHexKeys.includes(key)) {
        return;
      }
      setMoveDestinationHex(hex);
    },
    [nexusHopDestinationPrompt],
  );

  const onPickEvadeDestination = useCallback(
    (hex: MapHexView) => {
      if (!evadeDestinationPrompt) {
        return;
      }
      const key = axialKey(hex.q, hex.r);
      if (!evadeDestinationPrompt.destinationHexKeys.includes(key)) {
        return;
      }
      setMoveDestinationHex(hex);
    },
    [evadeDestinationPrompt],
  );

  const onPickBoardDestination = useCallback(
    (hex: MapHexView) => {
      if (movePrompt) {
        onPickMoveDestination(hex);
      } else if (nexusHopDestinationPrompt) {
        onPickNexusHopDestination(hex);
      } else if (evadeDestinationPrompt) {
        onPickEvadeDestination(hex);
      }
    },
    [
      evadeDestinationPrompt,
      movePrompt,
      nexusHopDestinationPrompt,
      onPickEvadeDestination,
      onPickMoveDestination,
      onPickNexusHopDestination,
    ],
  );

  const moveDestinationLabel = moveDestinationHex ? mapHexTitle(moveDestinationHex) : undefined;
  const evadeDestinationLabel = evadeDestinationPrompt ? moveDestinationLabel : undefined;
  const nexusHopDestinationLabel = useMemo(() => {
    if (moveDestinationHex) {
      return mapHexTitle(moveDestinationHex);
    }
    if (actionPrompt?.kind === "nexusHopConfirm") {
      const hex = tableView.map.find(
        (row) => row.q === actionPrompt.destQ && row.r === actionPrompt.destR,
      );
      return hex ? mapHexTitle(hex) : "Outer Rim Nexus";
    }
    return undefined;
  }, [actionPrompt, moveDestinationHex, tableView.map]);

  const orientPrompt =
    pendingPrompt?.kind === "orientTile" ? pendingPrompt : undefined;

  const onMoveConfirm = useCallback(() => {
    if (!movePrompt || !moveDestinationHex || movePrompt.moveBlocked) {
      return;
    }
    const snapshot = tableView;
    const result = confirmTableMoveDestination(
      snapshot,
      movePrompt,
      { q: moveDestinationHex.q, r: moveDestinationHex.r },
      hiddenTileAt,
    );
    if (result.breaksUndoChain) {
      setUndoStack([]);
    } else {
      setUndoStack((stack) => pushTableUndoSnapshot(stack, snapshot));
    }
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
  }, [hiddenTileAt, moveDestinationHex, movePrompt, tableView]);

  const onEvadeConfirm = useCallback(() => {
    if (!evadeDestinationPrompt || !moveDestinationHex) {
      return;
    }
    const snapshot = tableView;
    const result = confirmTableEvade(
      snapshot,
      evadeDestinationPrompt,
      { q: moveDestinationHex.q, r: moveDestinationHex.r },
      hiddenTileAt,
    );
    if (result.breaksUndoChain) {
      setUndoStack([]);
    } else {
      setUndoStack((stack) => pushTableUndoSnapshot(stack, snapshot));
    }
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
  }, [evadeDestinationPrompt, hiddenTileAt, moveDestinationHex, tableView]);

  const onNexusHopDestinationContinue = useCallback(() => {
    if (!nexusHopDestinationPrompt || !moveDestinationHex) {
      return;
    }
    promptSeq.current += 1;
    const next = buildNexusHopConfirmPrompt(
      tableView,
      nexusHopDestinationPrompt,
      moveDestinationHex.q,
      moveDestinationHex.r,
      `table-nexus-hop-confirm-${promptSeq.current}`,
    );
    if (next) {
      setActionPrompt(next);
    }
  }, [moveDestinationHex, nexusHopDestinationPrompt, tableView]);

  const onNexusHopConfirm = useCallback(
    (payResource: ResourceId) => {
      if (actionPrompt?.kind !== "nexusHopConfirm") {
        return;
      }
      const snapshot = tableView;
      const next = confirmTableNexusHop(snapshot, actionPrompt, payResource);
      if (next) {
        setUndoStack((stack) => pushTableUndoSnapshot(stack, snapshot));
        setTableView(next);
        dismissPrompt();
      }
    },
    [actionPrompt, dismissPrompt, tableView],
  );

  const onOrientSelectRotation = useCallback(
    (steps: number) => {
      setActionPrompt((current) => {
        const base =
          current?.kind === "orientTile"
            ? current
            : tableView.pending?.kind === "orientTile"
              ? tableView.pending
              : null;
        if (!base) {
          return current;
        }
        const nextPrompt = { ...base, selectedRotationSteps: steps };
        setTableView((prior) => previewOrientRotationOnMap(prior, nextPrompt, steps));
        return nextPrompt;
      });
    },
    [tableView.pending],
  );

  const onOrientConfirm = useCallback(() => {
    if (!orientPrompt) {
      return;
    }
    setTableView((current) => ({
      ...confirmTableOrientTile(current, orientPrompt, orientPrompt.selectedRotationSteps),
      pending: undefined,
    }));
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

  const onTradeConfirm = useCallback(
    (payload: TradeConfirmPayload) => {
      if (!tradePrompt || tradePrompt.tradeBlocked) {
        return;
      }
      setTableView((current) => {
        const next = confirmTableTrade(current, tradePrompt, payload);
        if (!next) {
          return current;
        }
        setUndoStack((stack) => pushTableUndoSnapshot(stack, current));
        return next;
      });
      dismissPrompt();
    },
    [dismissPrompt, tradePrompt],
  );

  const onUndo = useCallback(() => {
    setUndoStack((stack) => {
      const { stack: nextStack, prior } = popTableUndoSnapshot(stack);
      if (prior) {
        setTableView(prior);
        setActionPrompt(null);
        setMoveDestinationHex(null);
      }
      return nextStack;
    });
  }, []);

  const onPass = useCallback(() => {
    if (showBotTurnContinue) {
      const next = confirmContinueNonViewerTurn(tableView);
      setTableView(next);
      dismissPrompt();
      if (next.activeSeat === next.viewerSeat && !next.seats.find((row) => row.seat === next.viewerSeat)?.passed) {
        setUndoStack([]);
      }
      return;
    }
    if (!showTurnControls) {
      return;
    }
    promptSeq.current += 1;
    const pickPrompt = buildPassPickResourcePrompt(
      tableView,
      `table-pass-pick-${promptSeq.current}`,
    );
    if (pickPrompt) {
      setActionPrompt(pickPrompt);
      return;
    }
    const snapshot = tableView;
    const next = confirmTablePassWithoutResource(snapshot);
    if (next === snapshot) {
      return;
    }
    setUndoStack([]);
    setTableView(next);
    dismissPrompt();
    setSelectedShipInstanceId(null);
  }, [dismissPrompt, showBotTurnContinue, showTurnControls, tableView]);

  const onPassPickResource = useCallback(
    (resource: ResourceId) => {
      if (actionPrompt?.kind !== "passPickResource") {
        return;
      }
      const snapshot = tableView;
      const next = confirmTablePassPick(snapshot, resource);
      if (next === snapshot) {
        return;
      }
      setUndoStack([]);
      setTableView(next);
      dismissPrompt();
      setSelectedShipInstanceId(null);
    },
    [actionPrompt, dismissPrompt, tableView],
  );

  const onTacticalPickKind = useCallback(
    (kind: string) => {
      if (actionPrompt?.kind !== "chooseTacticalKind") {
        return;
      }
      const ship = view.viewerFleet.ships.find(
        (row) => row.instanceId === actionPrompt.shipInstanceId,
      );
      if (!ship) {
        return;
      }
      if (kind === "Attack") {
        const hex = view.map.find(
          (row) => row.q === ship.mapPosition.q && row.r === ship.mapPosition.r,
        );
        const sectorLabel = hex ? mapHexTitle(hex) : "Sector";
        writeCombatEntryHandoff({
          scenarioId: view.scenarioId,
          hexQ: ship.mapPosition.q,
          hexR: ship.mapPosition.r,
          sectorLabel,
          shipInstanceId: ship.instanceId,
          shipName: ship.displayName,
          viewerSeat: view.viewerSeat,
        });
        const snapshot = tableView;
        setUndoStack((stack) => pushTableUndoSnapshot(stack, snapshot));
        setTableView(
          exhaustTokenAfterAction(
            tableView,
            ship.instanceId,
            "tactical",
            actionPrompt.officerCrewCatalogueId,
          ),
        );
        setActionPrompt(null);
        setMoveDestinationHex(null);
        window.location.hash = "#/combat";
        return;
      }
      if (kind === "Evade") {
        promptSeq.current += 1;
        setMoveDestinationHex(null);
        setActionPrompt({
          ...buildEvadeDestinationPrompt(view, ship, `table-evade-${promptSeq.current}`),
          ...fieldsFromActionPrompt(actionPrompt),
        });
        return;
      }
      if (kind === "Repair") {
        promptSeq.current += 1;
        const next = buildTacticalRepairPrompt(ship, `table-repair-${promptSeq.current}`);
        if (next) {
          setActionPrompt({ ...next, ...fieldsFromActionPrompt(actionPrompt) });
        }
        return;
      }
      if (kind === "Beam Projector") {
        promptSeq.current += 1;
        setActionPrompt({
          kind: "interactStub",
          promptId: `table-beam-${promptSeq.current}`,
          shipInstanceId: ship.instanceId,
          shipName: ship.displayName,
          headline: "Beam Projector",
          lead: "One-sided beam attacks will wire after the combat engine lands.",
        });
      }
    },
    [actionPrompt, tableView, view],
  );

  const onTacticalRepairConfirm = useCallback(() => {
    if (actionPrompt?.kind !== "tacticalRepairConfirm") {
      return;
    }
    const snapshot = tableView;
    const next = confirmTableTacticalRepair(snapshot, actionPrompt);
    if (next) {
      setUndoStack((stack) => pushTableUndoSnapshot(stack, snapshot));
      setTableView(next);
      dismissPrompt();
    }
  }, [actionPrompt, dismissPrompt, tableView]);

  const onInteractPickKind = useCallback(
    (kind: NexusInteractKind) => {
      if (actionPrompt?.kind !== "chooseInteractKind") {
        return;
      }
      const ship = view.viewerFleet.ships.find((row) => row.instanceId === actionPrompt.shipInstanceId);
      if (!ship) {
        return;
      }
      promptSeq.current += 1;
      setActionPrompt({
        ...buildInteractBranchPrompt(view, ship, kind, `table-interact-${kind}-${promptSeq.current}`),
        ...fieldsFromActionPrompt(actionPrompt),
      });
    },
    [actionPrompt, view],
  );

  const onInteractPickAnomaly = useCallback(() => {
    if (actionPrompt?.kind !== "chooseInteractKind" || !actionPrompt.anomalyInteractLabel) {
      return;
    }
    promptSeq.current += 1;
    setActionPrompt({
      kind: "interactStub",
      promptId: `table-interact-anomaly-${promptSeq.current}`,
      shipInstanceId: actionPrompt.shipInstanceId,
      shipName: actionPrompt.shipName,
      headline: actionPrompt.anomalyInteractLabel,
      lead: "Anomaly Interact effects will wire on the play table after Nexus branches.",
    });
  }, [actionPrompt]);

  const onInteractPickUpgrade = useCallback(
    (pick: { readonly sectorDeck: SectorArtDeck; readonly cardId: string }) => {
      if (actionPrompt?.kind !== "interactPickUpgrade") {
        return;
      }
      promptSeq.current += 1;
      const next = buildUpgradePayPrompt(
        tableView,
        actionPrompt.shipInstanceId,
        actionPrompt.shipName,
        pick.sectorDeck,
        pick.cardId,
        `table-upgrade-pay-${promptSeq.current}`,
      );
      if (next) {
        setActionPrompt({ ...next, ...fieldsFromActionPrompt(actionPrompt) });
      }
    },
    [actionPrompt, tableView],
  );

  const onInteractPickMission = useCallback(
    (missionId: string) => {
      if (actionPrompt?.kind !== "interactPickMission") {
        return;
      }
      const snapshot = tableView;
      const next = confirmTableCommission(
        snapshot,
        actionPrompt.promptId,
        actionPrompt.shipInstanceId,
        missionId,
        actionPrompt.officerCrewCatalogueId,
      );
      if (next) {
        setUndoStack((stack) => pushTableUndoSnapshot(stack, snapshot));
        setTableView(next);
        dismissPrompt();
      }
    },
    [actionPrompt, dismissPrompt, tableView],
  );

  const onInteractPickCrew = useCallback(
    (crewId: string) => {
      if (actionPrompt?.kind !== "interactPickCrew") {
        return;
      }
      promptSeq.current += 1;
      const next = buildRecruitStepAfterMarketPick(
        tableView,
        actionPrompt.shipInstanceId,
        actionPrompt.shipName,
        crewId,
        `table-recruit-${promptSeq.current}`,
      );
      if (next) {
        setActionPrompt({ ...next, ...fieldsFromActionPrompt(actionPrompt) });
      }
    },
    [actionPrompt, tableView],
  );

  const onInteractRecruitReplaceCrew = useCallback(
    (replaceCrewCatalogueId: string) => {
      if (actionPrompt?.kind !== "interactRecruitReplaceCrew") {
        return;
      }
      promptSeq.current += 1;
      const next = buildRecruitPayPromptAfterReplace(
        tableView,
        actionPrompt.shipInstanceId,
        actionPrompt.shipName,
        actionPrompt.incomingCrewId,
        replaceCrewCatalogueId,
        `table-recruit-pay-${promptSeq.current}`,
      );
      if (next) {
        setActionPrompt({ ...next, ...fieldsFromActionPrompt(actionPrompt) });
      }
    },
    [actionPrompt, tableView],
  );

  const onInteractPayCost = useCallback(() => {
    if (actionPrompt?.kind !== "payCost" || !actionPrompt.interactPurchase) {
      return;
    }
    const snapshot = tableView;
    const next = confirmTableInteractPayCost(snapshot, actionPrompt);
    if (next) {
      setUndoStack((stack) => pushTableUndoSnapshot(stack, snapshot));
      setTableView(next);
      dismissPrompt();
    }
  }, [actionPrompt, dismissPrompt, tableView]);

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
          <ScenarioToolbar activeScenarioId={view.scenarioId} onSelect={onScenarioSelect} />
          {devPagesEnabled ? <DevPagesMenu path={path} links={devLinks} embedded /> : null}
        </div>
      </header>

      <TableMarketsDock
        view={view}
        overlayHost={tableOverlayHost}
        onInspectCard={onInspectTableCard}
        onInspectDiscard={onInspectMarketDiscard}
        externalCloseSignal={closeMarketsSignal}
        onRequestClosePeer={() => {
          setCloseFleetSignal((signal) => signal + 1);
          setOpenRivalSeat(null);
        }}
      />

      <div className={styles.playfield}>
        <div className={styles.playfieldRow}>
          <div ref={onTableRegionRef} className={styles.table}>
          {view.gameOver ? (
            <div className={styles.gameOverOverlay}>
              <GameOverBanner winnerLabel={view.gameOver.winnerLabel} />
            </div>
          ) : null}
          {view.stranded ||
          (view.botTurnAction && showBotTurnContinue) ||
          (view.phase === "Maintenance" && view.maintenanceStep) ? (
            <div className={styles.tableChrome}>
              {view.stranded ? <StrandedBanner seatLabel={view.stranded.seatLabel} /> : null}
              {view.botTurnAction && showBotTurnContinue ? (
                <BotTurnBanner seatLabel={activeSeatLabel} actionSummary={view.botTurnAction} />
              ) : null}
              {view.phase === "Maintenance" && view.maintenanceStep ? (
                <MaintenanceStepList currentStep={view.maintenanceStep} />
              ) : null}
            </div>
          ) : null}
          <SpaceBackdrop />
          <BoardViewport wheelRegionRef={tableRegionRef}>
            <GameBoard
              view={view}
              inspectedHex={inspectorHex ? { q: inspectorHex.q, r: inspectorHex.r } : undefined}
              hoveredShipInstanceId={hoveredShipInstanceId}
              selectedShipInstanceId={selectedShipInstanceId}
              onShipHover={onHoverShip}
              onShipPress={onMapShipPress}
              selectableShipInstanceIds={selectableShipInstanceIds}
              viewerSeat={view.viewerSeat}
              onInspectHex={onInspectHex}
              moveDestinationKeys={boardPickDestinationKeys}
              moveDestinationHex={boardMoveDestinationHex}
              onPickMoveDestination={boardPickDestinationKeys ? onPickBoardDestination : undefined}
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
            overlayHost={tableOverlayHost}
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
            nexusHopDestinationLabel={nexusHopDestinationLabel}
            nexusHopCanContinue={moveDestinationHex !== null}
            onNexusHopDestinationContinue={onNexusHopDestinationContinue}
            onNexusHopConfirm={onNexusHopConfirm}
            orientSelectedRotationSteps={orientPrompt?.selectedRotationSteps}
            onOrientSelectRotation={orientPrompt ? onOrientSelectRotation : undefined}
            onOrientConfirm={orientPrompt ? onOrientConfirm : undefined}
            onOrientCancel={orientPrompt ? onOrientCancel : undefined}
            onTradeConfirm={onTradeConfirm}
            onTradeCancel={dismissPrompt}
            onInteractCancel={dismissPrompt}
            onInteractPickKind={onInteractPickKind}
            onInteractPickAnomaly={onInteractPickAnomaly}
            onInteractPickUpgrade={onInteractPickUpgrade}
            onInteractPickMission={onInteractPickMission}
            onInteractPickCrew={onInteractPickCrew}
            onInteractRecruitReplaceCrew={onInteractRecruitReplaceCrew}
            onInteractPayCost={onInteractPayCost}
            onInteractStubClose={dismissPrompt}
            interactHeldMissionCount={view.viewerMat.heldMissionIds.length}
            onChooseGeneralActionShip={onChooseGeneralActionShip}
            onChooseGeneralActionShipHover={onHoverShip}
            onChooseGeneralActionShipCancel={dismissPrompt}
            onTacticalPickKind={onTacticalPickKind}
            onTacticalCancel={dismissPrompt}
            evadeDestinationLabel={evadeDestinationLabel}
            evadeCanConfirm={evadeDestinationPrompt ? moveDestinationHex !== null : false}
            onEvadeConfirm={evadeDestinationPrompt ? onEvadeConfirm : undefined}
            onEvadeCancel={dismissPrompt}
            onTacticalRepairConfirm={onTacticalRepairConfirm}
            onTacticalRepairCancel={dismissPrompt}
            onPassPickResource={onPassPickResource}
            onPassPickCancel={dismissPrompt}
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
          overlayHost={tableOverlayHost}
          onActiveShip={onActiveShip}
          onInspectCard={onInspectTableCard}
          externalCloseSignal={closeFleetSignal}
          openPanelSignal={openFleetPanelSignal}
          onRequestClosePeer={() => {
            setCloseMarketsSignal((signal) => signal + 1);
            setOpenRivalSeat(null);
          }}
          showTurnControls={showTurnControls}
          showBotTurnContinue={showBotTurnContinue}
          passControlsFixtureBot={showBotTurnContinue}
          botTurnContinueLabel={activeSeatLabel}
          viewerActionsInactive={viewerActionsInactive}
          undoDisabled={!showTurnControls}
          tradeDisabled={tradeTokenDisabled}
          interactDisabled={interactTokenDisabled}
          tacticalDisabled={tacticalTokenDisabled}
          selectableShipInstanceIds={selectableShipInstanceIds}
          onHoverShip={onHoverShip}
          onActionTokenPress={onActionTokenPress}
          onGeneralActionPress={onGeneralActionPress}
          hasUndo={undoStack.length > 0}
          onPass={onPass}
          passPickResources={passPickResources}
          onUndo={onUndo}
        />
      </footer>
    </div>
  );
}