import { handle } from "./router"

// Worker entrypoint. Thin runtime wiring over the pure `handle` router so the
// routing logic stays unit-testable without the Workers runtime.
export default {
  fetch(request: Request): Response {
    return handle(request)
  },
}
