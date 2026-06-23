import js from "@eslint/js"
import tseslint from "typescript-eslint"
import prettier from "eslint-config-prettier"

// typescript-eslint provides the TS parser; without it `eslint .` silently
// skips every .ts file ("no matching configuration").
export default tseslint.config(
  { ignores: ["dist/**", "coverage/**", "node_modules/**", ".wrangler/**", "cloudflare-env.d.ts"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,
  {
    rules: { semi: ["error", "never"] },
  },
)
