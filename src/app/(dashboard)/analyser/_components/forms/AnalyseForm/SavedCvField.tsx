"use client"

import { useFormContext } from "react-hook-form"
import { cvOptions } from "@/components/cv/cv-options"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { CVSummary } from "@/types"
import type { AnalyseFormValues } from "../../../_lib/analyse-form.schema"

interface SavedCvFieldProps {
  cvs: CVSummary[]
  isLoading: boolean
  onChoose: (cvId: string) => void
}

export function SavedCvField({ cvs, isLoading, onChoose }: SavedCvFieldProps) {
  const { control } = useFormContext<AnalyseFormValues>()
  const options = cvOptions(cvs)

  return (
    <FormField
      control={control}
      name="cv"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Choisir un CV enregistré</FormLabel>
          <Select
            items={options}
            // Nothing rather than an id, while the list loads or once the CV is gone.
            value={options.some(({ value }) => value === field.value) ? field.value : null}
            onValueChange={(value) => value && onChoose(value)}
          >
            <FormControl>
              <SelectTrigger ref={field.ref} className="w-full">
                <SelectValue placeholder={isLoading ? "Chargement des CV" : "Aucun CV sélectionné"} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              <SelectGroup>
                {options.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
              </SelectGroup>
            </SelectContent>
          </Select>
          <FormMessage role="alert" />
        </FormItem>
      )}
    />
  )
}
