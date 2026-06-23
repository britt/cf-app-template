# app-template

A template for Next.js apps on Cloudflare Workers, as a bun + Turborepo
monorepo. Replace this overview with your project's once you start building.

## Monorepo Structure

All workspaces live under `packages/*` (bun workspaces + Turborepo).

```
packages/
  core/               @app/core — shared business logic. Zod schemas, pure SQL
                      statement builders, D1 DAOs. Imported by everything else.
  web/                @app/web — Next.js 16 on Cloudflare Workers
                      (@opennextjs/cloudflare). Tailwind v4 + shadcn + Storybook.
  api-worker/         @app/api-worker — example standalone Worker.
  greeting-workflow/  @app/greeting-workflow — example Cloudflare Workflow.
```

- **Workers** each get their own package (copy `api-worker`).
- **Workflows** each get their own package (copy `greeting-workflow`).

## Tech Stack

- **Language:** TypeScript; `type: module` (ESM).
- **Runtime:** Cloudflare Workers; Node.js for local tooling.
- **Package manager:** **bun** (never npm/yarn/pnpm).
- **Monorepo:** Turborepo over bun workspaces.
- **Web:** Next.js 16 + React 19 via **@opennextjs/cloudflare**.
- **Database:** Cloudflare **D1** (SQLite dialect).
- **Testing:** **Vitest**. **Validation:** **Zod**. **Lint/format:** ESLint + Prettier.

## Commands

```bash
bun install
bun run dev                 # all packages (web :3000, Storybook :6006)
bun run test                # Vitest once (test:watch / test:coverage)
bun run build               # build all packages
bun run lint                # ESLint
bun run format              # Prettier check (format:fix to write)
bun run deploy              # deploy every package to Cloudflare
bunx turbo run build --filter=@app/web   # scope a task to one package
```

## Code Style

- Prefer `interface` over `type`; functional patterns, avoid classes
  (Cloudflare Workflows are the exception — they extend `WorkflowEntrypoint`).
- Descriptive names (`isLoading`, `hasError`, `widgetId`).
- Handle errors early with guard clauses.
- Validate all external input with **Zod** (API bodies, Worker requests, D1 rows).
- Store dates as **Unix timestamps** (integers), not strings.
- Never hard-code secrets; reference them via env vars / Worker bindings.

### Data Access (DAOs)

- **All D1 access goes through `@app/core` DAOs.** Never write raw SQL or
  `db.prepare()` in `web` or a Worker. If a query is missing, add a pure
  `*Statement(...)` builder **and** a thin DAO in core, then call the DAO.
- **Core never owns a binding.** Every DAO takes the binding as its first
  parameter (`db: D1Database`). Core never reads env or instantiates a client.
- **DAOs contain no SQL.** They wrap pure `*Statement(...)` builders and
  `rowToX(...)` transformers; the SQL string lives only in the statement builder
  so it stays unit-testable without a database.
- **Layering:** schemas (Zod) → statement builders + row transformers (pure) →
  DAOs (execute) → web/workers (transport: HTTP/Workflow semantics). Keep
  transport concerns out of core.

See `packages/core/src/widget-*.ts` for the reference implementation.

## Testing

- **Vitest** with a **90%** coverage gate (lines/functions/statements, 85%
  branches) per package. CI fails below threshold.
- Every production file has a sibling test in `__tests__/`.
- Keep logic pure and testable: extract step/route logic out of runtime
  entrypoints (see `api-worker/src/router.ts`, `greeting-workflow/src/steps.ts`),
  which are excluded from coverage as thin Workers-runtime wiring.
- Prefer test-driven development: write the failing test first, watch it fail,
  then write the minimal code to pass.

## Git Practices

- Feature branches + pull requests; `main` stays releasable.
- Branch naming: `feature/<desc>`, `fix/<desc>`, `chore/<desc>`.
- Keep PRs small and focused — one logical change.
