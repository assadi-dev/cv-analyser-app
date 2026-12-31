"use client"

import { BriefcaseBusiness, Plus, RotateCcw, ServerOff, Zap } from "lucide-react"
import Link from "next/link"
import { AiSetupNotice } from "@/components/ai-provider/AiSetupNotice"
import { PageMessage } from "@/components/layout/PageMessage"
import { WarmBackground } from "@/components/layout/WarmBackground"
import LoadingSwap from "@/components/motion/LoadingSwap"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import { useAiSetup } from "@/hooks/useAiSetup"
import { useApplicationStats } from "@/hooks/useApplicationStats"
import { useGoal } from "@/hooks/useGoal"
import { useModal } from "@/hooks/useModal"
import { readGoalProgress, warmthOf } from "@/lib/goal/goal-progress"
import { useAddCandidature } from "../_hooks/useAddCandidature"
import { useBoard } from "../_hooks/useBoard"
import { useCandidaturesParams } from "../_hooks/useCandidaturesParams"
import { allCards } from "../_lib/board"
import type { CandidatureFormValues } from "../_lib/candidature.schema"
import { CandidaturesHeader } from "./CandidaturesHeader"
import { CandidaturesSkeleton } from "./CandidaturesSkeleton"
import { CandidaturesToolbar } from "./CandidaturesToolbar"
import { CandidaturesView } from "./CandidaturesView"
import { AddCandidatureModal } from "./modals/AddCandidatureModal"

export function CandidaturesClient() {
  const params = useCandidaturesParams()
  const { data, isPending, refetch } = useBoard()
  const goal = useGoal()
  const stats = useApplicationStats()
  const aiSetup = useAiSetup()
  const addModal = useModal()
  const { mutate: add, isPending: isAdding } = useAddCandidature()

  const progress = goal.data && stats.data ? readGoalProgress(goal.data, stats.data) : null
  const isEmpty = data !== undefined && allCards(data.columns).length === 0

  function submit(values: CandidatureFormValues) {
    add(values, {
      onSuccess: () => {
        params.showNewest()
        addModal.close()
      },
    })
  }

  function retry() {
    // The button goes away with the message.
    document.getElementById("contenu")?.focus()
    void refetch()
  }

  const addButton = (
    <Button size="lg" onClick={() => addModal.open()} data-add-candidature>
      <Plus aria-hidden="true" />
      Ajouter une candidature
    </Button>
  )

  return (
    <>
      <WarmBackground level={warmthOf(progress)} />
      {aiSetup && <AiSetupNotice text={aiSetup} />}
      <CandidaturesHeader goal={goal.data ?? null} progress={progress} isGoalLoading={goal.isPending || (goal.data != null && stats.isPending)}>
        {!isEmpty && <div className="max-sm:grid max-sm:w-full">{addButton}</div>}
      </CandidaturesHeader>

      {(isPending || (data && !isEmpty)) && <CandidaturesToolbar params={params} />}

      <LoadingSwap isLoading={isPending} skeleton={<CandidaturesSkeleton view={params.view} />} className="arrive rang-2">
        {!data ? (
          <PageMessage
            alert
            heading="h2"
            className="max-w-none md:mt-4"
            icon={ServerOff}
            title="Vos candidatures ne se chargent pas"
            actions={
              <Button size="lg" onClick={retry}>
                <RotateCcw aria-hidden="true" />
                Réessayer
              </Button>
            }
          >
            Le serveur n&apos;a pas répondu. Elles restent enregistrées.
          </PageMessage>
        ) : isEmpty ? (
          <PageMessage
            heading="h2"
            className="max-w-none md:mt-4"
            icon={BriefcaseBusiness}
            title="Votre première candidature"
            actions={
              <>
                {addButton}
                <Link href="/analyser" className={buttonVariants({ variant: "outline", size: "lg" })}>
                  <Zap aria-hidden="true" />
                  Analyser une offre
                </Link>
              </>
            }
          >
            Notez où vous postulez, puis suivez chaque réponse ici, de l&apos;envoi à l&apos;entretien.
          </PageMessage>
        ) : (
          <CandidaturesView columns={data.columns} params={params} />
        )}
      </LoadingSwap>

      <AddCandidatureModal isOpen={addModal.isOpen} onClose={addModal.close} onSubmit={submit} isPending={isAdding} />
    </>
  )
}
