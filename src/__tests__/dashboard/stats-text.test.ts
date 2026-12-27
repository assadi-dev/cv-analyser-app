import { describe, expect, it } from "vitest"
import { describeDistribution } from "@/app/(dashboard)/dashboard/_lib/distribution"
import { describeInterviewRate, describeOverview, percent } from "@/app/(dashboard)/dashboard/_lib/overview"
import { buildPace } from "@/app/(dashboard)/dashboard/_lib/pace"
import { buildScoreChart, nearestPoint, pickDatedPoints } from "@/app/(dashboard)/dashboard/_lib/score-chart"
import { applications, goal, noApplications, noScores, point, scores } from "./fixtures"

describe("overview", () => {
  it.each([[59, 76, "Vos scores progressent"], [76, 59, "Vos scores baissent"], [70, 72, "Vos scores sont stables"]])(
    "from %i to %i: %s",
    (first, recent, title) => {
      expect(describeOverview(applications, { ...scores, trend: { first, recent } }).title).toBe(title)
    },
  )
  it("falls back on the applications when the scores are missing", () => {
    expect(describeOverview(applications, null)).toEqual({ title: "14 candidatures envoyées", text: "Trois ont mené à un entretien." })
    expect(describeOverview({ ...applications, interviews: 1 }, null).text).toBe("Une a mené à un entretien.")
    expect(describeOverview({ ...applications, interviews: 12 }, null).text).toBe("12 ont mené à un entretien.")
  })
  it("has something to say before the first sending", () => {
    expect(describeOverview({ ...noApplications, total: 2 }, noScores).title).toBe("2 offres en préparation")
    expect(describeOverview(noApplications, { ...noScores, count: 1 }).title).toBe("1 offre analysée")
  })
  it("puts the rate of interviews in words", () => {
    expect(describeInterviewRate(14, 3)).toBe("Une candidature sur cinq")
    expect(describeInterviewRate(3, 2)).toBe("67\u00a0% des candidatures")
    expect(describeInterviewRate(14, 0)).toBe("Pas encore")
    expect(percent(0, 0)).toBe("–")
  })
})

describe("pace", () => {
  it("follows the period of the goal", () => {
    expect(buildPace(applications, goal)).toMatchObject({ description: "Objectif atteint 1 semaine sur 8.", goalHeight: 0.8 })
    const monthly = buildPace(applications, { ...goal, period: "month" })
    expect(monthly.bars.map(({ label }) => label)).toEqual(["octobre", "novembre", "décembre"])
    expect(monthly.description).toBe("Objectif atteint 2 mois sur 3.")
  })
  it("never lets a bar or the goal leave the chart", () => {
    const pace = buildPace(applications, { ...goal, applications_target: 50 })
    expect(pace.goalHeight).toBeLessThan(1)
    expect(Math.max(...buildPace({ ...applications, weekly: [{ start: "2026-12-21", count: 40 }] }, null).bars.map(({ height }) => height))).toBeLessThan(1)
  })
  it("sums up without a goal", () => {
    expect(buildPace(applications, null)).toMatchObject({ description: "14 candidatures envoyées en 8 semaines.", goalHeight: null })
  })
})

describe("distribution", () => {
  const words = { noun: "lieu", nouns: "lieux", article: "un" as const }
  const items = (...counts: number[]) => counts.map((count, index) => ({ label: `L${index}`, count }))

  it("names the first one, unless it is tied", () => {
    expect(describeDistribution({ items: items(5, 3), unknown: 6 }, words).description).toBe("L0 en tête, 5 offres sur 14.")
    expect(describeDistribution({ items: items(3, 3), unknown: 0 }, words).description).toBe("6 offres renseignées sur 6.")
  })
  it("counts what it does not show", () => {
    const view = describeDistribution({ items: items(5, 4, 3, 2, 1, 1, 1), unknown: 1 }, words)
    expect(view.rows).toHaveLength(5)
    expect(view.footer).toBe("2 autres lieux. 1 offre sans lieu.")
  })
  it("does not claim anything when nothing is known", () => {
    expect(describeDistribution({ items: items(0, 0), unknown: 0 }, words)).toEqual({
      description: "Aucune offre suivie pour le moment.", rows: [], footer: "",
    })
    expect(describeDistribution({ items: [], unknown: 2 }, { noun: "plateforme", nouns: "plateformes", article: "une" })).toMatchObject({
      description: "Aucune plateforme renseignée pour le moment.", footer: "2 offres sans plateforme.",
    })
  })
})

describe("score chart", () => {
  it("lowers the scale for a low score, whichever is shown", () => {
    expect(buildScoreChart(scores.points, "score_global").marks.map(({ value }) => value)).toEqual([100, 80, 60, 40])
    // 35 overall, 25 for ATS
    expect(buildScoreChart([point(35)], "score_global").marks.at(-1)?.value).toBe(20)
  })
  it("stays drawable with a single analysis", () => {
    expect(buildScoreChart([point(78)], "score_global")).toMatchObject({ points: [{ x: 50, value: 78 }], area: "" })
  })
  it("finds the closest point and picks the dates", () => {
    expect([nearestPoint(-1, 12), nearestPoint(0.5, 12), nearestPoint(2, 12), nearestPoint(0.7, 1)]).toEqual([0, 6, 11, 0])
    expect(pickDatedPoints(12)).toEqual([0, 4, 7, 11])
    expect(pickDatedPoints(2)).toEqual([0, 1])
  })
})
