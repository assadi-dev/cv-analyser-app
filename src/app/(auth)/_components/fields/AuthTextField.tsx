"use client"

import type { ComponentProps } from "react"
import { useFormContext, type FieldPath, type FieldValues } from "react-hook-form"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"

interface AuthTextFieldProps<TValues extends FieldValues>
  extends Pick<ComponentProps<"input">, "type" | "inputMode" | "autoComplete" | "autoFocus" | "placeholder"> {
  name: FieldPath<TValues>
  label: string
}

export function AuthTextField<TValues extends FieldValues>({ name, label, ...input }: AuthTextFieldProps<TValues>) {
  const { control } = useFormContext<TValues>()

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
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
