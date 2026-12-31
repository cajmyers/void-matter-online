import { Fragment, type ReactNode } from "react";
import type { ZoneTabDockTab } from "../game/ZoneTabDock";
import { DockVerticalSeparator } from "../game/DockVerticalSeparator";
import tabRailStyles from "../game/ZoneTabRail.module.css";
import { FleetDockShipCluster } from "./FleetDockShipCluster";
import styles from "./FleetDockShipRail.module.css";

export function FleetDockShipRail({
  tabs,
  activeTabId: _activeTabId,
  fleetOpen: _fleetOpen,
  selectedShipInstanceId,
  selectableShipInstanceIds,
  onTabSelect,
  onTabHover,
  onTabHoverEnd,
  generalActions,
  turnControls,
}: {
  readonly tabs: readonly ZoneTabDockTab[];
  readonly activeTabId: string;
  readonly fleetOpen: boolean;
  readonly selectedShipInstanceId?: string | null;
  readonly selectableShipInstanceIds?: ReadonlySet<string> | null;
  readonly onTabSelect: (tabId: string) => void;
  readonly onTabHover?: (tabId: string) => void;
  readonly onTabHoverEnd?: () => void;
  readonly generalActions?: ReactNode;
  readonly turnControls?: ReactNode;
}) {
  const showTrail = turnControls !== undefined;

  return (
    <div className={styles.rail} data-fleet-dock-rail role="group" aria-label="Fleet ships and actions">
      <div className={styles.ships}>
        {tabs.map((tab, index) => (
          <Fragment key={tab.id}>
            <FleetDockShipCluster
              tab={tab}
              selected={tab.id === selectedShipInstanceId}
              selectable={
                selectableShipInstanceIds === undefined ||
                selectableShipInstanceIds === null ||
                selectableShipInstanceIds.has(tab.id)
              }
              onSelect={() => onTabSelect(tab.id)}
              onHover={onTabHover ? () => onTabHover(tab.id) : undefined}
              onHoverEnd={onTabHoverEnd}
              className={styles.shipGroup}
            />
            {index < tabs.length - 1 ? <DockVerticalSeparator compact /> : null}
          </Fragment>
        ))}
        {generalActions ? (
          <>
            <DockVerticalSeparator compact />
            <div className={tabRailStyles.tabAside}>{generalActions}</div>
          </>
        ) : null}
      </div>
      {showTrail ? (
        <div className={styles.trail}>
          <DockVerticalSeparator compact />
          <div className={tabRailStyles.tabAside}>{turnControls}</div>
        </div>
      ) : null}
    </div>
  );
}