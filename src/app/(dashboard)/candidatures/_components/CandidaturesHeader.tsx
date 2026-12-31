import type { ReactNode } from "react"
import { GoalChecks } from "@/components/goal/GoalChecks"
import LoadingSwap from "@/components/motion/LoadingSwap"
import { Skeleton } from "@/components/ui/skeleton"
import type { Goal } from "@/api/goal.api"
import type { GoalProgress } from "@/lib/goal/goal-progress"

interface CandidaturesHeaderProps {
  goal: Goal | null
  progress: GoalProgress | null
  isGoalLoading: boolean
  children?: ReactNode
}

/** The title, where the goal stands, and the main action. */
export function CandidaturesHeader({ goal, progress, isGoalLoading, children }: CandidaturesHeaderProps) {
  return (
    <div className="arrive flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl leading-tight font-bold md:text-4xl">Vos candidatures</h1>
        <LoadingSwap isLoading={isGoalLoading} skeleton={<Skeleton className="h-7 w-72 max-w-full rounded-full" />}>
          {goal && progress && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <GoalChecks small {...progress} />
              <p className="text-muted-foreground">
                Objectif {goal.period === "month" ? "du mois" : "de la semaine"}
                {progress.isReached ? " tenu, " : " : "}
                {progress.done} sur {progress.target}
              </p>
            </div>
          )}
        </LoadingSwap>
      </div>
      {children}
    </div>
  )
}
