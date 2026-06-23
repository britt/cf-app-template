import { WorkflowEntrypoint, type WorkflowEvent, type WorkflowStep } from "cloudflare:workers"
import type { Workflow } from "@cloudflare/workers-types"
import { buildGreeting, announce, type GreetingParams } from "./steps"

interface Env {
  GREETING_WORKFLOW: Workflow
}

// A Cloudflare Workflow: a durable, multi-step, automatically-retried function.
// Each `step.do(...)` is checkpointed — if a later step fails, completed steps
// are not re-run. Steps can also sleep for arbitrary durations without holding
// a Worker invocation open. See https://developers.cloudflare.com/workflows
export class GreetingWorkflow extends WorkflowEntrypoint<Env, GreetingParams> {
  async run(event: WorkflowEvent<GreetingParams>, step: WorkflowStep): Promise<string> {
    const greeting = await step.do("build-greeting", async () => buildGreeting(event.payload))

    // Durable sleep: the Workflow is suspended and resumed later — no compute
    // is billed while it waits.
    await step.sleep("brief-pause", "1 second")

    return step.do("announce", async () => announce(greeting))
  }
}

// Worker entrypoint: trigger a Workflow instance and report its status.
//   POST /        { "name": "Ada" }   -> starts an instance, returns its id
//   GET  /?id=... -> returns that instance's status
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (request.method === "POST") {
      const body = (await request.json().catch(() => ({}))) as Partial<GreetingParams>
      const instance = await env.GREETING_WORKFLOW.create({
        params: { name: body.name ?? "world" },
      })
      return Response.json({ id: instance.id, status: await instance.status() })
    }

    const id = url.searchParams.get("id")
    if (id) {
      const instance = await env.GREETING_WORKFLOW.get(id)
      return Response.json({ id, status: await instance.status() })
    }

    return new Response("POST a JSON body { name } to start the workflow.", { status: 400 })
  },
}
