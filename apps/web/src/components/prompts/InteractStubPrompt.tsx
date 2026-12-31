import { Button } from "../Button/Button";
import { PromptShell } from "./PromptShell";
import shared from "./promptShared.module.css";

export interface InteractStubPromptProps {
  readonly headline: string;
  readonly lead?: string;
  readonly onClose?: () => void;
}

export function InteractStubPrompt({ headline, lead, onClose }: InteractStubPromptProps) {
  return (
    <PromptShell fitContent title="Interact" headline={headline} lead={lead}>
      <div className={shared.actions}>
        <Button type="button" variant="text" onClick={onClose}>
          Close
        </Button>
      </div>
    </PromptShell>
  );
}