import { describe, it, expect } from "vitest"
import { widgetInputSchema, rowToWidget, type RawWidgetRow } from "../widget-schema"

describe("widgetInputSchema", () => {
  it("accepts a valid name", () => {
    expect(widgetInputSchema.parse({ name: "Gadget" })).toEqual({ name: "Gadget" })
  })
  it("rejects an empty name", () => {
    expect(widgetInputSchema.safeParse({ name: "" }).success).toBe(false)
  })
  it("rejects a name longer than 100 chars", () => {
    expect(widgetInputSchema.safeParse({ name: "x".repeat(101) }).success).toBe(false)
  })
  it("rejects a name with no alphanumerics (would yield an empty slug)", () => {
    expect(widgetInputSchema.safeParse({ name: "!!!" }).success).toBe(false)
  })
})

describe("rowToWidget", () => {
  it("maps a snake_case row to the camelCase domain object", () => {
    const row: RawWidgetRow = {
      id: "w_1",
      slug: "gadget",
      name: "Gadget",
      created_at: 1000,
      updated_at: 2000,
    }
    expect(rowToWidget(row)).toEqual({
      id: "w_1",
      slug: "gadget",
      name: "Gadget",
      createdAt: 1000,
      updatedAt: 2000,
    })
  })
})
