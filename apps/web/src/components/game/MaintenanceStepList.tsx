import { Typography } from "../Typography/Typography";
import { maintenanceStepCatalog } from "../../view/maintenanceStepCatalog";
import styles from "./MaintenanceStepList.module.css";

export interface MaintenanceStepListProps {
  readonly currentStep: string;
}

/** Ten-step Maintenance checklist with the active step lit (Stage 1d / deferred 4e chrome). */
export function MaintenanceStepList({ currentStep }: MaintenanceStepListProps) {
  return (
    <ol className={styles.list} aria-label="Maintenance steps">
      {maintenanceStepCatalog.map((step) => {
        const active = step === currentStep;
        return (
          <li key={step} className={styles.item} data-active={active ? "true" : "false"}>
            <Typography variant="body2" className={styles.label}>
              {step}
            </Typography>
          </li>
        );
      })}
    </ol>
  );
}