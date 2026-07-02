import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["**/*.test.js"],
    exclude: ["node_modules", "coverage"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov", "json-summary"],
      reportsDirectory: "./coverage",
      thresholds: { lines: 90, functions: 90, branches: 85, statements: 90 },
      exclude: [
        "node_modules/**",
        "**/*.config.*",
        // Thin CLI wiring (argv parsing, network download, filesystem, child_process);
        // exercised by manual verification, not unit coverage.
        "src/cli.js",
      ],
    },
  },
})
