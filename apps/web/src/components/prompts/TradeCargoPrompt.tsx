import { useCallback, useMemo, useState } from "react";
import { Button } from "../Button/Button";
import { ResourceCube } from "../game/ResourceCube";
import { resourceIds, type ResourceId } from "../game/resources";
import { Typography } from "../Typography/Typography";
import type { TradeConfirmPayload } from "../../view/applyTableTrade";
import type { TradeBlockedReason, TradePlanetContext } from "../../view/fleetShipTrade";
import {
  maxHarvestAmountForSupply,
  tradeCargoSlotsAfterTrade,
} from "../../view/fleetShipTrade";
import { tradeBlockedMessage } from "../../view/tradeBlockedMessage";
import { PromptShell } from "./PromptShell";
import shared from "./promptShared.module.css";
import styles from "./TradeCargoPrompt.module.css";

export interface TradeCargoPromptProps {
  readonly shipName: string;
  readonly context?: TradePlanetContext;
  readonly tradeBlocked?: TradeBlockedReason;
  readonly onConfirm?: (payload: TradeConfirmPayload) => void;
  readonly onCancel?: () => void;
}

function resourceIsDemanded(context: TradePlanetContext, resource: ResourceId): boolean {
  return context.demand.includes(resource);
}

function resourceIsSupplied(context: TradePlanetContext, resource: ResourceId): boolean {
  return context.supply.includes(resource);
}

function inCargoCount(context: TradePlanetContext, resource: ResourceId): number {
  return context.cargoCounts[resource] ?? 0;
}

/** Apply deliver then harvest into empty holds (left-to-right). */
function previewCargoSlots(
  cargoSlots: readonly (ResourceId | undefined)[],
  deliver: Partial<Record<ResourceId, number>>,
  harvest: Partial<Record<ResourceId, number>>,
): readonly (ResourceId | undefined)[] {
  const remainingDeliver = { ...deliver };
  const afterDeliver = cargoSlots.map((resource) => {
    if (!resource) {
      return undefined;
    }
    const queued = remainingDeliver[resource] ?? 0;
    if (queued > 0) {
      remainingDeliver[resource] = queued - 1;
      return undefined;
    }
    return resource;
  });
  const harvestQueue: ResourceId[] = [];
  for (const resource of resourceIds) {
    const count = harvest[resource] ?? 0;
    for (let index = 0; index < count; index += 1) {
      harvestQueue.push(resource);
    }
  }
  return afterDeliver.map((slot) => slot ?? harvestQueue.shift());
}

function TradeResourceStepper({
  resource,
  count,
  locked,
  max,
  onDecrease,
  onIncrease,
  decreaseLabel,
  increaseLabel,
}: {
  readonly resource: ResourceId;
  readonly count: number;
  readonly locked: boolean;
  readonly max: number;
  readonly onDecrease: () => void;
  readonly onIncrease: () => void;
  readonly decreaseLabel: string;
  readonly increaseLabel: string;
}) {
  return (
    <div className={styles.stepperCell}>
      <div className={locked ? styles.marketChipLocked : styles.marketChip}>
        <ResourceCube resource={resource} size={24} />
      </div>
      <div className={shared.stepper}>
        <Button
          type="button"
          variant="outlined"
          disabled={locked || count <= 0}
          aria-label={decreaseLabel}
          onClick={onDecrease}
        >
          −
        </Button>
        <Typography variant="numeric">{count}</Typography>
        <Button
          type="button"
          variant="outlined"
          disabled={locked || count >= max}
          aria-label={increaseLabel}
          onClick={onIncrease}
        >
          +
        </Button>
      </div>
    </div>
  );
}

