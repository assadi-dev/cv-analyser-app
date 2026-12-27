"use client"

import { useState } from "react"
import { useAnswersStore, type DemandAnswer, type DemandAnswers } from "@/store/answers.store"
import type { Analyse } from "@/types"
import { buildDemands, nextDemand, summarizeDemands } from "../_lib/demands"

const NO_ANSWERS: DemandAnswers = {}

/** What the offer asks for, what the user did about it, and the one they are looking at. */
export function useDemands(analyse: Analyse) {
  const answers = useAnswersStore((state) => state.byAnalyse[analyse.id] ?? NO_ANSWERS)
  const answer = useAnswersStore((state) => state.answer)
  const [chosenId, setChosenId] = useState<string | null>(null)

  const demands = buildDemands(analyse, answers)
  const selected = demands.find(({ id }) => id === chosenId) ?? demands.find(({ state }) => state === "todo") ?? demands[0]
  const next = selected && nextDemand(demands, selected.id)

  return {
    demands,
    summary: summarizeDemands(demands),
    selected,
    next,
    select: setChosenId,
    answer: (id: string, given: DemandAnswer | null) => {
      answer(analyse.id, id, given)
      // It stays on screen, though no longer the first to do.
      setChosenId(id)
    },
  }
}

export type Demands = ReturnType<typeof useDemands>
