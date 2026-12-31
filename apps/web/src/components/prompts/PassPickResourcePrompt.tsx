import { useMemo, useState } from "react";
import type { ResourceId } from "../game/resources";
import { ResourceCube } from "../game/ResourceCube";
import { Button } from "../Button/Button";
import { PromptShell } from "./PromptShell";
import shared from "./promptShared.module.css";

export interface PassPickResourcePromptProps {
  readonly pickResources: readonly ResourceId[];
  readonly onConfirm?: (resource: ResourceId) => void;
  readonly onCancel?: () => void;
}

export function PassPickResourcePrompt({
  pickResources,
  onConfirm,
  onCancel,
}: PassPickResourcePromptProps) {
  const defaultResource = pickResources[0];
  const [payResource, setPayResource] = useState<ResourceId | undefined>(defaultResource);
  const selected = useMemo(
    () => (payResource && pickResources.includes(payResource) ? payResource : defaultResource),
    [defaultResource, payResource, pickResources],
  );
  return (
    <PromptShell
      fitContent
      title="Pass"
      headline="Pass for this game round"
      lead="Take a resource"
    >
      {pickResources.length > 1 ? (
        <div className={shared.costRow} role="radiogroup" aria-label="Take 1 resource">
          {pickResources.map((resource) => (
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
          Confirm pass
        </Button>
        <Button type="button" variant="text" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </PromptShell>
  );
}