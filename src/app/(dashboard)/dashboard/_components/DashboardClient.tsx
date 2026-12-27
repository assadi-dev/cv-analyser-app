"use client"

import { RotateCcw, ServerOff } from "lucide-react"
import { PageMessage } from "@/components/layout/PageMessage"
import { WarmBackground } from "@/components/layout/WarmBackground"
import { Button } from "@/components/ui/Button"
import { readGoalProgress } from "@/lib/goal/goal-progress"
import { useDashboard } from "../_hooks/useDashboard"
import { isFirstDay } from "../_lib/setup-steps"
import { AnalyseLink } from "./AnalyseLink"
import { DashboardSkeleton } from "./DashboardSkeleton"
import { DashboardView } from "./DashboardView"
import { FirstDay } from "./FirstDay"

/** The focus follows: the button pressed disappears with the message. */
const focusPage = () => document.getElementById("contenu")?.focus()

export function DashboardClient({ firstName }: { firstName: string }) {
  const { setup, applications, scores, goal, isError, isFirstLoad, retry } = useDashboard()

  if (isError) {
    return (
      <>
        <WarmBackground level={0.35} />
        <PageMessage
          alert
          icon={ServerOff}
          title="Vos statistiques ne se chargent pas"
          actions={
            <>
              <Button size="lg" onClick={() => { focusPage(); retry() }}>
                <RotateCcw aria-hidden="true" />
                Réessayer
              </Button>
              <AnalyseLink variant="outline" />
            </>
          }
        >
          Le serveur n&apos;a pas répondu. Vos candidatures et vos analyses restent enregistrées.
        </PageMessage>
      </>
    )
  }

  const progress = goal.data && applications ? readGoalProgress(goal.data, applications) : null
  const isReady = !isFirstLoad && setup && applications

  return (
    <>
      <WarmBackground level={progress?.isReached ? 1 : 0.7 + 0.2 * (progress?.ratio ?? 0)} />
      {!isReady ? (
        <DashboardSkeleton />
      ) : isFirstDay(setup) ? (
        <FirstDay firstName={firstName} setup={setup} applications={applications} goal={goal} />
      ) : (
        <DashboardView applications={applications} scores={scores} goal={goal} />
      )}
    </>
  )
}
