"use client"

import { toSavedService } from "@/lib/ai-provider/saved"
import { describeAiSetup } from "@/lib/ai-provider/setup"
import { useProfil } from "./useProfil"
import { useSetup } from "./useSetup"

/**
 * What is left to set of the AI service, or null: it is ready, or not known.
 * Only a reminder: a page never waits for it, nor fails with it.
 */
export function useAiSetup() {
  const { data: setup } = useSetup()
  const isUnset = setup?.ai_configured === false
  const { profil, isFetched } = useProfil({ enabled: isUnset })

  return isUnset && isFetched ? describeAiSetup(profil ? toSavedService(profil) : null) : null
}
