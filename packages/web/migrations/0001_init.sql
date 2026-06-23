-- Migration number: 0001
-- Initial schema. The `widgets` table backs the example DAO in @app/core
-- (widget-statements.ts / widget-dao.ts). Replace with your own tables.
PRAGMA foreign_keys = ON;

CREATE TABLE widgets (
  id         TEXT PRIMARY KEY,
  slug       TEXT NOT NULL UNIQUE,
  name       TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX idx_widgets_created_at ON widgets(created_at);
