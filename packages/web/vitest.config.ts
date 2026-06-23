import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"
import path from "path"

// @vitejs/plugin-react gives component tests the automatic JSX runtime.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@app/core": path.resolve(__dirname, "../core/src"),
    },
  },
  test: {
    globals: true,
    environment: "happy-dom",
    setupFiles: ["./src/test-setup.ts"],
    include: ["**/*.test.ts", "**/*.test.tsx"],
    exclude: ["node_modules", ".next", ".open-next", "dist"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov", "json-summary"],
      reportsDirectory: "./coverage",
      thresholds: {
        lines: 90,
        functions: 90,
        branches: 85,
        statements: 90,
      },
      exclude: [
        "node_modules/**",
        ".next/**",
        ".open-next/**",
        "**/*.d.ts",
        "**/*.config.*",
        "**/*.stories.tsx",
        "src/test-setup.ts",
        // Server Components / routes need the Cloudflare runtime context and
        // are exercised by integration tests rather than unit coverage.
        "src/app/**/layout.tsx",
        "src/app/**/page.tsx",
        // Server actions are thin Cloudflare-runtime wiring over tested core
        // functions; exercised by integration tests, not unit coverage.
        "src/app/**/actions.ts",
        "src/app/api/**",
        // Thin runtime wiring: getCloudflareContext() binding access.
        "src/lib/db.ts",
        // next-themes wrapper — third-party glue, like the vendored ui/ below.
        "src/components/theme-provider.tsx",
        // Vendored shadcn primitives — upstream code, not ours to unit-test.
        "src/components/ui/**",
      ],
    },
  },
})
