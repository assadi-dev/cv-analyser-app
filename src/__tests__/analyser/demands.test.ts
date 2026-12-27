import { describe, it, expect } from "vitest"

import { buildDemands, demandNamedIn, nextDemand, summarizeDemands } from "../../app/(dashboard)/analyser/_lib/demands"
import { indexWords, labelWords } from "../../app/(dashboard)/analyser/_lib/offer-words"
import { analyse } from "./analyses"

describe("indexWords", () => {
  it("groups the spellings of a word, and keeps the most frequent", () => {
    const words = indexWords("Développement. développement, Développement ; Node.js. C++ et C#")

    expect(words.get("developpement")).toEqual({ label: "Développement", count: 3 })
    expect([...words.keys()]).toEqual(["developpement", "node.js", "c++", "et", "c#"])
  })
})

describe("labelWords", () => {
  it("writes the API's words as the offer does, else with a capital", () => {
    expect(labelWords(["securite", "docker"], "La Sécurité avant tout")).toEqual(["Sécurité", "Docker"])
  })
})

describe("buildDemands", () => {
  it("puts what is left to do first, then what the offer repeats most", () => {
    const demands = buildDemands(analyse, {})

    expect(demands.map(({ label, state, mentions }) => [label, state, mentions])).toEqual([
      ["Airflow", "todo", 2],
      ["Kubernetes", "todo", 1],
      ["Python", "covered", 2],
      ["Tests", "covered", 1],
    ])
  })

  it("gives the recommendation that names the word, else a sentence that claims nothing", () => {
    const [airflow, kubernetes] = buildDemands(analyse, {})

    expect(airflow?.advice.title).toBe("Précisez l'orchestration")
    expect(kubernetes?.advice.text).toContain("L'offre cite Kubernetes, votre CV non.")
  })

  it("follows what the user answered", () => {
    const states = buildDemands(analyse, { airflow: "added", kubernetes: "skipped" }).map(({ state }) => state)

    expect(states).toEqual(["added", "skipped", "covered", "covered"])
  })
})

describe("summarizeDemands", () => {
  const summary = (answers: Parameters<typeof buildDemands>[1]) => summarizeDemands(buildDemands(analyse, answers))

  it.each([
    [{}, "2 demandes sur 4 couvertes", "Encore 2 à ajouter à votre CV.", false],
    [{ airflow: "added" }, "3 demandes sur 4 couvertes", "Plus qu'une à ajouter à votre CV.", false],
    [{ airflow: "added", kubernetes: "added" }, "Tout est couvert", "Relancez l'analyse avec le CV corrigé pour mettre à jour le score.", true],
    [{ airflow: "added", kubernetes: "skipped" }, "C'est tout prêt", "Relancez l'analyse avec le CV corrigé pour mettre à jour le score.", true],
    [{ airflow: "skipped", kubernetes: "skipped" }, "C'est tout prêt", "Il ne reste rien à traiter pour cette offre.", false],
  ] as const)("words %o", (answers, title, subtitle, isReady) => {
    expect(summary(answers)).toMatchObject({ title, subtitle, isReady })
  })

  it("says nothing false of an analysis without any demand", () => {
    expect(summarizeDemands([]).title).toBe("Votre analyse")
  })
})

describe("nextDemand", () => {
  it("goes round to what is left before this one, and stops when nothing is", () => {
    const demands = buildDemands(analyse, {})

    expect(nextDemand(demands, "airflow")?.id).toBe("kubernetes")
    expect(nextDemand(demands, "kubernetes")?.id).toBe("airflow")
    expect(nextDemand(buildDemands(analyse, { airflow: "added" }), "kubernetes")).toBeUndefined()
  })
})

describe("demandNamedIn", () => {
  it("finds the demand a question names, whatever its accents and capitals", () => {
    const demands = buildDemands(analyse, {})

    expect(demandNamedIn("Écrire une ligne pour AIRFLOW", demands)?.id).toBe("airflow")
    expect(demandNamedIn("Mes points forts ?", demands)).toBeUndefined()
  })
})
