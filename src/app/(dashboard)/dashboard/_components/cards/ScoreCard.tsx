"use client"

import { useState } from "react"
import { TrendingUp } from "lucide-react"
import type { ScorePoint, ScoreStats } from "@/api/stats.api"
import { Segmented, SegmentedItem } from "@/components/ui/segmented"
import { formatShortDay } from "@/lib/dates"
import { counted } from "@/lib/plural"
import { useRetry } from "@/hooks/useRetry"
import { offerName } from "../../_lib/offer-name"
import { SCORES, type ScoreKey } from "../../_lib/score-chart"
import type { ScoresQuery } from "../../_types"
import { SectionCard } from "@/components/layout/SectionCard"
import { LoadError } from "@/components/layout/LoadError"
import { ScoreChart } from "../ScoreChart"

interface ScoreCardProps {
  query: ScoresQuery
  /** Global score aimed for, null without a goal. */
  target: number | null
  className?: string
}

export function ScoreCard({ query: { data, refetch, isFetching }, target, className }: ScoreCardProps) {
  const { zoneRef, retry } = useRetry<HTMLDivElement>(refetch)
  const [score, setScore] = useState<ScoreKey>("score_global")
  /** The point read, null for the last one. */
  const [reading, setReading] = useState<number | null>(null)
  const point = data && (data.points[reading ?? -1] ?? data.points.at(-1))

  return (
    <SectionCard
      icon={TrendingUp}
      title="Évolution du score"
      description={describe(data, score)}
      aside={point && <Reading point={point} score={score} />}
      className={className}
    >
      <div ref={zoneRef} tabIndex={-1} className="flex flex-1 flex-col gap-5 rounded-md outline-none">
        {!data ? (
          <LoadError title="Vos scores ne se chargent pas" onRetry={retry} isRetrying={isFetching}>
            Le reste du dashboard est à jour.
          </LoadError>
        ) : data.points.length === 0 ? (
          <p className="flex flex-1 items-center justify-center py-12 text-center text-base text-pretty text-muted-foreground">
            La courbe commence dès votre première analyse.
          </p>
        ) : (
          <>
            <Segmented<ScoreKey> aria-label="Score affiché" value={score} onValueChange={setScore}>
              {SCORES.map(({ key, label }) => <SegmentedItem key={key} value={key}>{label}</SegmentedItem>)}
            </Segmented>
            <ScoreChart
              points={data.points}
              score={score}
              target={score === "score_global" ? target : null}
              reading={reading}
              onRead={setReading}
            />
          </>
        )}
      </div>
    </SectionCard>
  )
}

function describe(data: ScoreStats | undefined, score: ScoreKey): string | undefined {
  if (!data?.averages) return undefined
  return `${data.averages[score]} de moyenne sur ${counted(data.count, "analyse")}`
}

function Reading({ point, score }: { point: ScorePoint; score: ScoreKey }) {
  return (
    <div className="flex shrink-0 items-center gap-2.5">
      <b className="font-heading text-3xl leading-none font-bold tabular-nums">{point[score]}</b>
      <span className="w-24 text-xs leading-tight text-muted-foreground max-sm:hidden">
        <span className="block truncate">{offerName(point)}</span>
        {formatShortDay(new Date(point.analysed_at))}
      </span>
    </div>
  )
}
