import { Fragment, useId } from "react"
import { CalendarCheck, ChevronRight, MessagesSquare, Send, TrendingUp, Trophy } from "lucide-react"
import { percent } from "@/app/(dashboard)/dashboard/_lib/overview"
import { EXAMPLE } from "../../../_lib/example"
import { curveAt, EASE, progress, sceneTime, scoreToY } from "../../../_lib/example-timeline"
import { ExampleScore } from "../ExampleScore"
import { FilmBar } from "../FilmBar"
import { FilmPanel } from "../FilmPanel"
import { SceneLayer, type SceneProps } from "../SceneLayer"

const { scores, scoreTarget, weeks, weekTarget, sent, interviews, accepted } = EXAMPLE.dashboard

const FUNNEL = [
  { icon: Send, label: "Envoyées", count: sent, rate: null },
  { icon: MessagesSquare, label: "Entretiens", count: interviews, rate: percent(interviews, sent) },
  { icon: Trophy, label: "Acceptées", count: accepted, rate: percent(accepted, interviews) },
]

export function DashboardScene({ time }: SceneProps) {
  const gradientId = useId()
  const elapsed = sceneTime(time, "dashboard")
  const curve = curveAt(progress(elapsed, 0.6, 1.8, EASE.inOut), scores)
  const ratesOpacity = progress(elapsed, 1.6, 2.0)

  return (
    <SceneLayer id="dashboard" time={time} className="gap-3 px-6 pb-6">
      <p className="-mb-1 font-heading text-2xl leading-snug font-bold">Vos scores progressent</p>
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 @min-[30rem]:grid-cols-2">
        <FilmPanel
          icon={TrendingUp}
          title="Évolution du score"
          aside={<ExampleScore anchor="score-dashboard" className="invisible -mr-[0.86em] text-[1.75rem] leading-none">{EXAMPLE.score}</ExampleScore>}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity=".35" />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity=".03" />
              </linearGradient>
            </defs>
            <path d={curve.area} fill={`url(#${gradientId})`} />
            <path d={curve.line} fill="none" className="stroke-primary" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="absolute inset-x-0 border-t border-dashed border-foreground/50" style={{ top: `${scoreToY(scoreTarget)}%` }}>
            <span className="absolute bottom-0.5 left-0 text-xs">Objectif {scoreTarget}</span>
          </span>
          <span
            className="absolute size-2.5 -translate-1/2 rounded-full bg-primary ring-2 ring-card"
            style={{ left: `${curve.tip.x}%`, top: `${curve.tip.y}%` }}
          />
        </FilmPanel>
        <FilmPanel icon={CalendarCheck} title="Rythme">
          <span className="absolute inset-x-0 top-[28%] border-t border-dashed border-foreground/50">
            <span className="absolute bottom-0.5 left-0 text-xs">Objectif {weekTarget}</span>
          </span>
          <div className="absolute inset-x-0 top-[28%] bottom-0 flex items-end gap-2">
            {weeks.map((count, index) => {
              const grown = progress(elapsed, 0.7 + index * 0.07, 1.3 + index * 0.07)
              return (
                <span key={index} className="relative flex-1 rounded-t-[5px] bg-primary" style={{ height: `${(count / weekTarget) * 100 * grown}%` }}>
                  <b className="absolute inset-x-0 bottom-full text-center text-xs tabular-nums" style={{ opacity: grown }}>{count}</b>
                </span>
              )
            })}
          </div>
        </FilmPanel>
      </div>
      <div className="flex items-center gap-3 rounded-xl border px-3.5 py-3 text-sm">
        {FUNNEL.map(({ icon: Icon, label, count, rate }, index) => {
          const grown = progress(elapsed, 1.2 + index * 0.25, 1.9 + index * 0.25)
          return (
            <Fragment key={label}>
              {rate && (
                <span className="hidden translate-y-2 items-center gap-0.5 @min-[35rem]:flex" style={{ opacity: ratesOpacity }}>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold whitespace-nowrap text-secondary-foreground">{rate}</span>
                  <ChevronRight className="size-3.5 text-muted-foreground" />
                </span>
              )}
              <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="flex items-center gap-1.5">
                  <Icon className="hidden size-4 shrink-0 text-primary @min-[30rem]:block" />
                  {label}
                  <b className="ml-auto font-heading text-[22px] leading-none tabular-nums">{Math.round(count * grown)}</b>
                </span>
                <FilmBar ratio={(count / sent) * grown} className="h-2.5" />
              </span>
            </Fragment>
          )
        })}
      </div>
    </SceneLayer>
  )
}
