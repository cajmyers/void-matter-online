import { tableScenarioCatalog } from "../../fixtures/scenarios/scenarioRegistry";
import {
  defaultTableScenarioId,
  isTableScenarioId,
  type TableScenarioId,
} from "../../fixtures/scenarios/scenarioIds";
import styles from "./ScenarioToolbar.module.css";

export function ScenarioToolbar({
  activeScenarioId,
  onSelect,
}: {
  readonly activeScenarioId: string;
  readonly onSelect: (id: TableScenarioId) => void;
}) {
  const value = isTableScenarioId(activeScenarioId) ? activeScenarioId : defaultTableScenarioId;

  return (
    <label className={styles.toolbar} data-scenario-toolbar="true">
      <span className={styles.label}>Scenario</span>
      <select
        className={styles.select}
        value={value}
        aria-label="Play table scenario"
        onChange={(event) => {
          const id = event.target.value;
          if (!isTableScenarioId(id)) {
            return;
          }
          const entry = tableScenarioCatalog.find((row) => row.id === id);
          if (!entry?.ready) {
            return;
          }
          onSelect(id);
        }}
      >
        {tableScenarioCatalog.map((row) => (
          <option key={row.id} value={row.id} disabled={!row.ready} title={row.summary}>
            {row.label}
            {row.ready ? "" : " (not built)"}
          </option>
        ))}
      </select>
    </label>
  );
}