"use client"

import { useFormContext } from "react-hook-form"
import { Button } from "@/components/ui/Button"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import type { AnalyseFormValues } from "../../../_lib/analyse-form.schema"

interface OfferFieldProps {
  onEdited: () => void
  onFillExample: () => void
}

export function OfferField({ onEdited, onFillExample }: OfferFieldProps) {
  const { control } = useFormContext<AnalyseFormValues>()
  return (
    <FormField
      control={control}
      name="jobDescription"
      render={({ field }) => (
        <FormItem>
          <div className="mb-1 flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <FormLabel>L&apos;offre</FormLabel>
            {!field.value.trim() && (
              <Button variant="outline" size="sm" onClick={onFillExample}>Essayer avec un exemple</Button>
            )}
          </div>
          <FormControl>
            <Textarea
              {...field}
              onChange={(event) => {
                field.onChange(event)
                onEdited()
              }}
              className="h-56 field-sizing-fixed"
              placeholder="Collez la description du poste : missions, compétences, expérience."
            />
          </FormControl>
          <FormMessage role="alert" />
        </FormItem>
      )}
    />
  )
}
