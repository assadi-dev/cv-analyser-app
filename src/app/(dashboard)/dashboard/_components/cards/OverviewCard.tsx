import type { ReactNode } from "react"
import { Gauge, MessagesSquare, Send, type LucideIcon } from "lucide-react"
import type { ApplicationStats } from "@/api/stats.api"
import CountUp from "@/components/motion/CountUp"
import { Card } from "@/components/ui/Card"
import { ScoreValue } from "@/components/ui/score-value"
import { sentThisPeriod } from "@/lib/goal/goal-progress"
import { cn } from "@/lib/utils"
import { lastScore } from "../../_lib/goal-context"
import { describeInterviewRate, describeOverview, describeSentThisWeek } from "../../_lib/overview"
import type { GoalQuery, ScoresQuery } from "../../_types"
import { GoalSection } from "./GoalSection"

interface OverviewCardProps {
  applications: ApplicationStats
  scores: ScoresQuery
  goal: GoalQuery
  className?: string
}

/** How it is going, in one sentence and three figures, with the goal beside. */
export function OverviewCard({ applications, scores, goal, className }: OverviewCardProps) {
  const overview = describeOverview(applications, scores.data ?? null)

  return (
    <Card padding="sm" className={cn("grid gap-6 md:p-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-8", className)}>
      <div className="flex min-w-0 flex-col justify-between gap-6">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-3xl leading-tight font-bold md:text-4xl">{overview.title}</h1>
          <p className="max-w-[60ch] text-pretty text-muted-foreground">{overview.text}</p>
        </div>
        <dl className="grid grid-cols-3 gap-2 text-sm sm:gap-3">
          <Figure icon={Send} label="Envoyées" note={describeSentThisWeek(sentThisPeriod(applications, "week"))}>
            <CountUp value={applications.sent} />
          </Figure>
          <Figure icon={MessagesSquare} label="Entretiens" note={describeInterviewRate(applications.sent, applications.interviews)}>
            <CountUp value={applications.interviews} />
          </Figure>
          <AverageScore scores={scores} />
        </dl>
      </div>
      <GoalSection applications={applications} scores={scores.data} query={goal} />
    </Card>
  )
}

function AverageScore({ scores: { data } }: { scores: ScoresQuery }) {
  const average = data?.averages?.score_global
  if (average !== undefined) {
    return (
      <Figure icon={Gauge} label="Score moyen" note={`${lastScore(data)} à la dernière analyse`}>
        <ScoreValue score={<CountUp value={average} />} />
      </Figure>
    )
  }
  // A dash, never 0: not known is not bad.
  return (
    <Figure
      icon={Gauge}
      label="Score moyen"
      unit={data ? "pas encore" : "indisponible"}
      note={data ? "Dès votre première analyse" : "Vos scores ne se chargent pas"}
    >
      –
    </Figure>
  )
}

interface FigureProps {
  icon: LucideIcon
  label: string
  unit?: string
  note: string
  children: ReactNode
}

function Figure({ icon: Icon, label, unit, note, children }: FigureProps) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-1.5 rounded-xl border p-3 sm:gap-3 sm:p-4">
      <dt className="flex items-center gap-2">
        <Icon className="size-4.5 shrink-0 text-primary max-sm:hidden" aria-hidden="true" />
        {label}
      </dt>
      <dd className="flex flex-wrap items-baseline gap-x-1.5">
        <b className="font-heading text-3xl leading-none font-bold tabular-nums max-[360px]:text-2xl sm:text-5xl">{children}</b>
        {unit && <span className="text-muted-foreground max-sm:sr-only">{unit}</span>}
      </dd>
      <dd className="text-muted-foreground max-sm:hidden">{note}</dd>
    </div>
  )
}
