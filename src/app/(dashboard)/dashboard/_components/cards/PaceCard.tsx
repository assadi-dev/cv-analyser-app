import { CalendarCheck } from "lucide-react"
import type { Goal } from "@/api/goal.api"
import type { ApplicationStats } from "@/api/stats.api"
import { buildPace } from "../../_lib/pace"
import { SectionCard } from "@/components/layout/SectionCard"

interface PaceCardProps {
  stats: ApplicationStats
  goal: Goal | null
  className?: string
}

const percent = (ratio: number) => `${ratio * 100}%`

/** Applications sent week by week, or month by month. */
export function PaceCard({ stats, goal, className }: PaceCardProps) {
  const { description, bars, goalHeight } = buildPace(stats, goal)

  return (
    <SectionCard icon={CalendarCheck} title="Rythme" description={description} className={className}>
      <div className="relative flex min-h-44 flex-1 flex-col">
        {/* Under the bars: it must not cross out a figure. */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 bottom-9 sm:bottom-6">
          {goalHeight !== null && (
            <span className="absolute inset-x-0 border-t border-dashed border-foreground/50" style={{ bottom: percent(goalHeight) }}>
              <span className="absolute right-0 bottom-0.5 text-xs">Objectif {goal?.applications_target}</span>
            </span>
          )}
        </div>
        <ol className="relative grid flex-1 auto-cols-fr grid-flow-col gap-1 px-1 text-xs sm:gap-3">
          {bars.map(({ start, label, spoken, count, height }) => (
            <li key={start} className="flex min-w-0 flex-col">
              <span className="sr-only">{spoken}</span>
              <span aria-hidden="true" className="relative flex-1 before:absolute before:inset-x-[-0.375rem] before:bottom-0 before:border-b">
                <span
                  className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-9 transition-[height] duration-ample ease-douce"
                  style={{ height: percent(height) }}
                >
                  {/* Apart, so that the figure does not stretch with the bar. */}
                  <span className="absolute inset-0 origin-bottom animate-pousse-y rounded-t-md bg-primary" />
                  <b className="absolute inset-x-0 bottom-full pb-1 text-center tabular-nums">{count}</b>
                </span>
              </span>
              <span aria-hidden="true" className="mx-auto h-9 w-min pt-2 text-center leading-tight text-muted-foreground sm:h-6 sm:w-auto sm:whitespace-nowrap">
                {label}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </SectionCard>
  )
}
