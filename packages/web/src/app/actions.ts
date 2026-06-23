"use server"

import { revalidatePath } from "next/cache"
import { createWidget, widgetInputSchema } from "@app/core"
import { getDb } from "@/lib/db"

/**
 * Server action: validate the form input with the core Zod schema, then write
 * through the core DAO. All persistence logic lives in @app/core — this is just
 * the transport/runtime glue (binding access + cache revalidation).
 */
export async function createWidgetAction(formData: FormData) {
  const parsed = widgetInputSchema.safeParse({ name: formData.get("name") })
  if (!parsed.success) return

  const db = await getDb()
  await createWidget(db, parsed.data, crypto.randomUUID(), Date.now())
  revalidatePath("/")
}
