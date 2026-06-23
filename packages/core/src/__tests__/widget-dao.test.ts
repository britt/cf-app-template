import { describe, it, expect } from "vitest"
import type { D1Database } from "@cloudflare/workers-types"
import { createWidget, getWidgetBySlug, listWidgets } from "../widget-dao"

// Queue-based fake: each prepare().bind().first()/all() shifts the next response.
function fakeDb(responses: Array<{ first?: unknown; all?: { results: unknown[] } }>) {
  const calls: { sql: string; params: unknown[] }[] = []
  const queue = [...responses]
  const db = {
    prepare(sql: string) {
      return {
        bind(...params: unknown[]) {
          calls.push({ sql, params })
          const r = queue.shift() ?? {}
          return {
            first: async () => r.first ?? null,
            all: async () => r.all ?? { results: [] },
          }
        },
      }
    },
  } as unknown as D1Database
  return { db, calls }
}

const rawWidget = {
  id: "w_1",
  slug: "my-gadget",
  name: "My Gadget",
  created_at: 1,
  updated_at: 1,
}

describe("createWidget", () => {
  it("inserts then returns the created widget", async () => {
    // call 1: insert RETURNING id; call 2: re-read by slug
    const { db, calls } = fakeDb([{ first: { id: "w_1" } }, { first: rawWidget }])
    const widget = await createWidget(db, { name: "My Gadget" }, "w_1", 1)
    expect(widget).toEqual({
      id: "w_1",
      slug: "my-gadget",
      name: "My Gadget",
      createdAt: 1,
      updatedAt: 1,
    })
    // slug is derived from the name before insert
    expect(calls[0]!.params).toEqual(["w_1", "my-gadget", "My Gadget", 1, 1])
  })
  it("returns null when the re-read finds no row", async () => {
    const { db } = fakeDb([{ first: { id: "w_1" } }, { first: null }])
    expect(await createWidget(db, { name: "My Gadget" }, "w_1", 1)).toBeNull()
  })
})

describe("getWidgetBySlug", () => {
  it("returns the widget when found", async () => {
    const { db } = fakeDb([{ first: rawWidget }])
    expect(await getWidgetBySlug(db, "my-gadget")).toMatchObject({ slug: "my-gadget" })
  })
  it("returns null when not found", async () => {
    const { db } = fakeDb([{ first: null }])
    expect(await getWidgetBySlug(db, "nope")).toBeNull()
  })
})

describe("listWidgets", () => {
  it("maps each row through rowToWidget", async () => {
    const { db } = fakeDb([{ all: { results: [rawWidget] } }])
    expect(await listWidgets(db)).toEqual([
      { id: "w_1", slug: "my-gadget", name: "My Gadget", createdAt: 1, updatedAt: 1 },
    ])
  })
})
