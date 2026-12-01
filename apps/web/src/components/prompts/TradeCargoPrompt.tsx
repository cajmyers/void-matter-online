import { useMemo, useState } from "react";
import { Button } from "../Button/Button";
import { ResourceCube } from "../game/ResourceCube";
import type { ResourceId } from "../game/resources";
import { Typography } from "../Typography/Typography";
import type { TradeBlockedReason, TradePlanetContext } from "../../view/fleetShipTrade";
import {
  maxHarvestAmountForSupply,
  tradeCargoSlotsAfterTrade,
} from "../../view/fleetShipTrade";
import { PromptShell } from "./PromptShell";
import shared from "./promptShared.module.css";
import styles from "./TradeCargoPrompt.module.css";

export interface TradeCargoPromptProps {
  readonly shipName: string;
  readonly context?: TradePlanetContext;
  readonly tradeBlocked?: TradeBlockedReason;
  readonly onConfirm?: () => void;
  readonly onCancel?: () => void;
}

function AmountStepper({
  resource,
  value,
  max,
  disabled,
  onChange,
}: {
  readonly resource: ResourceId;
  readonly value: number;
  readonly max: number;
  readonly disabled?: boolean;
  readonly onChange: (next: number) => void;
}) {
  const cappedMax = Math.max(0, max);
  const inactive = disabled || cappedMax === 0;
  return (
    <div className={shared.resourcePickCell}>
      <ResourceCube resource={resource} size={32} />
      <div className={shared.stepper}>
        <Button
          type="button"
          variant="outlined"
          disabled={inactive || value <= 0}
          aria-label={`Less ${resource}`}
          onClick={() => onChange(Math.max(0, value - 1))}
        >
          −
        </Button>
        <Typography variant="numeric">{value}</Typography>
        <Button
          type="button"
          variant="outlined"
          disabled={inactive || value >= cappedMax}
          aria-label={`More ${resource}`}
          onClick={() => onChange(Math.min(cappedMax, value + 1))}
        >
          +
        </Button>
      </div>
    </div>
  );
}

/** Trade sub-prompt — harvest supply and/or deliver cargo (`design-decisions.md` Trade). */
export function TradeCargoPrompt({
  shipName,
  context,
  tradeBlocked,
  onConfirm,
  onCancel,
}: TradeCargoPromptProps) {
  const [harvest, setHarvest] = useState<Partial<Record<ResourceId, number>>>({});
  const [deliver, setDeliver] = useState<Partial<Record<ResourceId, number>>>({});

  const harvestTotal = useMemo(
    () => Object.values(harvest).reduce((sum, count) => sum + (count ?? 0), 0),
    [harvest],
  );

  const deliverTotal = useMemo(
    () => Object.values(deliver).reduce((sum, count) => sum + (count ?? 0), 0),
    [deliver],
  );

  const cargoSlotsAfter = useMemo(() => {
    if (!context) {
      return 0;
    }
    return tradeCargoSlotsAfterTrade(context.cargoFree, deliverTotal, harvestTotal);
  }, [context, deliverTotal, harvestTotal]);

  const canConfirm = useMemo(() => {
    if (!context || tradeBlocked) {
      return false;
    }
    if (harvestTotal === 0 && deliverTotal === 0) {
      return false;
    }
    if (cargoSlotsAfter < 0) {
      return false;
    }
    return true;
  }, [cargoSlotsAfter, context, deliverTotal, harvestTotal, tradeBlocked]);

  if (tradeBlocked || !context) {
    return (
      <PromptShell fitContent title="Trade" headline={`${shipName}: Trade blocked`}>
        <div className={shared.actions}>
          <Button type="button" variant="text" onClick={onCancel}>
            Close
          </Button>
        </div>
      </PromptShell>
    );
  }

  return (
    <PromptShell fitContent title="Trade" headline={`${shipName} @ ${context.planetName}`}>
      {context.supply.length > 0 ? (
        <div className={styles.section}>
          <Typography variant="overline">Harvest supply</Typography>
          <div className={`${shared.resourcePickGrid} ${styles.resourcePickGrid}`}>
            {context.supply.map((row) => {
              const current = harvest[row.resource] ?? 0;
              const max = context.supplyLocked
                ? 0
                : maxHarvestAmountForSupply(
                    row.maxPerAction,
                    context.cargoFree,
                    deliverTotal,
                    harvestTotal,
                    current,
                  );
              return (
                <AmountStepper
                  key={`supply-${row.resource}`}
                  resource={row.resource}
                  value={current}
                  max={max}
                  disabled={context.supplyLocked}
                  onChange={(next) => setHarvest((prev) => ({ ...prev, [row.resource]: next }))}
                />
              );
            })}
          </div>
        </div>
      ) : null}

      {context.demand.length > 0 ? (
        <div className={styles.section}>
          <Typography variant="overline">Deliver demand</Typography>
          <div className={`${shared.resourcePickGrid} ${styles.resourcePickGrid}`}>
            {context.demand.map((row) => {
              const inCargo = context.cargoCounts[row.resource] ?? 0;
              const current = deliver[row.resource] ?? 0;
              const max =
                context.demandLocked || inCargo === 0 ? 0 : Math.min(row.maxPerAction, inCargo);
              return (
                <AmountStepper
                  key={`demand-${row.resource}`}
                  resource={row.resource}
                  value={current}
                  max={max}
                  disabled={context.demandLocked || inCargo === 0}
                  onChange={(next) => setDeliver((prev) => ({ ...prev, [row.resource]: next }))}
                />
              );
            })}
          </div>
        </div>
      ) : null}

      <div className={`${shared.actions} ${styles.actions}`}>
        <Button type="button" disabled={!canConfirm} onClick={onConfirm}>
          Confirm trade
        </Button>
        <Button type="button" variant="text" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </PromptShell>
  );
}