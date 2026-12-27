import type { ScorePoint, ScoreSet } from "@/api/stats.api"

export type ScoreKey = keyof ScoreSet

export const SCORES: { key: ScoreKey; label: string }[] = [
  { key: "score_global", label: "Global" },
  { key: "ats", label: "ATS" },
  { key: "competences", label: "Compétences" },
  { key: "experience", label: "Expérience" },
]

const STEP = 20
const TOP = 100
/** Bottom of the scale, unless a score is lower. */
const USUAL_BOTTOM = 40
const MAX_DATES = 4

export interface ChartPoint {
  /** Percentages of the drawing area, from its top left corner. */
  x: number
  y: number
  value: number
}

export interface ScoreChart {
  points: ChartPoint[]
  /** Lines of the grid. */
  marks: { value: number; y: number }[]
  line: string
  area: string
  toY: (value: number) => number
}

/** The scale is the same for the four scores: switching must not make the curve jump. */
export function buildScoreChart(data: ScorePoint[], key: ScoreKey): ScoreChart {
  const lowest = Math.min(...data.flatMap((point) => SCORES.map((score) => point[score.key])))
  const bottom = Math.min(USUAL_BOTTOM, Math.floor(lowest / STEP) * STEP)
  const toY = (value: number) => ((TOP - value) / (TOP - bottom)) * 100

  const points = data.map((point, index) => ({
    // Alone, a point sits in the middle.
    x: data.length > 1 ? (index / (data.length - 1)) * 100 : 50,
    y: toY(point[key]),
    value: point[key],
  }))
  const line = points.map(({ x, y }, index) => `${index ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ")

  return {
    points,
    marks: Array.from({ length: (TOP - bottom) / STEP + 1 }, (_, index) => {
      const value = TOP - index * STEP
      return { value, y: toY(value) }
    }),
    line,
    area: points.length > 1 ? `${line} L100 100 L0 100 Z` : "",
    toY,
  }
}

/** Which points have their date written: the first, the last, and a few between. */
export function pickDatedPoints(count: number): number[] {
  if (count <= MAX_DATES) return Array.from({ length: count }, (_, index) => index)
  return Array.from({ length: MAX_DATES }, (_, index) => Math.round((index * (count - 1)) / (MAX_DATES - 1)))
}

/** The point closest to a horizontal position, from 0 to 1. */
export function nearestPoint(position: number, count: number): number {
  return Math.min(count - 1, Math.max(0, Math.round(position * (count - 1))))
}
