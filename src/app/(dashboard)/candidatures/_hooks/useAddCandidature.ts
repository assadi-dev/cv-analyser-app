"use client"

import { useMutation } from "@tanstack/react-query"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"
import { createCandidature } from "../_api/candidatures.api"
import { toCreatePayload } from "../_lib/candidature.mapper"
import type { CandidatureFormValues } from "../_lib/candidature.schema"
import { useBoardCache } from "./useBoardCache"

export function useAddCandidature() {
  const board = useBoardCache()
  const toast = useToast()

  return useMutation({
    mutationFn: (values: CandidatureFormValues) => createCandidature(toCreatePayload(values)),
    onSuccess: async (created) => {
      // Waited for: the modal closes on a page that already shows it.
      await board.refresh()
      toast.success(`${created.company_name} est ajoutée`)
    },
    onError: (error) => {
      logError(error, "useAddCandidature")
      toast.error("La candidature n'a pas été ajoutée", "Votre saisie est toujours là. Réessayez.")
    },
  })
}
