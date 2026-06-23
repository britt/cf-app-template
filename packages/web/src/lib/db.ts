import { getCloudflareContext } from "@opennextjs/cloudflare"
import type { D1Database } from "@cloudflare/workers-types"

/**
 * Resolve the D1 binding from the Cloudflare context. Server Components, route
 * handlers, and server actions call this to get the `DB` binding, then pass it
 * into a `@app/core` DAO. The binding type comes from the generated
 * `cloudflare-env.d.ts` (run `bun run cf-typegen`).
 */
export async function getDb(): Promise<D1Database> {
  const { env } = await getCloudflareContext({ async: true })
  return env.DB as unknown as D1Database
}
