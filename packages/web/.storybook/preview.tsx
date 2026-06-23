import type { Preview } from "@storybook/nextjs-vite"
import { withThemeByClassName } from "@storybook/addon-themes"
import * as React from "react"
// The app's Tailwind v4 layer: theme tokens (:root / .dark) and the base
// `body { bg-background text-foreground }` rule. Importing it here is what makes
// every component render with the real design tokens.
import "../src/app/globals.css"

// The app loads Inter / JetBrains Mono via next/font and exposes them as CSS
// variables. Map the same variables to plain font-family fallbacks so the
// catalog needs no font network fetch.
const fontVars: React.CSSProperties = {
  "--font-sans": "'Inter', system-ui, sans-serif",
  "--font-mono": "'JetBrains Mono', ui-monospace, monospace",
} as React.CSSProperties

const preview: Preview = {
  parameters: {
    layout: "centered",
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  decorators: [
    // Toolbar switch (☀/🌙). `.dark` is the class globals.css keys off of, and
    // matches next-themes' `attribute="class"` output.
    withThemeByClassName({
      themes: { light: "", dark: "dark" },
      defaultTheme: "light",
    }),
    (Story) => (
      <div style={fontVars} className="font-sans text-foreground">
        <Story />
      </div>
    ),
  ],
}

export default preview
