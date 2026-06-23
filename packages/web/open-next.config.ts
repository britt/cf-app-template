import { defineCloudflareConfig } from "@opennextjs/cloudflare"

// Default configuration. Add an incremental cache (KV/R2) override here when
// the app starts using ISR / cached data. See https://opennext.js.org/cloudflare
export default defineCloudflareConfig({})
