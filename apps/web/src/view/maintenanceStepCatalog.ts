/** V5 Maintenance order (`design-decisions.md` Maintenance phase). */
export const maintenanceStepCatalog = [
  "Enemy Combat",
  "Enemy Ship Repair",
  "Enemy Escalation",
  "Market Shift",
  "Nexus Replenishment",
  "Recruitment",
  "New Objectives",
  "Reset Counters",
  "New Ship",
  "Pass first player",
] as const;

export type MaintenanceStepLabel = (typeof maintenanceStepCatalog)[number];