"use client"

import { useMutation } from "@tanstack/react-query"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"
import { updateCandidature, type UpdateCandidaturePayload } from "../_api/candidatures.api"
import { useBoardCache } from "./useBoardCache"

export function useUpdateCandidature() {
  const board = useBoardCache()
  const toast = useToast()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateCandidaturePayload }) => updateCandidature(id, payload),
    onSuccess: async (updated) => {
      // Waited for: the modal closes on a sheet that is already up to date.
      await board.refresh()
      toast.success(`${updated.company_name} est à jour`)
    },
    onError: (error) => {
      logError(error, "useUpdateCandidature")
      toast.error("Vos modifications n'ont pas été enregistrées", "Votre saisie est toujours là. Réessayez.")
    },
  })
}
