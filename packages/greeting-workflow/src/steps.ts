import { greet } from "@app/core"

// Pure step logic, separated from the WorkflowEntrypoint so each step is
// unit-testable without the Workers runtime. The Workflow's `run()` wraps these
// in `step.do(...)` calls (which add durability, retries, and checkpointing).

export interface GreetingParams {
  name: string
}

/** Step 1: build the base greeting from shared core logic. */
export function buildGreeting(params: GreetingParams): string {
  return greet(params.name)
}

/** Step 2: annotate the greeting to show multi-step composition. */
export function announce(greeting: string): string {
  return `${greeting} — delivered by a Cloudflare Workflow.`
}
