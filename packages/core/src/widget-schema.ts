import { z } from "zod"
import { slugify } from "./slug"

// Example domain object. Replace `Widget` with your own model — the point is the
// shape: a Zod schema validates all external input, and a `rowToX` transformer
// turns a snake_case D1 row into the camelCase domain type. Both are pure and
// unit-testable without a database.

/** Input accepted from the outside world (API body, MCP tool args, form). */
export const widgetInputSchema = z.object({
  // Must contain at least one alphanumeric character so it yields a non-empty
  // slug (see slugify). Without this, a name like "!!!" passes validation but
  // produces an empty slug at insert time.
  name: z
    .string()
    .min(1, "name is required")
    .max(100)
    .refine((name) => slugify(name).length > 0, "name must contain a letter or number"),
})
export type WidgetInput = z.infer<typeof widgetInputSchema>

/** The public domain object returned to callers. Dates are Unix ms timestamps. */
export const widgetSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  createdAt: z.number().int(),
  updatedAt: z.number().int(),
})
export type Widget = z.infer<typeof widgetSchema>

/** Raw D1 row shape (snake_case columns), before transformation. */
export interface RawWidgetRow {
  id: string
  slug: string
  name: string
  created_at: number
  updated_at: number
}

/** Pure transformer: snake_case DB row -> camelCase domain object. */
export function rowToWidget(row: RawWidgetRow): Widget {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}
