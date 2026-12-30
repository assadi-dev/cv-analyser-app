"use client"

import type { ComponentProps } from "react"
import { useFormContext, type FieldPathByValue } from "react-hook-form"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import type { CandidatureFormValues } from "../../../_lib/candidature.schema"

interface TextFieldProps extends Omit<ComponentProps<typeof Input>, "name" | "className"> {
  name: FieldPathByValue<CandidatureFormValues, string>
  label: string
  className?: string
}

/** A line of text of the candidature. */
export function TextField({ name, label, className, ...props }: TextFieldProps) {
  const { control } = useFormContext<CandidatureFormValues>()
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={className}>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input autoComplete="off" {...props} {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
