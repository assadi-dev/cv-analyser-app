// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const ROOT = path.resolve(__dirname, "../../..")
/** Set by Node or Next.js themselves: nobody writes them in a file. */
const FROM_THE_TOOLS = ["NODE_ENV", "NEXT_PHASE"]

const sources = [
  "drizzle.config.ts",
  "next.config.ts",
  ...readdirSync(path.join(ROOT, "src"), { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file) && !file.startsWith("__tests__"))
    .map((file) => path.join("src", file)),
  // Read by the tests of the renewal lock only.
  "src/__tests__/api-session/store.test.ts",
]

describe(".env.local.example", () => {
  it("names every variable the code reads, and nothing else", () => {
    const read = sources.flatMap((file) =>
      [...readFileSync(path.join(ROOT, file), "utf8").matchAll(/process\.env\.([A-Z0-9_]+)/g)].map((match) => match[1]!),
    )
    // Optional ones are written commented out: "# NAME=value".
    const named = [...readFileSync(path.join(ROOT, ".env.local.example"), "utf8").matchAll(/^(?:# )?([A-Z][A-Z0-9_]+)=/gm)].map((match) => match[1]!)

    expect(named.sort()).toEqual([...new Set(read)].filter((name) => !FROM_THE_TOOLS.includes(name)).sort())
  })
})
