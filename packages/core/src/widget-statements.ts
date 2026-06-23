// Pure SQL statement builders. The SQL string lives ONLY here so it stays
// unit-testable without a database; DAOs (widget-dao.ts) execute these against
// a D1 binding. Each builder returns `{ sql, params }` for `db.prepare(sql).bind(...params)`.

export interface Statement {
  sql: string
  params: unknown[]
}

export function insertWidgetStatement(
  id: string,
  slug: string,
  name: string,
  now: number,
): Statement {
  return {
    sql: `INSERT INTO widgets (id, slug, name, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?)
          RETURNING id`,
    params: [id, slug, name, now, now],
  }
}

export function getWidgetBySlugStatement(slug: string): Statement {
  return {
    sql: `SELECT id, slug, name, created_at, updated_at
          FROM widgets
          WHERE slug = ?`,
    params: [slug],
  }
}

export function listWidgetsStatement(): Statement {
  return {
    sql: `SELECT id, slug, name, created_at, updated_at
          FROM widgets
          ORDER BY created_at DESC`,
    params: [],
  }
}
