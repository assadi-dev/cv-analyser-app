"use client"

import { useEffect, useState } from "react"
import type { SetupStatus } from "@/api/stats.api"
import { useToast } from "@/hooks/useToast"
import { SERVICE, isWelcomeDue, missingSteps, type SetupWindowStep } from "../_lib/setup-window"
import type { ProfilQuery } from "../_types"
import { useMarkWelcomeSeen } from "./useMarkWelcomeSeen"

/**
 * The window that asks for the job and the AI service. It opens by itself on
 * the first visit, then only from the dashboard. Its steps are fixed when it
 * opens: one that is done stays in the list.
 */
export function useSetupWindow(setup: SetupStatus | undefined, { profil, isError, refetch }: ProfilQuery) {
  const toast = useToast()
  const { mutate: markSeen } = useMarkWelcomeSeen()
  const [steps, setSteps] = useState<SetupWindowStep[] | null>(null)
  const [isAsked, setIsAsked] = useState(false)
  const [isGreeted, setIsGreeted] = useState(false)

  if (setup && !isGreeted) {
    setIsGreeted(true)
    if (isWelcomeDue(setup)) setSteps(missingSteps(setup))
  }

  useEffect(() => {
    if (isAsked && isError) toast.error("Vos réglages ne se chargent pas", "Réessayez dans un instant.")
  }, [isAsked, isError, toast])

  return {
    /** Null while it is closed, or while the settings it starts from are not there. */
    steps: profil ? steps : null,
    /** Asked for by the user. */
    open: () => {
      setIsAsked(true)
      setSteps([SERVICE])
      if (isError) void refetch()
    },
    close: () => {
      setSteps(null)
      if (setup && !setup.welcome_seen) markSeen()
    },
  }
}
