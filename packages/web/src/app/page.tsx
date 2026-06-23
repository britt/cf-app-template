import { greet, listWidgets } from "@app/core"
import { getDb } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { WidgetList } from "@/components/widget-list"
import { createWidgetAction } from "./actions"

// Server Component: reads from D1 via a core DAO at request time. Runs on the
// Cloudflare Workers runtime in production and against local D1 under `next dev`.
export const dynamic = "force-dynamic"

export default async function Home() {
  const db = await getDb()
  const widgets = await listWidgets(db)

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-8 px-6 py-16">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">{greet("Cloudflare")}</h1>
        <p className="text-sm text-muted-foreground">
          A Next.js app on Cloudflare Workers. Widgets are stored in D1 and read through the{" "}
          <code>@app/core</code> DAO.
        </p>
      </header>

      <form action={createWidgetAction} className="flex gap-2">
        <input
          name="name"
          placeholder="New widget name"
          required
          maxLength={100}
          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        />
        <Button type="submit">Add</Button>
      </form>

      <WidgetList widgets={widgets} />
    </main>
  )
}
