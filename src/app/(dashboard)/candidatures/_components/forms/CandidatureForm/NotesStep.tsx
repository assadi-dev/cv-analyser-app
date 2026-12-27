"use client"

import { useFormContext } from "react-hook-form"
import { FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import type { CandidatureFormValues } from "../../../_lib/candidature.schema"

export function NotesStep() {
  const { control } = useFormContext<CandidatureFormValues>()
  return (
    <FormField
      control={control}
      name="notes"
      render={({ field }) => (
        <FormItem className="flex min-h-40 flex-1 flex-col">
          <FormLabel>Notes personnelles (facultatif)</FormLabel>
          <FormControl>
            <Textarea
              placeholder="Motivations, points à préparer, relance prévue"
              className="min-h-28 flex-1 resize-none"
              {...field}
            />
          </FormControl>
        </FormItem>
      )}
    />
  )
}