/** Trade sub-prompt — satisfy demand from cargo holds, then take supply into empty holds. */
export function TradeCargoPrompt({
  shipName,
  context,
  tradeBlocked,
  onConfirm,
  onCancel,
}: TradeCargoPromptProps) {
  const [deliver, setDeliver] = useState<Partial<Record<ResourceId, number>>>({});
  const [harvest, setHarvest] = useState<Partial<Record<ResourceId, number>>>({});

  const deliverTotal = useMemo(
    () => Object.values(deliver).reduce((sum, count) => sum + (count ?? 0), 0),
    [deliver],
  );

  const harvestTotal = useMemo(
    () => Object.values(harvest).reduce((sum, count) => sum + (count ?? 0), 0),
    [harvest],
  );

  const previewSlots = useMemo(() => {
    if (!context) {
      return [];
    }
    return previewCargoSlots(context.cargoSlots, deliver, harvest);
  }, [context, deliver, harvest]);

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
    for (const resource of resourceIds) {
      const sold = deliver[resource] ?? 0;
      if (sold > inCargoCount(context, resource)) {
        return false;
      }
      if (sold > 0 && !context.demand.includes(resource)) {
        return false;
      }
    }
    if (context.demandLocked && deliverTotal > 0) {
      return false;
    }
    for (const resource of context.supply) {
      const taken = harvest[resource] ?? 0;
      const max = context.supplyLocked
        ? 0
        : maxHarvestAmountForSupply(
            context.cargoFree,
            deliverTotal,
            harvestTotal,
            taken,
          );
      if (taken > max) {
        return false;
      }
    }
    return true;
  }, [cargoSlotsAfter, context, deliver, deliverTotal, harvest, harvestTotal, tradeBlocked]);

  const addDeliver = useCallback(
    (resource: ResourceId) => {
      if (!context || context.demandLocked || !resourceIsDemanded(context, resource)) {
        return;
      }
      setDeliver((previous) => {
        const current = previous[resource] ?? 0;
        if (current >= inCargoCount(context, resource)) {
          return previous;
        }
        return { ...previous, [resource]: current + 1 };
      });
    },
    [context],
  );

  const removeDeliver = useCallback((resource: ResourceId) => {
    setDeliver((previous) => {
      const current = previous[resource] ?? 0;
      if (current <= 0) {
        return previous;
      }
      const next = { ...previous, [resource]: current - 1 };
      if (next[resource] === 0) {
        delete next[resource];
      }
      return next;
    });
  }, []);

  const addHarvest = useCallback(
    (resource: ResourceId) => {
      if (!context || context.supplyLocked || !resourceIsSupplied(context, resource)) {
        return;
      }
      setHarvest((previous) => {
        const current = previous[resource] ?? 0;
        const nextHarvestTotal =
          Object.values(previous).reduce((sum, count) => sum + (count ?? 0), 0) + 1;
        const max = maxHarvestAmountForSupply(
          context.cargoFree,
          deliverTotal,
          nextHarvestTotal,
          current + 1,
        );
        if (current + 1 > max) {
          return previous;
        }
        return { ...previous, [resource]: current + 1 };
      });
    },
    [context, deliverTotal],
  );

  const removeHarvest = useCallback((resource: ResourceId) => {
    setHarvest((previous) => {
      const current = previous[resource] ?? 0;
      if (current <= 0) {
        return previous;
      }
      const next = { ...previous, [resource]: current - 1 };
      if (next[resource] === 0) {
        delete next[resource];
      }
      return next;
    });
  }, []);

  if (tradeBlocked || !context) {
    const blockedCopy = tradeBlocked
      ? tradeBlockedMessage(tradeBlocked, context?.planetName)
      : "Trade is not available for this ship.";
    return (
      <PromptShell
        fitContent
        title="Trade"
        headline={`${shipName}: Trade blocked`}
        lead={blockedCopy}
      >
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
      <div className={styles.cargoBay}>
        <div className={styles.cargoSlotsRow} role="list" aria-label="Cargo holds after trade">
          {context.cargoSlots.map((_, index) => {
            const preview = previewSlots[index];
            return (
              <span key={`hold-${index}`} role="listitem" className={styles.holdSlot}>
                {preview ? (
                  <ResourceCube resource={preview} size={28} />
                ) : (
                  <span className={styles.holdVoid} aria-hidden />
                )}
              </span>
            );
          })}
        </div>
      </div>

      {context.demand.length > 0 ? (
        <div className={styles.marketBlock}>
          <Typography variant="overline">1 · Satisfy demand</Typography>
          <div className={styles.marketRow}>
            {context.demand.map((resource) => {
              const satisfied = deliver[resource] ?? 0;
              const max = context.demandLocked ? 0 : inCargoCount(context, resource);
              return (
                <TradeResourceStepper
                  key={`demand-${resource}`}
                  resource={resource}
                  count={satisfied}
                  locked={context.demandLocked}
                  max={max}
                  decreaseLabel={`Deliver less ${resource}`}
                  increaseLabel={`Deliver more ${resource}`}
                  onDecrease={() => removeDeliver(resource)}
                  onIncrease={() => addDeliver(resource)}
                />
              );
            })}
          </div>
        </div>
      ) : null}

      {context.supply.length > 0 ? (
        <div className={styles.marketBlock}>
          <Typography variant="overline">2 · Take supply</Typography>
          <div className={styles.marketRow}>
            {context.supply.map((resource) => {
              const taken = harvest[resource] ?? 0;
              const max = context.supplyLocked
                ? 0
                : maxHarvestAmountForSupply(
                    context.cargoFree,
                    deliverTotal,
                    harvestTotal,
                    taken,
                  );
              return (
                <TradeResourceStepper
                  key={`supply-${resource}`}
                  resource={resource}
                  count={taken}
                  locked={context.supplyLocked}
                  max={max}
                  decreaseLabel={`Take less ${resource}`}
                  increaseLabel={`Take more ${resource}`}
                  onDecrease={() => removeHarvest(resource)}
                  onIncrease={() => addHarvest(resource)}
                />
              );
            })}
          </div>
        </div>
      ) : null}

      <div className={`${shared.actions} ${styles.actions}`}>
        <Button
          type="button"
          disabled={!canConfirm}
          onClick={() => onConfirm?.({ harvest, deliver })}
        >
          Confirm trade
        </Button>
        <Button type="button" variant="text" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </PromptShell>
  );
}