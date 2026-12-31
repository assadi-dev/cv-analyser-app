"use client"

import { RotateCcw, ServerOff } from "lucide-react"
import { AiSetupNotice } from "@/components/ai-provider/AiSetupNotice"
import { PageMessage } from "@/components/layout/PageMessage"
import { WarmBackground } from "@/components/layout/WarmBackground"
import LoadingSwap from "@/components/motion/LoadingSwap"
import ModalPresence from "@/components/motion/ModalPresence"
import { Button } from "@/components/ui/Button"
import { toSavedService } from "@/lib/ai-provider/saved"
import { describeAiSetup } from "@/lib/ai-provider/setup"
import { readGoalProgress, warmthOf } from "@/lib/goal/goal-progress"
import { useDashboard } from "../_hooks/useDashboard"
import { useSetupWindow } from "../_hooks/useSetupWindow"
import { isFirstDay } from "../_lib/setup-steps"
import { AnalyseLink } from "./AnalyseLink"
import { DashboardSkeleton } from "./DashboardSkeleton"
import { DashboardView } from "./DashboardView"
import { FirstDay } from "./FirstDay"
import { SetupModal } from "./modals/SetupModal"

/** The focus follows: the button pressed disappears with the message. */
const focusPage = () => document.getElementById("contenu")?.focus()

interface DashboardClientProps {
  firstName: string
  /** Ollama on the user's machine is out of reach of a server in production. */
  allowLocal: boolean
}

export function DashboardClient({ firstName, allowLocal }: DashboardClientProps) {
  const { setup, isSetupFresh, applications, scores, goal, profilQuery, isError, isFirstLoad, retry } = useDashboard()
  const { profil } = profilQuery
  // Behind the window, the page is there: it does not open over a skeleton.
  const setupWindow = useSetupWindow(isFirstLoad || isError || !isSetupFresh ? undefined : setup, profilQuery)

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
  const savedService = profil ? toSavedService(profil) : null

  return (
    <>
      <WarmBackground level={warmthOf(progress)} />
      {isReady && !setup.ai_configured && (
        <AiSetupNotice text={describeAiSetup(savedService)} onOpen={setupWindow.open} />
      )}
      <LoadingSwap isLoading={!isReady} skeleton={<DashboardSkeleton />}>
        {isReady &&
          (isFirstDay(setup) ? (
            <FirstDay
              firstName={firstName}
              setup={setup}
              applications={applications}
              goal={goal}
              savedService={savedService}
              onSetUpService={setupWindow.open}
            />
          ) : (
            <DashboardView applications={applications} scores={scores} goal={goal} />
          ))}
      </LoadingSwap>
      <ModalPresence>
        {isReady && setupWindow.steps && profil && (
          <SetupModal
            firstName={firstName}
            steps={setupWindow.steps}
            profil={profil}
            allowLocal={allowLocal}
            onClose={setupWindow.close}
          />
        )}
      </ModalPresence>
    </>
  )
}
