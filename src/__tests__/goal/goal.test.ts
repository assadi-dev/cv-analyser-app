import { describe, expect, it } from "vitest"
import type { Goal } from "@/api/goal.api"
import { addMonths, daysBetween, formatDay, parseDay } from "@/lib/dates"
import { estimateGoal, previewDeadline } from "@/lib/goal/goal-estimate"
import { describeDeadline, describeScoreTarget, readGoalProgress } from "@/lib/goal/goal-progress"
import { goalFormSchema, goalInputSchema, readApplications, toFormValues, toGoalInput } from "@/lib/goal/goal.schema"

const today = new Date(2026, 11, 27)
const goal: Goal = { applications_target: 4, period: "week", score_target: 80, duration_months: 2, deadline: "2027-02-27" }
const form = toFormValues(goal)
const history = { goal: null, sent: 14, interviews: 3, today }
const counts = (weekly: number, monthly: number) => ({
  weekly: [{ start: "2026-12-21", count: weekly }],
  monthly: [{ start: "2026-12-01", count: monthly }],
})

describe("dates", () => {
  it("reads a day where the user is, not in UTC", () => {
    expect(parseDay("2026-12-21").getDate()).toBe(21)
    expect(parseDay("2026-12-21").getHours()).toBe(0)
  })
  it("stays inside a shorter month", () => {
    expect(formatDay(addMonths(new Date(2026, 11, 31), 2))).toBe("28 février")
    expect(formatDay(addMonths(new Date(2027, 0, 1), 1))).toBe("1er février")
  })
  it("counts days across a clock change", () => {
    expect(daysBetween(new Date(2027, 2, 27), new Date(2027, 2, 29))).toBe(2)
  })
})

describe("goal form", () => {
  it.each(["", "0", "-3", "4,5", "4.5", "1e1", "abc", "51"])("refuses %j a week", (text) => {
    expect(readApplications(text, "week")).toBeNull()
    expect(goalFormSchema.safeParse({ ...form, applications: text }).success).toBe(false)
  })
  it("allows more a month than a week", () => {
    expect(readApplications("51", "month")).toBe(51)
    expect(readApplications("201", "month")).toBeNull()
  })
  it("goes to the API and back", () => {
    expect(toGoalInput(form)).toEqual({ applications_target: 4, period: "week", score_target: 80, duration_months: 2 })
    expect(toGoalInput({ ...form, duration: "none" }).duration_months).toBeNull()
    expect(toFormValues({ ...goal, duration_months: null }).duration).toBe("none")
  })
  it("refuses what the API would refuse", () => {
    expect(goalInputSchema.safeParse({ ...toGoalInput(form), score_target: 40 }).success).toBe(false)
    expect(goalInputSchema.safeParse({ ...toGoalInput(form), duration_months: 6 }).success).toBe(false)
  })
})

describe("estimate", () => {
  it("adds up to the deadline", () => {
    const estimate = estimateGoal(form, history)
    expect(`${estimate.total} ${estimate.label}`).toBe("35 candidatures d'ici le 27 février")
    expect(estimate.note).toBe("Avec votre taux actuel, cela ferait environ 8 entretiens.")
  })
  it("counts whole months", () => {
    expect(estimateGoal({ ...form, period: "month", applications: "4" }, history).total).toBe(8)
  })
  it("promises nothing from too few applications", () => {
    expect(estimateGoal(form, { ...history, sent: 2, interviews: 1 }).note).toBe("")
  })
  it("says how a goal without a deadline renews", () => {
    expect(estimateGoal({ ...form, duration: "none" }, history).note).toContain("chaque lundi")
    expect(estimateGoal({ ...form, duration: "none", period: "month" }, history).note).toContain("le 1er de chaque mois")
  })
  it("waits for a possible number", () => {
    expect(estimateGoal({ ...form, applications: "" }, history).total).toBeNull()
  })
  it("keeps the current deadline until its duration changes or it has passed", () => {
    const current = { ...goal, deadline: "2027-01-15" }
    expect(formatDay(previewDeadline("2", current, today)!)).toBe("15 janvier")
    expect(formatDay(previewDeadline("1", current, today)!)).toBe("27 janvier")
    expect(formatDay(previewDeadline("2", { ...goal, deadline: "2026-12-26" }, today)!)).toBe("27 février")
  })
})

describe("progress", () => {
  it("counts the week or the month", () => {
    expect(readGoalProgress(goal, counts(3, 10))).toMatchObject({ title: "Cette semaine", done: 3, isReached: false, ratio: 0.75 })
    expect(readGoalProgress({ ...goal, period: "month" }, counts(3, 10))).toMatchObject({ title: "Objectif tenu", done: 10, ratio: 1 })
  })
  it("tells an unknown score from a low one", () => {
    expect(describeScoreTarget(80, null)).toBe("Score visé : 80")
    expect(describeScoreTarget(80, 78)).toBe("Dernière analyse à 78, encore 2 points.")
    expect(describeScoreTarget(80, 79)).toBe("Dernière analyse à 79, encore 1 point.")
    expect(describeScoreTarget(80, 80)).toBe("Atteint avec votre dernière analyse, à 80.")
  })
  it("tells a deadline that has passed", () => {
    expect(describeDeadline("2026-12-27", today)).toBe("Échéance : 27 décembre")
    expect(describeDeadline("2026-12-26", today)).toBe("Échéance passée le 26 décembre")
    expect(describeDeadline(null, today)).toBe("Sans échéance")
  })
})
