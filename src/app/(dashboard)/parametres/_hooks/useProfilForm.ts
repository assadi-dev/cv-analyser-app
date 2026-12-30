"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type { User } from "@/types"
import { profilSchema, toProfilValues, type ProfilFormValues } from "../_lib/profil.schema"
import { useUpdateProfil } from "./useUpdateProfil"

/** Called above the sections: what is typed stays when another one is shown. */
export function useProfilForm(profil: User) {
  const form = useForm<ProfilFormValues>({ resolver: zodResolver(profilSchema), defaultValues: toProfilValues(profil) })
  const { isDirty } = form.formState
  const { mutate, isPending } = useUpdateProfil()

  return {
    form,
    isDirty,
    isPending,
    submit: form.handleSubmit((values) => {
      if (isDirty && !isPending) mutate(values, { onSuccess: () => form.reset(values) })
    }),
    cancel: () => {
      form.reset()
      form.setFocus("first_name")
    },
  }
}

export type ProfilFormState = ReturnType<typeof useProfilForm>
