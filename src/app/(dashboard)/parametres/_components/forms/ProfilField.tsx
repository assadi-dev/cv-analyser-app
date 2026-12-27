"use client"

import type { ComponentProps } from "react"
import { useFormContext } from "react-hook-form"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import type { ProfilFormValues } from "../../_lib/profil.schema"

interface ProfilFieldProps extends Pick<ComponentProps<"input">, "autoComplete" | "placeholder"> {
  name: keyof ProfilFormValues
  label: string
}

export function ProfilField({ name, label, ...input }: ProfilFieldProps) {
  const { control } = useFormContext<ProfilFormValues>()
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input {...input} {...field} />
          </FormControl>
          <FormMessage role="alert" />
        </FormItem>
      )}
    />
  )
}
