import type { StorybookConfig } from "@storybook/nextjs-vite"
import path from "node:path"
import { fileURLToPath } from "node:url"

const dirname = path.dirname(fileURLToPath(import.meta.url))

const config: StorybookConfig = {
  // Co-located: every *.stories.tsx next to the component it documents.
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-themes"],
  framework: {
    name: "@storybook/nextjs-vite",
    options: {},
  },
  viteFinal: async (viteConfig) => {
    // Mirror the tsconfig path aliases (the nextjs-vite builder does not read
    // tsconfig `paths`), so stories can import `@/...` and `@app/core`.
    viteConfig.resolve = viteConfig.resolve ?? {}
    viteConfig.resolve.alias = {
      ...viteConfig.resolve.alias,
      "@": path.resolve(dirname, "../src"),
      "@app/core": path.resolve(dirname, "../../core/src"),
    }
    return viteConfig
  },
}

export default config
