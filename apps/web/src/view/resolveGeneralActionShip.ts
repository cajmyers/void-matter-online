/** Pick the ship for a fleet-wide token without a dialog when the choice is already obvious (`ACT-1`). */
export function resolveGeneralActionShip(
  eligible: ReadonlySet<string>,
  selectedShipInstanceId: string | null,
): string | null {
  if (eligible.size === 0) {
    return null;
  }
  if (selectedShipInstanceId && eligible.has(selectedShipInstanceId)) {
    return selectedShipInstanceId;
  }
  if (eligible.size === 1) {
    return eligible.values().next().value ?? null;
  }
  return null;
}