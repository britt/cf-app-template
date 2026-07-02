# app-template

A template for deploying **Next.js apps on Cloudflare Workers**, structured as a
**bun + Turborepo** monorepo. Business logic is consolidated in a shared `core`
package; the web app, each Worker, and each Workflow live in their own packages.

## Use this template

- **GitHub:** click "Use this template" on the repo page, or
  `gh repo create my-app --template britt/cf-app-template`.
- **npm:** `npm create cf-app-template my-app` (or `bunx create-cf-app-template
my-app`) downloads the template into `my-app`, renames the root package, and
  runs `bun install`. See `packages/create-cf-app-template`.

## Stack

- **Language:** TypeScript 6 — **bun** workspaces + **Turborepo**
- **Web:** Next.js 16 + React 19 on Cloudflare Workers via [`@opennextjs/cloudflare`](https://opennext.js.org/cloudflare)
- **UI:** Tailwind CSS v4 + shadcn/ui (new-york) + next-themes, cataloged in Storybook
- **Data:** Cloudflare **D1** (SQLite), accessed only through `@app/core` DAOs
- **Compute:** standalone **Workers** and durable **Workflows**, each its own package
- **Testing / quality:** Vitest 4 (90% coverage gate), ESLint 9 + Prettier, Zod 4

## Layout

```
packages/
  core/               @app/core — shared business logic. Zod schemas, pure SQL
                      statement builders, and D1 DAOs. Imported by every other
                      package. Owns ALL D1 access; nothing else writes SQL.
  web/                @app/web — Next.js app on Workers (@opennextjs/cloudflare),
                      D1-backed, Tailwind + shadcn + Storybook.
  api-worker/         @app/api-worker — example standalone Worker (fetch handler)
                      that imports from core.
  greeting-workflow/  @app/greeting-workflow — example Cloudflare Workflow
                      (durable, multi-step) that imports from core.
scripts/
  setup-cloudflare.sh One-time D1 provisioning for deploys.
.github/workflows/    CI (lint/build/test) + Deploy (production on push to main,
                      preview on PRs).
```

**Add a Worker:** copy `packages/api-worker` to `packages/<name>` and rename in
its `package.json` + `wrangler.jsonc`. **Add a Workflow:** copy
`packages/greeting-workflow` the same way. Each package is independently
deployable; `bun run deploy` ships them all.

## Develop

```bash
bun install

bun run dev          # all packages (web on :3000, Storybook on :6006)
bun run test         # Vitest, once (test:watch / test:coverage available)
bun run build        # build every package
bun run lint         # ESLint
bun run format       # Prettier check (format:fix to write)
```

Local D1 migrations are applied automatically by the web `dev` script. To run a
single package, use a filter, e.g. `bunx turbo run dev --filter=@app/web`.

## Deploy

The example Worker and Workflow deploy to `*.workers.dev` with **zero external
setup** — they need no databases or domains. The web app needs a D1 database.

1. **Authenticate.** Either `bunx wrangler login`, or set `CLOUDFLARE_API_TOKEN`
   and `CLOUDFLARE_ACCOUNT_ID` in your environment.
2. **Provision D1 (one time).** Creates the prod + preview databases and writes
   their ids into `packages/web/wrangler.jsonc`:
   ```bash
   bun run setup
   ```
3. **Migrate + deploy.**
   ```bash
   cd packages/web && bun run db:migrate:remote && cd -
   bun run deploy        # deploys web + api-worker + greeting-workflow
   ```

Commit the database ids that `bun run setup` wrote so CI can deploy. The included
GitHub Actions then deploy **production** on every push to `main` and a
**preview** environment on every PR — add `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID` as repository secrets to enable them.

## Renaming

The placeholder scope is `@app` and the project name is `app-template`. To
rebrand, replace `@app/` and `app-template` across `package.json` files,
`tsconfig.json` path aliases, the `name` field in each `wrangler.jsonc`, and the
database names in `packages/web` scripts + `scripts/setup-cloudflare.sh`.

## Adding auth

This template ships without authentication. Canary, the project this is modeled
on, uses [Clerk](https://clerk.com) (`@clerk/nextjs`) with a webhook that mirrors
users/orgs into D1. To add it: wrap `app/layout.tsx` in `<ClerkProvider>`, add
`middleware.ts`, and add a `app/api/webhooks/clerk` route — see the Clerk Next.js
quickstart.
