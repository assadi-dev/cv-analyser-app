import nextVitals from "eslint-config-next/core-web-vitals"
import nextTypescript from "eslint-config-next/typescript"
import { defineConfig, globalIgnores } from "eslint/config"

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  // "audit" and "backlog" hold reports and mock-ups, not the application.
  globalIgnores([".next/**", "next-env.d.ts", "coverage/**", "audit/**", "backlog/**", "src/db/migrations/**"]),
  {
    rules: {
      // A name starting with "_" is taken out of an object on purpose.
      "@typescript-eslint/no-unused-vars": ["warn", { varsIgnorePattern: "^_", argsIgnorePattern: "^_", ignoreRestSiblings: true }],
    },
  },
])
