import { tableScenarioWithPrompt } from "./tableScenarioWithPrompt";

/** Interact purchase one resource short; exchange path shown (`implementation-plan.md` §5.4 `payment3for1`). */
export const payment3for1View = tableScenarioWithPrompt("payment3for1", {
  kind: "payCost",
  promptId: "payment-3for1-upgrade",
  headline: "Pay for Minigun",
  lead: "Your pool is one H3 short. You may pay 3 of another type instead.",
  payments: [
    { resource: "tc", count: 2 },
    { resource: "h3", count: 1 },
  ],
  exchange: { need: "h3", substitute: "tc" },
});