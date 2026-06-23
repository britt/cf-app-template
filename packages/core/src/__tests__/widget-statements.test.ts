import { describe, it, expect } from "vitest"
import {
  insertWidgetStatement,
  getWidgetBySlugStatement,
  listWidgetsStatement,
} from "../widget-statements"

describe("insertWidgetStatement", () => {
  it("binds id, slug, name, and the timestamp twice", () => {
    const s = insertWidgetStatement("w_1", "gadget", "Gadget", 1234)
    expect(s.sql).toContain("INSERT INTO widgets")
    expect(s.sql).toContain("RETURNING id")
    expect(s.params).toEqual(["w_1", "gadget", "Gadget", 1234, 1234])
  })
})

describe("getWidgetBySlugStatement", () => {
  it("selects by slug", () => {
    const s = getWidgetBySlugStatement("gadget")
    expect(s.sql).toContain("WHERE slug = ?")
    expect(s.params).toEqual(["gadget"])
  })
})

describe("listWidgetsStatement", () => {
  it("orders newest first with no params", () => {
    const s = listWidgetsStatement()
    expect(s.sql).toContain("ORDER BY created_at DESC")
    expect(s.params).toEqual([])
  })
})
