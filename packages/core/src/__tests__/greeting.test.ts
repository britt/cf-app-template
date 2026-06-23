import { describe, it, expect } from "vitest"
import { greet } from "../greeting"

describe("greet", () => {
  it("greets a given name", () => {
    expect(greet("Ada")).toBe("Hello, Ada!")
  })
  it("trims surrounding whitespace", () => {
    expect(greet("  Ada  ")).toBe("Hello, Ada!")
  })
  it("falls back to 'world' for blank input", () => {
    expect(greet("   ")).toBe("Hello, world!")
    expect(greet("")).toBe("Hello, world!")
  })
})
