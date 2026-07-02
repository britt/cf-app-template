import js from "@eslint/js"
import prettier from "eslint-config-prettier"

export default [
  { ignores: ["coverage/**", "node_modules/**"] },
  js.configs.recommended,
  prettier,
  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        process: "readonly",
        console: "readonly",
      },
    },
    rules: { semi: ["error", "never"] },
  },
]
