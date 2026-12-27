"use client"

import type { ReactNode } from "react"
import { CalendarDays, Target, type LucideIcon } from "lucide-react"
import type { Goal } from "@/api/goal.api"
import type { ApplicationStats, ScoreStats } from "@/api/stats.api"
import { GoalChecks } from "@/components/goal/GoalChecks"
import { GoalHeading } from "@/components/goal/GoalHeading"
import { describeDeadline, describeScoreTarget, readGoalProgress } from "@/lib/goal/goal-progress"
import { plural } from "@/lib/plural"
import { useRetry } from "@/hooks/useRetry"
import { lastScore, toGoalContext } from "../../_lib/goal-context"
import type { GoalQuery } from "../../_types"
import { AnalyseLink } from "../AnalyseLink"
import { LoadError } from "@/components/layout/LoadError"

interface GoalSectionProps {
  applications: ApplicationStats
  scores: ScoreStats | undefined
  query: GoalQuery
}

export function GoalSection({ applications, scores, query }: GoalSectionProps) {
  const goal = query.data
  const { zoneRef, retry } = useRetry<HTMLElement>(query.refetch)

  return (
    <section ref={zoneRef} tabIndex={-1} aria-label="Objectif" className="outline-none flex min-w-0 flex-col gap-4 rounded-xl bg-muted p-5">
      {goal === undefined ? (
        <LoadError title="Votre objectif ne se charge pas" onRetry={retry} isRetrying={query.isFetching}>
          Le reste du dashboard est à jour.
        </LoadError>
      ) : (
        <GoalState goal={goal} applications={applications} scores={scores} />
      )}
      <AnalyseLink className="mt-auto w-full" />
    </section>
  )
}

function GoalState({ goal, applications, scores }: { goal: Goal | null; applications: ApplicationStats; scores: ScoreStats | undefined }) {
  const progress = goal && readGoalProgress(goal, applications)

  return (
    <>
      <GoalHeading goal={goal} context={toGoalContext(applications, scores)} title={progress?.title ?? ""}>
        {progress && (
          <p>
            <b>{progress.done}</b> {plural(progress.done, "candidature envoyée", "candidatures envoyées")} sur <b>{progress.target}</b>
          </p>
        )}
      </GoalHeading>
      {goal && progress && (
        <>
          <GoalChecks {...progress} />
          <ul className="flex flex-col gap-2 text-sm">
            <Line icon={Target}>{describeScoreTarget(goal.score_target, lastScore(scores))}</Line>
            <Line icon={CalendarDays}>{describeDeadline(goal.deadline)}</Line>
          </ul>
        </>
      )}
    </>
  )
}

function Line({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <li className="flex items-center gap-2">
      <Icon className="size-4.5 shrink-0 text-primary" aria-hidden="true" />
      <span>{children}</span>
    </li>
  )
}
