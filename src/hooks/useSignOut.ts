"use client"

import { useCallback } from "react"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/useToast"
import { signOut } from "@/lib/auth-client"
import { logError } from "@/lib/logger"

/** Ends the session, then goes to the login page. */
export function useSignOut() {
  const router = useRouter()
  const toast = useToast()

  return useCallback(async () => {
    try {
      const { error } = await signOut()
      if (error) throw error
      router.push("/login")
    } catch (error) {
      logError(error, "useSignOut")
      toast.error("La déconnexion a échoué", "Vérifiez votre connexion, puis réessayez.")
    }
  }, [router, toast])
}
