import { describe, it, expect } from "vitest"
import { summarizeModels } from "../../app/(dashboard)/parametres/_lib/summarize-models"

describe("summarizeModels", () => {
  it("lists every model when there are few", () => {
    expect(summarizeModels(["a", "b", "c"])).toBe("a · b · c")
  })

  it("cuts a long list and says how many are hidden", () => {
    const models = Array.from({ length: 450 }, (_, i) => `m${i}`)

    expect(summarizeModels(models, 3)).toBe("m0 · m1 · m2 · +447 autres")
  })

  it("does not announce hidden models when the list fits exactly", () => {
    expect(summarizeModels(["a", "b"], 2)).toBe("a · b")
  })

  it("is empty for an empty list", () => {
    expect(summarizeModels([])).toBe("")
  })
})
