import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { APP_VERSION } from "@/lib/version"

describe("APP_VERSION", () => {
  it("is the version of package.json, in semantic form", () => {
    const pkg = JSON.parse(readFileSync("package.json", "utf8")) as { version: string }

    expect(APP_VERSION).toBe(pkg.version)
    expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d+$/)
  })
})
