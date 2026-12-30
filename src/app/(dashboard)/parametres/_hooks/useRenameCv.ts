"use client"

import { useMutation } from "@tanstack/react-query"
import { renameCv } from "@/api/cvs.api"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"
import { useCvsCache } from "./useCvsCache"

export function useRenameCv() {
  const update = useCvsCache()
  const toast = useToast()

  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => renameCv(id, name),
    onSuccess: ({ id, name }) => {
      update((cvs) => cvs.map((cv) => (cv.id === id ? { ...cv, name } : cv)))
      toast.success("CV renommé")
    },
    onError: (error) => {
      logError(error, "useRenameCv")
      toast.error("Ce CV n'a pas été renommé", "Réessayez dans un instant.")
    },
  })
}
