"use client"

import { useState } from "react"
import { FileText } from "lucide-react"
import { useFormContext } from "react-hook-form"
import { checkCvFile } from "@/app/(dashboard)/candidatures/_lib/cv-file"
import { cvOptions } from "@/components/cv/cv-options"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { CvChoice } from "@/store/analyse.store"
import type { CVSummary } from "@/types"
import type { AnalyseFormValues } from "../../../_lib/analyse-form.schema"
import { PdfButton } from "./PdfButton"

/** The value of the imported file in the list, among the ids of the stored CVs. */
const FILE = "file"

interface CvFieldProps {
  cvs: CVSummary[]
  isLoading: boolean
  onEdited: () => void
}

/** A CV already there, or a PDF used for this analysis only. */
export function CvField({ cvs, isLoading, onEdited }: CvFieldProps) {
  const { control, getValues, clearErrors, setError } = useFormContext<AnalyseFormValues>()
  /** Stays in the list when a stored CV is chosen instead. */
  const [file, setFile] = useState(() => {
    const cv = getValues("cv")
    return cv instanceof File ? cv : null
  })
  const options = [...cvOptions(cvs), ...(file ? [{ value: FILE, label: file.name }] : [])]
  const hasList = isLoading || cvs.length > 0

  return (
    <FormField
      control={control}
      name="cv"
      render={({ field }) => {
        const selected = field.value instanceof File ? FILE : field.value
        const choose = (cv: CvChoice) => {
          field.onChange(cv)
          clearErrors("cv")
          onEdited()
        }
        const importFile = (chosen: File) => {
          const problem = checkCvFile(chosen)
          if (problem) {
            setError("cv", { message: problem })
            return
          }
          setFile(chosen)
          choose(chosen)
        }

        return (
          <FormItem>
            <FormLabel>Votre CV</FormLabel>
            <div className="flex flex-col gap-3 sm:flex-row">
              {hasList && (
                <Select
                  items={options}
                  // Nothing rather than an id, while the list loads or once the CV is gone.
                  value={options.some(({ value }) => value === selected) ? selected : null}
                  onValueChange={(value) => {
                    if (value === FILE && file) choose(file)
                    else if (value) choose(value)
                  }}
                >
                  <FormControl>
                    <SelectTrigger ref={field.ref} className="sm:flex-1">
                      <SelectValue placeholder={isLoading ? "Chargement des CV" : "Choisir un CV enregistré"} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectGroup>
                      {options.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              )}
              {!hasList && file && (
                <p className="flex min-w-0 items-center gap-2 font-bold sm:flex-1">
                  <FileText className="size-5 shrink-0 text-primary" aria-hidden="true" />
                  <span className="truncate">{file.name}</span>
                </p>
              )}
              <PdfButton
                isAlone={!hasList}
                inputRef={hasList ? undefined : field.ref}
                onChoose={importFile}
                className={!hasList && !file ? "sm:flex-1" : undefined}
              >
                {!hasList && file ? "Changer de PDF" : "Importer un PDF"}
              </PdfButton>
            </div>
            <FormMessage role="alert" />
            <FormDescription>PDF, 5 Mo maximum.</FormDescription>
          </FormItem>
        )
      }}
    />
  )
}
