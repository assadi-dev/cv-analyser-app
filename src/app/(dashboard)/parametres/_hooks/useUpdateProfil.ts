"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { ME_QUERY_KEY } from "@/api/me.api"
import { useToast } from "@/hooks/useToast"
import { authClient } from "@/lib/auth-client"
import { logError } from "@/lib/logger"
import type { User } from "@/types"
import { updateProfil, type UpdateProfilResponse } from "../_api/profil.api"

// The welcome and the session use better-auth's own `user.name`, kept apart
// from the profile of the API: without this, it would keep the old name.
async function syncSessionName(updated: UpdateProfilResponse) {
  const name = [updated.first_name, updated.last_name].filter(Boolean).join(" ")
  if (!name) return
  try {
    await authClient.updateUser({ name })
  } catch (error) {
    logError(error, "useUpdateProfil:syncSessionName")
  }
}

export function useUpdateProfil() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const toast = useToast()

  return useMutation({
    mutationFn: updateProfil,
    onSuccess: async ({ first_name, last_name, professional_title }) => {
      queryClient.setQueryData<User>([ME_QUERY_KEY], (old) => old && { ...old, first_name, last_name, professional_title })
      toast.success("Profil enregistré")
      await syncSessionName({ first_name, last_name, professional_title })
      router.refresh()
    },
    onError: (error) => {
      logError(error, "useUpdateProfil")
      toast.error("Votre profil n'a pas été enregistré", "Réessayez dans un instant.")
    },
  })
}
