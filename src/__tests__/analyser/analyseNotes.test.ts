import { describe, it, expect } from "vitest"
import { buildAnalyseNotes } from "../../app/(dashboard)/analyser/_lib/analyse-notes"
import type { Analyse } from "@/types"

const result = (overrides: Partial<Analyse> = {}): Analyse => ({
  score_global: 70,
  score_ats: 32,
  score_competences: 90,
  score_experience: 78,
  keywords_found: ["code"],
  keywords_missing: ["accessibilite", "agents"],
  recommandations: [
    { type: "warning", title: "ATS score critique", description: "Intégrez les mots-clés.", impact: "high" },
    { type: "success", title: "Stack alignée", description: "Gardez-la visible.", impact: "low" },
  ],
  id: "analyse-1",
  ...overrides,
})

describe("buildAnalyseNotes", () => {
  it("writes the scores, the missing keywords and every recommendation", () => {
    expect(buildAnalyseNotes(result())).toBe(
      [
        "Analyse IA — score global : 70/100",
        "ATS 32 · Compétences 90 · Expérience 78",
        "",
        "Mots-clés manquants : accessibilite, agents",
        "",
        "Recommandations :",
        "• ATS score critique — Intégrez les mots-clés.",
        "• Stack alignée — Gardez-la visible.",
      ].join("\n")
    )
  })

  it("leaves the Markdown marks out of the notes, which are plain text", () => {
    const description = "Aucun des **mots-clés** : *LangChain, tests*. Écrivez *« un **agent** en `Python` »*."
    const notes = buildAnalyseNotes(result({ recommandations: [{ type: "info", title: "**ATS**", description, impact: "low" }] }))

    expect(notes).toContain("• ATS — Aucun des mots-clés : LangChain, tests. Écrivez « un agent en Python ».")
  })

  it("sums up a long keyword list instead of printing it all", () => {
    const keywords = Array.from({ length: 20 }, (_, i) => `kw${i}`)

    const notes = buildAnalyseNotes(result({ keywords_missing: keywords }))

    expect(notes).toContain("kw14")
    expect(notes).not.toContain("kw15")
    expect(notes).toContain("(+5 autres)")
  })

  it("leaves out the sections that have nothing in them", () => {
    const notes = buildAnalyseNotes(result({ keywords_missing: [], recommandations: [] }))

    expect(notes).toBe(
      "Analyse IA — score global : 70/100\nATS 32 · Compétences 90 · Expérience 78"
    )
  })
})
