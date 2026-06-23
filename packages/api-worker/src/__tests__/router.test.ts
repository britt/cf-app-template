import { describe, it, expect } from "vitest"
import { handle } from "../router"

describe("handle", () => {
  it("returns ok for /health", async () => {
    const res = handle(new Request("https://example.com/health"))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: "ok" })
  })

  it("greets a provided name", async () => {
    const res = handle(new Request("https://example.com/greet?name=Ada"))
    expect(await res.json()).toEqual({ message: "Hello, Ada!" })
  })

  it("defaults the greeting to world", async () => {
    const res = handle(new Request("https://example.com/greet"))
    expect(await res.json()).toEqual({ message: "Hello, world!" })
  })

  it("404s unknown paths", () => {
    expect(handle(new Request("https://example.com/nope")).status).toBe(404)
  })
})
