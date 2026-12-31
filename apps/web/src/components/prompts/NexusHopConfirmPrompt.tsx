import { useMemo, useState } from "react";
import type { ResourceId } from "../game/resources";
import { ResourceCube } from "../game/ResourceCube";
import { Button } from "../Button/Button";
import { PromptShell } from "./PromptShell";
import shared from "./promptShared.module.css";

export interface NexusHopConfirmPromptProps {
  readonly shipName: string;
  readonly destinationLabel: string;
  readonly payResources: readonly ResourceId[];
  readonly onConfirm?: (payResource: ResourceId) => void;
  readonly onCancel?: () => void;
}

export function NexusHopConfirmPrompt({
  shipName,
  destinationLabel,
  payResources,
  onConfirm,
  onCancel,
}: NexusHopConfirmPromptProps) {
  const defaultResource = payResources[0];
  const [payResource, setPayResource] = useState<ResourceId | undefined>(defaultResource);
  const selected = useMemo(
    () => (payResource && payResources.includes(payResource) ? payResource : defaultResource),
    [defaultResource, payResource, payResources],
  );

  return (
    <PromptShell fitContent title="Nexus Hop" headline={`${shipName} → ${destinationLabel}`}>
      {payResources.length > 1 ? (
        <div className={shared.costRow} role="radiogroup" aria-label="Pay 1 resource">
          {payResources.map((resource) => (
            <button
              key={resource}
              type="button"
              className={shared.selectableCard}
              data-selected={resource === selected}
              aria-pressed={resource === selected}
              onClick={() => setPayResource(resource)}
            >
              <ResourceCube resource={resource} size={32} />
            </button>
          ))}
        </div>
      ) : selected ? (
        <div className={shared.costRow}>
          <ResourceCube resource={selected} size={32} />
        </div>
      ) : null}
      <div className={shared.actions}>
        <Button type="button" disabled={!selected} onClick={() => selected && onConfirm?.(selected)}>
          Hop
        </Button>
        <Button type="button" variant="text" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </PromptShell>
  );
}