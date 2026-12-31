import type { CSSProperties } from "react";
import type { ZoneTabDockTab } from "../game/ZoneTabDock";
import tabRailStyles from "../game/ZoneTabRail.module.css";
import shipRailStyles from "./FleetDockShipRail.module.css";

export function FleetDockShipCluster({
  tab,
  selected,
  selectable = true,
  onSelect,
  onHover,
  onHoverEnd,
  className: groupClassName,
}: {
  readonly tab: ZoneTabDockTab;
  readonly selected: boolean;
  readonly selectable?: boolean;
  readonly onSelect: () => void;
  readonly onHover?: () => void;
  readonly onHoverEnd?: () => void;
  readonly className?: string;
}) {
  const tabStyle = { "--tab-rim": tab.rim } as CSSProperties;
  const hasDetail = tab.tabDetail !== undefined;
  const className = [
    tabRailStyles.tab,
    tabRailStyles.tabToolbar,
    hasDetail ? tabRailStyles.tabToolbarTall : "",
    selected ? tabRailStyles.tabActive : "",
    selected ? tabRailStyles.tabToolbarActive : "",
    !selectable ? tabRailStyles.tabDisabled : "",
  ]
    .filter(Boolean)
    .join(" ");

  const groupClass = [tabRailStyles.tabGroup, groupClassName].filter(Boolean).join(" ");

  return (
    <div
      className={groupClass}
      onPointerEnter={onHover}
      onPointerLeave={onHoverEnd}
    >
      <button
        type="button"
        role="tab"
        aria-selected={selected}
        aria-disabled={!selectable}
        aria-label={tab.ariaLabel}
        className={className}
        style={tabStyle}
        disabled={!selectable}
        onClick={selectable ? onSelect : undefined}
      >
        <span className={tabRailStyles.tabStack}>
          <span className={`${tabRailStyles.tabTitle} ${shipRailStyles.shipTabTitle}`}>{tab.shortLabel}</span>
          {tab.tabDetail ? <span className={tabRailStyles.tabDetail}>{tab.tabDetail}</span> : null}
        </span>
      </button>
      {tab.tabAside ? <div className={tabRailStyles.tabAside}>{tab.tabAside}</div> : null}
    </div>
  );
}