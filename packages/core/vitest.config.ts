import { defineConfig } from "vitest/config"

export default defineConfig({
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
      exclude: ["node_modules/**", "**/*.d.ts", "**/*.config.*", "src/index.ts"],
    },
  },
})
