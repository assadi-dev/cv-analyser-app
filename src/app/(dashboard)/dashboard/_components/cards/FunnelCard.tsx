import { Fragment } from "react"
import { ChevronRight, CircleX, Hourglass, MessagesSquare, Route, Send, Trophy, type LucideIcon } from "lucide-react"
import type { ApplicationStats } from "@/api/stats.api"
import { MeterBar } from "@/components/ui/meter-bar"
import { counted, plural } from "@/lib/plural"
import { percent } from "../../_lib/overview"
import { SectionCard } from "@/components/layout/SectionCard"

interface Step {
  icon: LucideIcon
  label: string
  count: number
  /** What the share that reached this step means. Absent for the first one. */
  rate?: string
}

/** From sending to a positive answer, with the share that goes through at each step. */
export function FunnelCard({ stats, className }: { stats: ApplicationStats; className?: string }) {
  const { sent, interviews, accepted, waiting, rejected } = stats
  const steps: Step[] = [
    { icon: Send, label: "Envoyées", count: sent },
    { icon: MessagesSquare, label: "Entretiens", count: interviews, rate: "des envois mènent à un entretien" },
    { icon: Trophy, label: "Acceptées", count: accepted, rate: "des entretiens mènent à une réponse positive" },
  ]

  return (
    <SectionCard
      icon={Route}
      title="Parcours"
      description={sent > 0 ? `De l'envoi à la réponse, sur ${counted(sent, "candidature")}.` : "Il commence à votre première candidature envoyée."}
      className={className}
      footer={
        sent > 0 && (
          <>
            <span className="flex items-center gap-2">
              <Hourglass className="size-4" aria-hidden="true" />
              {waiting === 0 ? "Aucune n'attend de réponse" : `${waiting} ${plural(waiting, "attend", "attendent")} une réponse`}
            </span>
            <span className="flex items-center gap-2">
              <CircleX className="size-4" aria-hidden="true" />
              {rejected === 0 ? "Aucune n'est refusée" : `${rejected} ${plural(rejected, "est refusée", "sont refusées")}`}
            </span>
          </>
        )
      }
    >
      <ol className="flex flex-col gap-4 md:flex-row md:items-center md:gap-5">
        {steps.map(({ icon: Icon, label, count, rate }, index) => {
          const previous = steps[index - 1]?.count ?? 0
          return (
            <Fragment key={label}>
              {rate && (
                <li className="flex shrink-0 items-center justify-center gap-0.5 md:self-end">
                  <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-secondary-foreground tabular-nums">
                    {percent(count, previous)}
                    <span className="sr-only"> {rate}</span>
                  </span>
                  <ChevronRight className="size-4 text-muted-foreground max-md:rotate-90" aria-hidden="true" />
                </li>
              )}
              <li className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="flex items-center gap-2">
                  <Icon className="size-4.5 text-primary" aria-hidden="true" />
                  {label}
                  <b className="ml-auto font-heading text-2xl leading-none font-bold tabular-nums">{count}</b>
                </span>
                <MeterBar ratio={sent > 0 ? count / sent : 0} className="h-3" />
              </li>
            </Fragment>
          )
        })}
      </ol>
    </SectionCard>
  )
}
