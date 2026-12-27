"use client"

import { useCallback, useState } from "react"
import { usePathname } from "next/navigation"
import { useToast } from "@/hooks/useToast"
import { signIn } from "@/lib/auth-client"
import { logError } from "@/lib/logger"
import { WELCOME_PATH } from "./useRegister"

/** Leaves for Google, then comes back to `destination`, or to the welcome page for a new account. */
export function useGoogleSignIn(destination: string) {
  const pathname = usePathname()
  const toast = useToast()
  const [isPending, setIsPending] = useState(false)

  const signInWithGoogle = useCallback(async () => {
    setIsPending(true)
    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: destination,
        newUserCallbackURL: WELCOME_PATH,
        errorCallbackURL: pathname,
      })
      if (error) throw error
    } catch (error) {
      logError(error, "useGoogleSignIn")
      setIsPending(false)
      toast.error("Google ne répond pas", "Réessayez, ou utilisez votre e-mail.")
    }
  }, [destination, pathname, toast])

  return { signInWithGoogle, isPending }
}
