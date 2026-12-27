"use client"

import { useMutation } from "@tanstack/react-query"
import { setDefaultCv } from "@/api/cvs.api"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"
import type { CVSummary } from "@/types"
import { useCvsCache } from "./useCvsCache"

export function useSetDefaultCv() {
  const update = useCvsCache()
  const toast = useToast()

  return useMutation({
    mutationFn: ({ id }: CVSummary) => setDefaultCv(id),
    onSuccess: (_answer, { id, name }) => {
      update((cvs) => cvs.map((cv) => ({ ...cv, is_default: cv.id === id })))
      toast.success(`${name} est le CV par défaut`)
    },
    onError: (error, { name }) => {
      logError(error, "useSetDefaultCv")
      toast.error(`${name} n'a pas été mis par défaut`, "Réessayez dans un instant.")
    },
  })
}
