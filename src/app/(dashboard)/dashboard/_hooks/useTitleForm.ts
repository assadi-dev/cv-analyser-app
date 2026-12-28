"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { titleSchema, type TitleFormValues } from "../_lib/title.schema"
import { useSaveTitle } from "./useSaveTitle"

/** Called above the steps: coming back to this one finds what was typed. */
export function useTitleForm(title: string | null, onSaved: () => void) {
  const form = useForm<TitleFormValues>({
    resolver: zodResolver(titleSchema),
    defaultValues: { professional_title: title ?? "" },
  })
  const { isDirty } = form.formState
  const { mutate, isPending } = useSaveTitle()

  return {
    form,
    isPending,
    submit: form.handleSubmit((values) => {
      if (isPending) return
      if (!isDirty) return onSaved()
      mutate(values.professional_title, {
        onSuccess: () => {
          form.reset(values)
          onSaved()
        },
      })
    }),
  }
}
