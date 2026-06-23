/**
 * A tiny piece of pure business logic, shared by the web app, workers, and
 * workflows. Real domain logic lives in core so every runtime imports one
 * definition rather than re-implementing it.
 */
export function greet(name: string): string {
  const trimmed = name.trim()
  return `Hello, ${trimmed.length > 0 ? trimmed : "world"}!`
}
