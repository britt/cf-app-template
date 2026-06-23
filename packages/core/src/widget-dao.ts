import type { D1Database } from "@cloudflare/workers-types"
import { slugify } from "./slug"
import {
  insertWidgetStatement,
  getWidgetBySlugStatement,
  listWidgetsStatement,
} from "./widget-statements"
import { rowToWidget, type Widget, type WidgetInput, type RawWidgetRow } from "./widget-schema"

// Data Access Object. ALL D1 access for widgets goes through here — web and
// workers never call `db.prepare()` directly. The DAO takes the binding as its
// first parameter; core never owns or reads a binding itself. DAOs contain no
// SQL: they wrap the pure statement builders and row transformers.

export async function createWidget(
  db: D1Database,
  input: WidgetInput,
  id: string,
  now: number,
): Promise<Widget | null> {
  const slug = slugify(input.name)
  const insert = insertWidgetStatement(id, slug, input.name, now)
  await db
    .prepare(insert.sql)
    .bind(...insert.params)
    .first()
  return getWidgetBySlug(db, slug)
}

export async function getWidgetBySlug(db: D1Database, slug: string): Promise<Widget | null> {
  const s = getWidgetBySlugStatement(slug)
  const row = await db
    .prepare(s.sql)
    .bind(...s.params)
    .first<RawWidgetRow>()
  return row ? rowToWidget(row) : null
}

export async function listWidgets(db: D1Database): Promise<Widget[]> {
  const s = listWidgetsStatement()
  const { results } = await db
    .prepare(s.sql)
    .bind(...s.params)
    .all<RawWidgetRow>()
  return results.map(rowToWidget)
}
