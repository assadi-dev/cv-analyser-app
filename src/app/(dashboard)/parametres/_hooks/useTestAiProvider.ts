"use client"

import { useEffect, useRef, useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { logError } from "@/lib/logger"
import { useToast } from "@/hooks/useToast"
import { testAiProvider } from "../_api/ai-provider.api"

/** How long the test button stays locked once a test is over — success or failure alike. */
export const TEST_COOLDOWN_MS = 2000

export function useTestAiProvider() {
  const toast = useToast()
  const [isCoolingDown, setIsCoolingDown] = useState(false)
  const cooldownTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function clearCooldownTimer() {
    if (cooldownTimer.current) clearTimeout(cooldownTimer.current)
    cooldownTimer.current = null
  }

  useEffect(
    () => () => {
      if (cooldownTimer.current) clearTimeout(cooldownTimer.current)
    },
    []
  )

  const mutation = useMutation({
    mutationFn: testAiProvider,
    onMutate: () => {
      clearCooldownTimer()
      setIsCoolingDown(true)
    },
    onError: (error) => {
      logError(error, "useTestAiProvider")
      toast.error("Impossible de tester la connexion")
    },
    // onSettled, not onSuccess: the button must come back after an error too,
    // otherwise a failed test would leave it locked for good.
    onSettled: () => {
      clearCooldownTimer()
      cooldownTimer.current = setTimeout(() => setIsCoolingDown(false), TEST_COOLDOWN_MS)
    },
  })

  return { ...mutation, isCoolingDown }
}
