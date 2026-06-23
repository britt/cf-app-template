import { describe, it, expect } from "vitest"
import { buildGreeting, announce } from "../steps"

describe("buildGreeting", () => {
  it("greets the provided name via core", () => {
    expect(buildGreeting({ name: "Ada" })).toBe("Hello, Ada!")
  })
  it("falls back to world for blank input", () => {
    expect(buildGreeting({ name: "" })).toBe("Hello, world!")
  })
})

describe("announce", () => {
  it("annotates the greeting", () => {
    expect(announce("Hello, Ada!")).toBe("Hello, Ada! — delivered by a Cloudflare Workflow.")
  })
})
