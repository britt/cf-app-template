import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare"

// Makes Cloudflare bindings (D1, KV, etc.) available via getCloudflareContext()
// during `next dev`, so local dev matches the Workers runtime.
if (process.env.NODE_ENV === "development") {
  initOpenNextCloudflareForDev()
}

/** @type {import('next').NextConfig} */
const nextConfig = {}

export default nextConfig
