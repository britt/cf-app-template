import { defineConfig } from "vitest/config"
import path from "path"

export default defineConfig({
  resolve: {
    alias: {
      "@app/core": path.resolve(__dirname, "../core/src"),
    },
  },
  test: {
    globals: true,
    environment: "node",
    include: ["**/*.test.ts"],
    exclude: ["node_modules", "dist", "coverage"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov", "json-summary"],
      reportsDirectory: "./coverage",
      thresholds: { lines: 90, functions: 90, branches: 85, statements: 90 },
      exclude: [
        "node_modules/**",
        "**/*.d.ts",
        "**/*.config.*",
        // Worker entry + WorkflowEntrypoint wiring needs the Workers runtime
        // (cloudflare:workers); exercised by integration, not unit coverage.
        "src/index.ts",
      ],
    },
  },
})
