import { greet } from "@app/core"

// Pure request handler, separated from the Worker entrypoint so it can be
// unit-tested with a plain `Request` and no Workers runtime. Business logic
// (greet) is imported from @app/core rather than reimplemented here.
export function handle(request: Request): Response {
  const url = new URL(request.url)

  if (url.pathname === "/health") {
    return Response.json({ status: "ok" })
  }

  if (url.pathname === "/greet") {
    const name = url.searchParams.get("name") ?? "world"
    return Response.json({ message: greet(name) })
  }

  return new Response("Not found", { status: 404 })
}
