"use client"

import { useMutation } from "@tanstack/react-query"
import { deleteCv } from "@/api/cvs.api"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"
import type { CVSummary } from "@/types"
import { useCvsCache } from "./useCvsCache"

export function useDeleteCv() {
  const update = useCvsCache()
  const toast = useToast()

  return useMutation({
    mutationFn: ({ id }: CVSummary) => deleteCv(id),
    onSuccess: (_answer, { id, name }) => {
      update((cvs) => cvs.filter((cv) => cv.id !== id))
      toast.success(`${name} est supprimé`)
    },
    onError: (error, { name }) => {
      logError(error, "useDeleteCv")
      toast.error(`${name} n'a pas été supprimé`, "Réessayez dans un instant.")
    },
  })
}
