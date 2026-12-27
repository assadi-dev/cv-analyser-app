"use client"

import { CalendarCheck, Check, MapPin, TrendingUp } from "lucide-react"
import Link from "next/link"
import type { ApplicationStats, SetupStatus } from "@/api/stats.api"
import { GoalHeading } from "@/components/goal/GoalHeading"
import { buttonVariants } from "@/components/ui/button-variants"
import { Card } from "@/components/ui/Card"
import { readGoalProgress } from "@/lib/goal/goal-progress"
import { counted, plural } from "@/lib/plural"
import { cn } from "@/lib/utils"
import { useRetry } from "@/hooks/useRetry"
import { toGoalContext } from "../_lib/goal-context"
import { buildSetupSteps } from "../_lib/setup-steps"
import type { GoalQuery } from "../_types"
import { SectionCard } from "@/components/layout/SectionCard"
import { LoadError } from "@/components/layout/LoadError"

const COMING = [
  { icon: TrendingUp, text: "Vos scores, dès la première analyse" },
  { icon: CalendarCheck, text: "Votre rythme, dès la première candidature" },
  { icon: MapPin, text: "Vos offres par zone, plateforme et contrat" },
]

interface FirstDayProps {
  firstName: string
  setup: SetupStatus
  applications: ApplicationStats
  goal: GoalQuery
}

/** Before the first analysis: what to do, rather than empty charts. */
export function FirstDay({ firstName, setup, applications, goal }: FirstDayProps) {
  const { zoneRef, retry } = useRetry<HTMLDivElement>(goal.refetch)
  const steps = buildSetupSteps(setup)
  const done = steps.filter(({ isDone }) => isDone).length
  const next = steps.findIndex(({ isDone }) => !isDone)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl leading-tight font-bold wrap-anywhere md:text-4xl">
          {firstName ? `Bienvenue, ${firstName}` : "Bienvenue"}
        </h1>
        <p className="text-pretty text-muted-foreground">
          {next === steps.length - 1 ? "Tout est prêt pour votre première analyse." : "Encore quelques réglages avant votre première analyse."}
        </p>
      </div>

      <div className="grid gap-4 *:min-w-0 lg:grid-cols-3">
        <SectionCard
          title="Pour commencer"
          description={
            <p className="text-base">
              {done > 0 ? `${counted(done, "étape")} ${plural(done, "terminée")} sur ${steps.length}` : "Trois étapes, dans l'ordre que vous voulez."}
            </p>
          }
          className="lg:col-span-2"
        >
          <ol className="flex flex-col divide-y">
            {steps.map(({ icon: Icon, title, description, action, href, isDone }, index) => (
              <li key={href} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-5 first:pt-1 last:pb-1">
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-ring/60 font-heading text-lg font-bold text-accent-foreground",
                    isDone && "border-solid border-primary bg-primary text-primary-foreground",
                  )}
                >
                  {isDone ? <Check className="size-5" strokeWidth={3} /> : index + 1}
                </span>
                <div className="min-w-0 flex-1 basis-52">
                  <h3 className="font-sans text-lg leading-snug font-bold">
                    {title}
                    {isDone && <span className="sr-only">, fait</span>}
                  </h3>
                  <p className="text-pretty text-muted-foreground">{description}</p>
                </div>
                {!isDone && (
                  <Link
                    href={href}
                    aria-label={`${action} : ${title}`}
                    className={cn(buttonVariants({ variant: index === next ? "primary" : "outline" }), "max-sm:w-full")}
                  >
                    <Icon aria-hidden="true" />
                    {action}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </SectionCard>

        <div ref={zoneRef} tabIndex={-1} className="flex flex-col gap-4 outline-none">
          <Card padding="sm">
            {goal.data === undefined ? (
              <LoadError title="Votre objectif ne se charge pas" onRetry={retry} isRetrying={goal.isFetching}>
                Vous pouvez commencer sans lui.
              </LoadError>
            ) : (
              <GoalHeading
                goal={goal.data}
                context={toGoalContext(applications, undefined)}
                title={goal.data ? readGoalProgress(goal.data, applications).title : ""}
              >
                {goal.data && <p>{counted(goal.data.applications_target, "candidature")} à envoyer</p>}
              </GoalHeading>
            )}
          </Card>
          <SectionCard title="Ici, bientôt" className="flex-1">
            <ul className="flex flex-col gap-3">
              {COMING.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2">
                  <Icon className="size-4.5 shrink-0 text-primary" aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>
      </div>
    </div>
  )
}
