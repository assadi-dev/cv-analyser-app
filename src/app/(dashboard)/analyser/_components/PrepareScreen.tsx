"use client"

import { BriefcaseBusiness, Info } from "lucide-react"
import { useAnalyseStore, type MissingTarget } from "@/store/analyse.store"
import { AnalyseForm } from "./forms/AnalyseForm"
import { LostRunNotice } from "./run/LostRunNotice"
import { ScreenTitle } from "./ScreenTitle"

const MISSING: Record<MissingTarget, string> = {
  candidature: "Candidature introuvable : l'analyse ne sera rattachée à aucune candidature.",
  analyse: "Cette analyse n'existe plus. Vous pouvez en lancer une autre.",
}

export function PrepareScreen() {
  const candidature = useAnalyseStore((state) => state.candidature)
  const missing = useAnalyseStore((state) => state.missing)
  const lost = useAnalyseStore((state) => state.lost)

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <ScreenTitle title="Décrochez l'entretien" className="arrive">
        Comparez votre CV à l&apos;offre : votre score, ce qui manque et quoi changer avant de postuler.
      </ScreenTitle>
      {candidature && (
        <p className="arrive rang-1 -mb-2 flex items-center gap-2">
          <BriefcaseBusiness className="size-5 shrink-0 text-primary" aria-hidden="true" />
          <span>
            Pour votre candidature <b>{candidature.jobTitle}</b> chez <b>{candidature.companyName}</b>
          </span>
        </p>
      )}
      {missing && (
        <p role="status" className="arrive rang-1 flex items-start gap-3 rounded-[15px] bg-warning-light px-4 py-3 text-warning-text">
          <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {MISSING[missing]}
        </p>
      )}
      {lost && <LostRunNotice lost={lost} />}
      <div className="arrive rang-2">
        <AnalyseForm />
      </div>
    </div>
  )
}
