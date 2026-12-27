"use client"

import { useId, type KeyboardEvent, type PointerEvent } from "react"
import type { ScorePoint } from "@/api/stats.api"
import { formatDay, formatShortDay } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { buildScoreChart, nearestPoint, pickDatedPoints, SCORES, type ScoreKey } from "../_lib/score-chart"
import { offerName } from "../_lib/offer-name"

interface ScoreChartProps {
  points: ScorePoint[]
  score: ScoreKey
  target: number | null
  /** The point read with the mouse, the finger or the arrows; null for none. */
  reading: number | null
  onRead: (index: number | null) => void
}

const percent = (value: number) => `${value}%`

export function ScoreChart({ points, score, target, reading, onRead }: ScoreChartProps) {
  const gradientId = useId()
  const chart = buildScoreChart(points, score)
  const last = points.length - 1
  const index = Math.min(reading ?? last, last)
  const current = points[index]
  const place = chart.points[index]
  const label = SCORES.find(({ key }) => key === score)?.label
  if (!current || !place) return null

  function handleKey(event: KeyboardEvent) {
    const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: last }[event.key]
    if (next === undefined) return
    event.preventDefault()
    onRead(Math.min(last, Math.max(0, next)))
  }

  function handlePointer(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect()
    onRead(nearestPoint((event.clientX - left) / width, points.length))
  }

  return (
    <div>
      <div
        // Each value is read out as the arrows move, as on a slider.
        role="slider"
        tabIndex={0}
        aria-label={`Score ${label} par analyse`}
        aria-valuemin={1}
        aria-valuemax={points.length}
        aria-valuenow={index + 1}
        aria-valuetext={`${offerName(current)}, ${formatDay(new Date(current.analysed_at))} : ${place.value} sur 100`}
        onKeyDown={handleKey}
        onBlur={() => onRead(null)}
        className="h-56 rounded-md pt-2 pr-2 pl-8 text-xs text-muted-foreground md:h-64"
      >
        <div
          className="relative h-full touch-pan-y"
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          // A finger leaves as soon as it is lifted: the value stays until a touch elsewhere.
          onPointerLeave={(event) => event.pointerType === "mouse" && onRead(null)}
        >
          {chart.marks.map(({ value, y }) => (
            <span key={value} className="absolute right-0 -left-8 flex h-0 items-center gap-2" style={{ top: percent(y) }}>
              <span className="w-6 text-right tabular-nums">{value}</span>
              <span className="h-px flex-1 bg-border" />
            </span>
          ))}

          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity=".35" />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity=".03" />
              </linearGradient>
            </defs>
            <path d={chart.area} fill={`url(#${gradientId})`} />
            <path d={chart.line} fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>

          {target !== null && (
            <span className="absolute inset-x-0 border-t border-dashed border-foreground/50" style={{ top: percent(chart.toY(target)) }}>
              <span className="absolute bottom-1 left-0 rounded bg-card/90 px-1 text-foreground">Objectif {target}</span>
            </span>
          )}

          <span
            className="pointer-events-none absolute size-2.5 -translate-1/2 rounded-full bg-primary ring-2 ring-card"
            style={{ left: percent(place.x), top: percent(place.y) }}
          />
          {reading !== null && (
            <>
              <span className="pointer-events-none absolute inset-y-0 w-px bg-border" style={{ left: percent(place.x) }} />
              <div
                className={cn(
                  "pointer-events-none absolute z-10 flex w-max max-w-44 min-w-32 flex-col gap-1.5 rounded-lg border bg-popover px-2.5 py-1.5 text-popover-foreground shadow-lg",
                  place.x > 50 ? "-translate-x-[calc(100%+12px)]" : "translate-x-3",
                )}
                style={{ left: percent(place.x), top: percent(Math.min(70, Math.max(0, place.y - 8))) }}
              >
                <span className="truncate font-bold">{offerName(current)}</span>
                <span className="flex items-center gap-2">
                  <span className="size-2.5 rounded-[2px] bg-primary" />
                  <span className="text-muted-foreground">{formatShortDay(new Date(current.analysed_at))}</span>
                  <b className="ml-auto tabular-nums">{place.value}</b>
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      <div aria-hidden="true" className="relative mt-3 mr-2 ml-8 h-4 text-xs text-muted-foreground">
        {pickDatedPoints(points.length).map((dated) => {
          const { x } = chart.points[dated]!
          return (
            <span
              key={dated}
              className={cn("absolute whitespace-nowrap", x === 100 ? "-translate-x-full" : x > 0 && "-translate-x-1/2")}
              style={{ left: percent(x) }}
            >
              {formatShortDay(new Date(points[dated]!.analysed_at))}
            </span>
          )
        })}
      </div>
    </div>
  )
}
