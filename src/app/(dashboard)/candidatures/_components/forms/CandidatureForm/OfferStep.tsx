"use client"

import { useFormContext } from "react-hook-form"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import type { CandidatureFormValues } from "../../../_lib/candidature.schema"
import { TextField } from "./TextField"

export function OfferStep() {
  const { control } = useFormContext<CandidatureFormValues>()
  return (
    <>
      <FormField
        control={control}
        name="job_description"
        render={({ field }) => (
          <FormItem className="flex min-h-56 flex-1 flex-col">
            <FormLabel>Fiche de poste</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Collez la description du poste : missions, compétences, expérience."
                className="min-h-40 flex-1 resize-none"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <TextField name="source_url" label="Lien de l'offre (facultatif)" type="url" inputMode="url" placeholder="https://" />
    </>
  )
}
