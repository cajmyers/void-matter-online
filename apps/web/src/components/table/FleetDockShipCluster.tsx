import type { CSSProperties } from "react";
import type { ZoneTabDockTab } from "../game/ZoneTabDock";
import tabRailStyles from "../game/ZoneTabRail.module.css";

export function FleetDockShipCluster({
  tab,
  selected,
  onSelect,
  className: groupClassName,
}: {
  readonly tab: ZoneTabDockTab;
  readonly selected: boolean;
  readonly onSelect: () => void;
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
  ]
    .filter(Boolean)
    .join(" ");

  const groupClass = [tabRailStyles.tabGroup, groupClassName].filter(Boolean).join(" ");

  return (
    <div className={groupClass}>
      <button
        type="button"
        role="tab"
        aria-selected={selected}
        aria-label={tab.ariaLabel}
        className={className}
        style={tabStyle}
        onClick={onSelect}
      >
        <span className={tabRailStyles.tabStack}>
          <span className={tabRailStyles.tabTitle}>{tab.shortLabel}</span>
          {tab.tabDetail ? <span className={tabRailStyles.tabDetail}>{tab.tabDetail}</span> : null}
        </span>
      </button>
      {tab.tabAside ? <div className={tabRailStyles.tabAside}>{tab.tabAside}</div> : null}
    </div>
  );
}