import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

const SOURCE = join(process.cwd(), "src")

describe("watch() of react-hook-form", () => {
  // The React compiler, absent from these tests, keeps the first result of watch()
  // unless useForm() is called in the same component: the screen stops following the form.
  it("is only read next to its useForm(); elsewhere, useWatch() is", () => {
    const wrong = readdirSync(SOURCE, { recursive: true, encoding: "utf8" })
      .filter((path) => /\.tsx?$/.test(path) && !path.startsWith("__tests__"))
      .filter((path) => {
        const code = readFileSync(join(SOURCE, path), "utf8")
        return /=.*\bwatch\(|: (form\.)?watch\(|\{(form\.)?watch\(/.test(code) && !/\buseForm(<.*>)?\(/.test(code)
      })
    // Known, to be rewritten with the candidatures page.
    expect(wrong).toEqual(["app/(dashboard)/candidatures/_components/forms/CandidatureForm/ContactsSection.tsx"])
  })
})
