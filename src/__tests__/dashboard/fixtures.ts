import type { Goal } from "@/api/goal.api"
import type { ApplicationStats, ScorePoint, ScoreStats, SetupStatus } from "@/api/stats.api"
import type { User } from "@/types"

const nothing = { items: [], unknown: 0 }

export const setup: SetupStatus = {
  ai_configured: true, has_title: true, welcome_seen: true, has_cv: true, has_analysis: true, has_application: true,
}

export const applications: ApplicationStats = {
  total: 14, sent: 14, interviews: 3, accepted: 1, waiting: 7, rejected: 5,
  weekly: [1, 2, 1, 0, 4, 2, 1, 3].map((count, week) => ({
    start: ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07", "2026-12-14", "2026-12-21"][week]!,
    count,
  })),
  monthly: [{ start: "2026-10-01", count: 0 }, { start: "2026-11-01", count: 4 }, { start: "2026-12-01", count: 10 }],
  locations: { items: [{ label: "Nantes", count: 5 }, { label: "Rennes", count: 3 }], unknown: 6 },
  platforms: nothing,
  contracts: nothing,
}

export const noApplications: ApplicationStats = {
  ...applications, total: 0, sent: 0, interviews: 0, accepted: 0, waiting: 0, rejected: 0,
  weekly: applications.weekly.map((week) => ({ ...week, count: 0 })),
  monthly: applications.monthly.map((month) => ({ ...month, count: 0 })),
  locations: nothing,
}

export const point = (score: number, index = 0): ScorePoint => ({
  id: `p${index}`, analysed_at: `2026-12-${10 + index}T10:00:00Z`, company_name: `Entreprise ${index}`, job_title: null,
  score_global: score, ats: score - 10, competences: score, experience: score,
})

export const scores: ScoreStats = {
  count: 6,
  averages: { score_global: 67, ats: 57, competences: 67, experience: 67 },
  trend: { first: 59, recent: 76 },
  points: [58, 59, 60, 74, 76, 78].map(point),
}

export const noScores: ScoreStats = { count: 0, averages: null, trend: null, points: [] }

export const goal: Goal = { applications_target: 4, period: "week", score_target: 80, duration_months: 2, deadline: "2027-02-27" }

/** Signed up, and nothing set yet. */
export const user = {
  email: "camille@example.com", first_name: "Camille", last_name: "Martin", professional_title: null,
  ai_provider: null, ai_model: null, ai_base_url: null, has_ai_key: false, ai_configured: false,
} as User
