import { api } from "@/lib/api"
import { userTimezone } from "@/lib/dates"

export const SETUP_QUERY_KEY = "stats-setup"
export const APPLICATION_STATS_QUERY_KEY = "stats-applications"
export const SCORE_STATS_QUERY_KEY = "stats-scores"

/** What a new user has already done. */
export interface SetupStatus {
  /** The service, its model, and the key it needs. */
  ai_configured: boolean
  has_title: boolean
  /** The welcome window was closed: it no longer opens by itself. */
  welcome_seen: boolean
  has_cv: boolean
  has_analysis: boolean
  has_application: boolean
}

export interface PeriodCount {
  /** Monday of the week or first day of the month, as "2026-12-21". */
  start: string
  count: number
}

export interface Distribution {
  /** Most frequent first. */
  items: { label: string; count: number }[]
  /** Offers without the information. */
  unknown: number
}

/** `sent`, `interviews` and `accepted` are steps reached, not current columns. */
export interface ApplicationStats {
  total: number
  sent: number
  interviews: number
  accepted: number
  waiting: number
  rejected: number
  /** The last one is the current period. */
  weekly: PeriodCount[]
  monthly: PeriodCount[]
  locations: Distribution
  platforms: Distribution
  contracts: Distribution
}

export interface ScoreSet {
  score_global: number
  ats: number
  competences: number
  experience: number
}

export interface ScorePoint extends ScoreSet {
  id: string
  analysed_at: string
  /** Unknown while the analysis is not attached to an application. */
  company_name: string | null
  job_title: string | null
}

export interface ScoreStats {
  count: number
  averages: ScoreSet | null
  trend: { first: number; recent: number } | null
  /** The latest ones, oldest first. */
  points: ScorePoint[]
}

export const fetchSetup = () => api.get<SetupStatus>("/api/stats/setup")

export const fetchApplicationStats = () =>
  api.get<ApplicationStats>(`/api/stats/applications?timezone=${encodeURIComponent(userTimezone())}`)

export const fetchScoreStats = () => api.get<ScoreStats>("/api/stats/scores")
