"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { EMAIL_STATUS_QUERY_KEY, requestVerificationLink } from "@/api/email-status.api"
import { useToast } from "@/hooks/useToast"
import { ApiRequestError } from "@/lib/api"
import { logError } from "@/lib/logger"

export function useResendLink() {
  const toast = useToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: requestVerificationLink,
    onSuccess: () => {
      toast.success("Regardez vos e-mails", "Un nouveau lien arrive. Pensez aux indésirables.")
      // The address may have been confirmed on another device: no e-mail comes then.
      return queryClient.invalidateQueries({ queryKey: [EMAIL_STATUS_QUERY_KEY] })
    },
    onError: (error) => {
      logError(error, "useResendLink")
      if (error instanceof ApiRequestError && error.status === 429) {
        toast.error("Trop de demandes", "Patientez un quart d'heure, puis réessayez.")
      } else {
        toast.error("Le lien n'a pas pu être envoyé", "Réessayez dans un instant.")
      }
    },
  })
}
