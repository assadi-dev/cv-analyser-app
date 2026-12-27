"use client"

import { useState } from "react"
import { FileText } from "lucide-react"
import { useFormContext } from "react-hook-form"
import { OfferText } from "@/components/offer/OfferText"
import { Button } from "@/components/ui/Button"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Segmented, SegmentedItem } from "@/components/ui/segmented"
import { Textarea } from "@/components/ui/textarea"
import type { CVSummary } from "@/types"
import type { AnalyseFormValues } from "../../../_lib/analyse-form.schema"

interface OfferStepProps {
  cvs: CVSummary[]
  onEdited: () => void
  onFillExample: () => void
}

/** The text of the offer, plain or in Markdown, and what it looks like once laid out. */
export function OfferStep({ cvs, onEdited, onFillExample }: OfferStepProps) {
  const { control, getValues } = useFormContext<AnalyseFormValues>()
  const [view, setView] = useState<"write" | "preview">("write")
  const cv = cvs.find(({ id }) => id === getValues("cv"))

  return (
    <>
      {cv && (
        <p className="flex min-w-0 items-center gap-2 text-text-secondary">
          <FileText className="size-5 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 truncate">Avec <b className="text-foreground">{cv.name}</b></span>
        </p>
      )}
      <FormField
        control={control}
        name="jobDescription"
        render={({ field, fieldState }) => {
          // The message is about the text: back to where it is corrected.
          const isPreview = view === "preview" && !fieldState.invalid
          return (
            <FormItem className="flex flex-1 flex-col">
              <div className="flex min-h-11 flex-wrap doigt:min-h-13 items-center justify-between gap-x-4 gap-y-2">
                <FormLabel>L&apos;offre</FormLabel>
                {field.value.trim() ? (
                  <Segmented aria-label="Affichage de l'offre" value={isPreview ? "preview" : "write"} onValueChange={setView} className="w-auto">
                    <SegmentedItem value="write" className="px-4">Écrire</SegmentedItem>
                    <SegmentedItem value="preview" className="px-4">Aperçu</SegmentedItem>
                  </Segmented>
                ) : (
                  <Button variant="outline" size="sm" onClick={onFillExample}>Essayer avec un exemple</Button>
                )}
              </div>
              {isPreview ? (
                <div
                  role="region"
                  aria-label="Aperçu de l'offre"
                  tabIndex={0}
                  className="h-60 overflow-y-auto rounded-[15px] border-2 border-contour bg-muted px-4 py-3"
                >
                  <OfferText text={field.value} />
                </div>
              ) : (
                <FormControl>
                  <Textarea
                    {...field}
                    onChange={(event) => {
                      field.onChange(event)
                      onEdited()
                    }}
                    className="h-60 resize-none field-sizing-fixed"
                    placeholder="Collez la description du poste : missions, compétences, expérience."
                  />
                </FormControl>
              )}
              <FormMessage role="alert" />
              <FormDescription>Texte simple ou Markdown : titres, listes et gras prennent forme dans l&apos;aperçu.</FormDescription>
            </FormItem>
          )
        }}
      />
    </>
  )
}
