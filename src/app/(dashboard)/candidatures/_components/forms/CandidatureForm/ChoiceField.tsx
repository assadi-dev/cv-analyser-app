"use client"

import type { ReactNode } from "react"
import { useFormContext, type FieldPathByValue } from "react-hook-form"
import { FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, type SelectOption } from "@/components/ui/select"
import type { CandidatureFormValues } from "../../../_lib/candidature.schema"

/** What the list holds for "": an empty value reads as "nothing chosen yet". */
const NONE = "none"

interface ChoiceFieldProps {
  name: FieldPathByValue<CandidatureFormValues, string>
  label: string
  options: SelectOption[]
  /** The choice that stands for "": "À préciser", "Aucun CV sélectionné". */
  none?: string
  /** Shown for a value the list does not hold yet. */
  fallback?: ReactNode
}

/** A list of choices of the candidature. */
export function ChoiceField({ name, label, options, none, fallback }: ChoiceFieldProps) {
  const { control } = useFormContext<CandidatureFormValues>()
  const items = none ? [{ value: NONE, label: none }, ...options] : options

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <Select
            items={items}
            value={field.value || NONE}
            // Null when the choice leaves the list: never something the user picked.
            onValueChange={(value) => value !== null && field.onChange(value === NONE ? "" : value)}
          >
            <FormControl>
              <SelectTrigger ref={field.ref} onBlur={field.onBlur}>
                <SelectValue>
                  {(value: string) => items.find((item) => item.value === value)?.label ?? fallback ?? value}
                </SelectValue>
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {items.map((item) => (
                <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormItem>
      )}
    />
  )
}
