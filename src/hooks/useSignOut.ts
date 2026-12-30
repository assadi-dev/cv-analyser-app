"use client"

import { useCallback } from "react"
import { useToast } from "@/hooks/useToast"
import { signOut } from "@/lib/auth-client"
import { logError } from "@/lib/logger"
import { useAnalysisTracker } from "@/store/analysisTracker.store"

/** Ends the session, then goes to the login page. */
export function useSignOut() {
  const toast = useToast()

  return useCallback(async () => {
    try {
      const { error } = await signOut()
      if (error) throw error
      useAnalysisTracker.getState().clear()
      // A full load: nothing of this user stays in memory for the next one.
      window.location.assign("/login")
    } catch (error) {
      logError(error, "useSignOut")
      toast.error("La déconnexion a échoué", "Vérifiez votre connexion, puis réessayez.")
    }
  }, [toast])
}
