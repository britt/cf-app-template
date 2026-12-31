# app-template

A template for building **Next.js apps on Cloudflare Workers** — a **bun +
Turborepo** monorepo with shared business logic, a D1-backed web app, and
example standalone Workers and Workflows, all wired up and ready to deploy.

Use it to skip the boilerplate: routing, D1 access patterns, Tailwind +
shadcn/ui, Storybook, Vitest with coverage gates, and CI/CD are already in
place. Replace the example `widgets` feature with your own domain and go.

## Table of Contents

- [What's in the box](#whats-in-the-box)
- [Use this template](#use-this-template)
- [Installation](#installation)
- [What you get](#what-you-get)
- [Commands](#commands)
- [Deploying](#deploying)
- [Tech stack](#tech-stack)
- [Testing & coverage](#testing--coverage)
- [Renaming the project](#renaming-the-project)

## What's in the box

- **Next.js 16 + React 19** on Cloudflare Workers via
  [`@opennextjs/cloudflare`](https://opennext.js.org/cloudflare)
- **Cloudflare D1** (SQLite) for storage, accessed only through a shared
  `@app/core` package of Zod schemas, statement builders, and DAOs
- **Tailwind CSS v4 + shadcn/ui** components, cataloged in **Storybook**
- Example standalone **Worker** and durable **Workflow** packages you can copy
  to add your own
- **Vitest** with a 90% coverage gate, **ESLint + Prettier**, and GitHub
  Actions CI/CD already configured

## Use this template

Pick whichever fits your workflow:

**GitHub "Use this template":** click **Use this template** on the repo page,
or with the CLI:

```bash
gh repo create my-app --template britt/cf-app-template
```

**npm scaffolding CLI:** a `create-cf-app-template` package (in
`packages/create-cf-app-template`) downloads the template into a new
directory, strips the generator package out of the copy, renames the root
`package.json`, and runs `bun install` for you:

```bash
npm create cf-app-template my-app
# or
bunx create-cf-app-template my-app
```

Add `--no-install` to skip the automatic `bun install`, or `--force` to
scaffold into a non-empty directory.

> **Note:** `britt/cf-app-template` is currently a **private** GitHub repo, so
> the CLI needs a token with read access — set `GIGET_AUTH`, e.g.
> `GIGET_AUTH=$(gh auth token) npm create cf-app-template my-app`. Make the
> source repo public before publishing the CLI package for people without
> repo access.
>
> `npm create`/`bunx` also require the CLI itself to be published to the npm
> registry (the template contents stay on GitHub — only the small CLI wrapper
> is published). Run the **Publish npm package** workflow (see
> [Deploying](#deploying)) to publish it.

## Installation

### Prerequisites

- [**bun**](https://bun.sh) 1.3+ (this repo pins `bun@1.3.12` via
  `packageManager`) — the only supported package manager; never npm/yarn/pnpm
  for installing dependencies
- **Node.js 22.12+** for local tooling (Wrangler, Next.js CLI, etc.)
- A **Cloudflare account** and the [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)
  (installed automatically as a dev dependency — no separate global install
  needed)

### Steps

1. **Install dependencies:**

   ```bash
   bun install
   ```

2. **Start developing immediately** — the web app's local D1 database is
   provisioned automatically:

   ```bash
   bun run dev
   ```

   This applies pending D1 migrations to a local SQLite file before starting
   Next.js on [localhost:3000](http://localhost:3000) and Storybook on
   [localhost:6006](http://localhost:6006). No Cloudflare account or
   authentication is required for local development.

3. **Authenticate with Cloudflare** (only needed when you're ready to deploy):

   ```bash
   bunx wrangler login
   ```

   or set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in your
   environment (this is how CI authenticates).

4. **Provision the D1 databases** (only needed once, before deploying — the
   example Worker and Workflow need no external resources at all):

   ```bash
   bun run setup
   ```

   This runs `scripts/setup-cloudflare.sh`, which creates the production
   (`app-db`) and preview (`app-db-preview`) D1 databases via `wrangler d1
create` and writes their generated ids into `packages/web/wrangler.jsonc`,
   replacing the `REPLACE_WITH_D1_DATABASE_ID` / `REPLACE_WITH_PREVIEW_D1_DATABASE_ID`
   placeholders. Commit the updated `wrangler.jsonc` so CI can deploy too.

There's no `.dev.vars` or `.env` file to create for local dev — the template
ships with no required secrets. The web app's only configured var is a
non-secret `SITE_URL`, already set in `wrangler.jsonc`.

## What you get

```
packages/
  core/               @app/core — shared business logic
  web/                @app/web  — Next.js app on Cloudflare Workers
  api-worker/         @app/api-worker — example standalone Worker
  greeting-workflow/  @app/greeting-workflow — example Cloudflare Workflow
  create-cf-app-template/  the npm scaffolding CLI (removed from apps
                      generated with it — see above)
scripts/
  setup-cloudflare.sh One-time D1 provisioning for deploys
.github/workflows/    CI (lint/build/test) + Deploy (manual/production +
                      per-PR preview)
```

### `packages/core` — shared business logic

Everything D1-related lives here. Nothing else in the monorepo writes raw SQL.
The reference example is a `Widget` entity showing the intended layering:

- **`widget-schema.ts`** — a Zod `widgetInputSchema` (validates external input,
  e.g. a form or API body) and `widgetSchema` (the public domain type), plus a
  pure `rowToWidget()` transformer from a snake_case D1 row to a camelCase
  domain object
- **`widget-statements.ts`** — pure, unit-testable SQL statement builders (no
  database needed to test them)
- **`widget-dao.ts`** — the DAO that executes those statements against a
  `D1Database` binding passed in as an argument (core never owns or
  instantiates a binding itself)
- **`slug.ts`** — a small slugify helper used by the widget schema
- **`greeting.ts`** — a trivial `greet()` function reused by both the web app,
  the example Worker, and the example Workflow, to demonstrate that all three
  runtimes share the same core logic

### `packages/web` — the Next.js app

A minimal but complete demonstration of the intended pattern: a Server
Component (`src/app/page.tsx`) reads widgets from D1 through the core DAO
(`listWidgets`), renders them with a `WidgetList` component (cataloged in
Storybook via `widget-list.stories.tsx`), and a form posts to a Server Action
(`src/app/actions.ts`) that validates input with `widgetInputSchema` and
writes through `createWidget` — all persistence logic stays in `@app/core`;
the web package only handles transport (the D1 binding, cache revalidation).

Also included: Tailwind v4 + shadcn/ui primitives (`src/components/ui/`), a
`theme-provider.tsx` for dark mode via `next-themes`, and the D1 schema
migration (`migrations/0001_init.sql`) that creates the `widgets` table.

### `packages/api-worker` — example standalone Worker

A fetch-handler Worker with `/health` and `/greet` routes. Route logic lives in
`src/router.ts` as a plain `(request: Request) => Response` function — fully
unit-testable without the Workers runtime — imported into the thin
`src/index.ts` entrypoint. `/greet` calls the shared `greet()` from
`@app/core`, showing that Workers reuse the same core logic as the web app.

### `packages/greeting-workflow` — example Cloudflare Workflow

A durable, multi-step [Cloudflare Workflow](https://developers.cloudflare.com/workflows/).
Step logic lives in `src/steps.ts` as pure functions (`buildGreeting`,
`announce`) so each step is unit-testable in isolation; the
`WorkflowEntrypoint` subclass wraps them in `step.do(...)` calls for
durability, retries, and checkpointing.

**To add your own Worker or Workflow**, copy `packages/api-worker` or
`packages/greeting-workflow` to a new package directory and rename it in
`package.json` and `wrangler.jsonc`. Each package deploys independently, and
`bun run deploy` ships all of them.

## Commands

Run from the repo root (Turborepo fans these out to every package):

```bash
bun install                  # install all workspace dependencies

bun run dev                  # start every package in dev mode
                              # (web on :3000, Storybook on :6006);
                              # applies local D1 migrations first

bun run build                # build every package
bun run lint                 # ESLint across every package
bun run test                 # Vitest, once
bun run test:watch           # Vitest watch mode
bun run test:coverage        # Vitest with coverage report + gate

bun run format                # Prettier check
bun run format:fix            # Prettier write

bun run setup                # one-time D1 database provisioning
bun run deploy                # deploy every package to Cloudflare
bun run deploy:preview        # deploy every package to preview environments
```

Scope any task to a single package with Turborepo's `--filter`:

```bash
bunx turbo run dev --filter=@app/web
bunx turbo run test --filter=@app/core
```

A few package-specific scripts worth knowing about (see each `package.json`
for the full list):

- `packages/web`: `db:migrate:local` / `db:migrate:remote` (apply D1
  migrations), `storybook` / `build-storybook`, `cf-typegen` (regenerate
  `cloudflare-env.d.ts` from `wrangler.jsonc`), `preview` (local OpenNext
  preview build)
- `packages/api-worker` and `packages/greeting-workflow`: `dev` (runs
  `wrangler dev` on a dedicated port), `cf-typegen`, `deploy:preview`

## Deploying

The example Worker and Workflow deploy to `*.workers.dev` with **zero
external setup** — no databases or custom domains required. The web app needs
the D1 database created via `bun run setup` (see [Installation](#installation)).

1. **Authenticate:** `bunx wrangler login`, or set `CLOUDFLARE_API_TOKEN` +
   `CLOUDFLARE_ACCOUNT_ID` in your environment.
2. **Provision D1** (one time, if you haven't already): `bun run setup`.
3. **Migrate and deploy:**

   ```bash
   cd packages/web && bun run db:migrate:remote && cd -
   bun run deploy
   ```

Commit the database ids `bun run setup` writes into `packages/web/wrangler.jsonc`
so CI can deploy too. GitHub Actions ships three workflows out of the box:

- **CI** (`.github/workflows/ci.yml`) — lint, build, and test-with-coverage on
  every push and pull request.
- **Deploy** (`.github/workflows/deploy.yml`) — a production job (manual
  `workflow_dispatch` only) and a preview job (deploys to each Worker's
  `preview` environment on pull requests). Automatic deploys are currently
  **disabled by design**: only `workflow_dispatch` is a live trigger, so the
  preview job is inert until you restore the `pull_request` trigger commented
  out in that file. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as
  repository secrets to enable these workflows.
- **Publish npm package** (`.github/workflows/publish-npm.yml`) — lints,
  tests, and `npm publish`es `packages/create-cf-app-template` so
  `npm create cf-app-template` / `bunx create-cf-app-template` work for other
  people (see [Use this template](#use-this-template)). Triggered by pushing a
  tag matching `v*`:

  ```bash
  # bump the version in packages/create-cf-app-template/package.json first,
  # then tag and push:
  git tag v0.1.0
  git push origin v0.1.0
  ```

  It fails fast if the tag's version doesn't match `package.json`, skips
  publishing if that version is already on the registry, publishes with
  [provenance](https://docs.npmjs.com/generating-provenance-statements)
  attestation, and creates a GitHub release for the tag with auto-generated
  notes. `workflow_dispatch` is also available to retry a failed publish by
  hand. Add an **`NPM_TOKEN`** repository secret (an npm automation token with
  publish access) to enable it.

## Tech stack

| Layer | Choice |
|---|---|
| Language | TypeScript, ESM (`type: module`) |
| Package manager / monorepo | bun workspaces + Turborepo |
| Web framework | Next.js 16 + React 19 |
| Deployment | Cloudflare Workers via `@opennextjs/cloudflare` |
| Database | Cloudflare D1 (SQLite) |
| UI | Tailwind CSS v4 + shadcn/ui + Storybook |
| Validation | Zod |
| Testing | Vitest |
| Lint/format | ESLint + Prettier |

## Testing & coverage

Every package enforces a **90%** coverage gate (lines/functions/statements,
85% branches) via Vitest, and CI fails the build below threshold. Runtime
entrypoints that are thin Workers-runtime wiring (e.g. `api-worker/src/index.ts`,
`greeting-workflow/src/index.ts`) are excluded from coverage — extract logic
into plain, testable functions (as `router.ts` and `steps.ts` do) instead.

See [`CLAUDE.md`](./CLAUDE.md) for the full contributor reference: coding
conventions, the DAO layering rules, and git/PR practices.

## Renaming the project

The placeholder scope is `@app` and the project name is `app-template`. To
rebrand, replace `@app/` and `app-template` across `package.json` files, the
`tsconfig.json` path aliases, the `name` field in each `wrangler.jsonc`, and
the database names in `packages/web` scripts and `scripts/setup-cloudflare.sh`.
(The npm scaffolding CLI already renames the root `package.json` for you when
you scaffold with `npm create cf-app-template`.)

## Adding auth

This template ships without authentication. Canary, the project this template
is modeled on, uses [Clerk](https://clerk.com) (`@clerk/nextjs`) with a
webhook that mirrors users/orgs into D1. To add it: wrap `app/layout.tsx` in
`<ClerkProvider>`, add `middleware.ts`, and add an `app/api/webhooks/clerk`
route — see the Clerk Next.js quickstart.
