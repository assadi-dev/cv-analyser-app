"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { EMAIL_STATUS_QUERY_KEY } from "@/api/email-status.api"
import { ME_QUERY_KEY } from "@/api/me.api"
import { useToast } from "@/hooks/useToast"
import { authClient } from "@/lib/auth-client"
import { logError } from "@/lib/logger"
import type { User } from "@/types"
import type { ChangeEmailFormValues } from "../_lib/change-email.schema"

/** A refusal, kept with its code so the form can say which field it is about. */
export class ChangeEmailError extends Error {
  constructor(readonly code?: string) {
    super(code ?? "Email change refused")
    this.name = "ChangeEmailError"
  }
}

export function useChangeEmail() {
  const toast = useToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (values: ChangeEmailFormValues) => {
      const { data, error } = await authClient.emailChange.api(values)
      if (error) throw new ChangeEmailError(error.code)
      return data.email
    },
    onSuccess: (email) => {
      // Not refetched: the forms of the page start from this profile.
      queryClient.setQueryData<User>([ME_QUERY_KEY], (profil) => profil && { ...profil, email })
      void queryClient.invalidateQueries({ queryKey: [EMAIL_STATUS_QUERY_KEY] })
      toast.success("Adresse modifiée", `Confirmez-la avec le lien envoyé à ${email}.`)
    },
    onError: (error) => logError(error, "useChangeEmail"),
  })
}
