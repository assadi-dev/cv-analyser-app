"use client"

import { useMemo, useState } from "react"
import { useAddCandidature } from "@/app/(dashboard)/candidatures/_hooks/useAddCandidature"
import { CANDIDATURE_FORM_DEFAULTS, type CandidatureFormValues } from "@/app/(dashboard)/candidatures/_lib/candidature.schema"
import { useAnalyseStore } from "@/store/analyse.store"
import { useAnswersStore } from "@/store/answers.store"
import type { Analyse } from "@/types"
import { buildAnalyseNotes } from "../_lib/analyse-notes"

/**
 * Turns the analysis into a candidature in two moves: a confirmation, then the
 * usual form, already filled. The candidature gets its own copy of the analysis
 * and of its chat, as they stand.
 */
export function useAddToCandidatures(analyse: Analyse) {
  const [step, setStep] = useState<"closed" | "confirm" | "form">("closed")
  const { mutate: addCandidature, isPending } = useAddCandidature()
  const markSaved = useAnalyseStore((state) => state.markSaved)
  const copyAnswers = useAnswersStore((state) => state.copy)

  const initialValues = useMemo<CandidatureFormValues>(
    () => ({
      ...CANDIDATURE_FORM_DEFAULTS,
      job_description: analyse.job_description ?? "",
      cv_id: analyse.cv_id ?? "",
      analyse_id: analyse.id,
      notes: buildAnalyseNotes(analyse),
    }),
    [analyse],
  )

  const close = () => setStep("closed")

  return {
    isConfirmOpen: step === "confirm",
    isFormOpen: step === "form",
    initialValues,
    isPending,
    start: () => setStep("confirm"),
    close,
    confirm: () => setStep("form"),
    submit: (values: CandidatureFormValues) =>
      addCandidature(values, {
        onSuccess: ({ analyse_id }) => {
          if (analyse_id) copyAnswers(analyse.id, analyse_id)
          markSaved()
          close()
        },
      }),
  }
}
