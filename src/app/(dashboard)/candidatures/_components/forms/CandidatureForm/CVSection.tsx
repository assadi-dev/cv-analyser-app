"use client"

import { useFormContext } from "react-hook-form"
import { FileText } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FormField, FormItem, FormControl } from "@/components/ui/form"
import { cvOptions } from "@/components/cv/cv-options"
import { useCvs } from "@/app/(dashboard)/parametres/_hooks/useCvs"
import type { CandidatureFormValues } from "../../../_lib/candidature.schema"
import { CVUploadZone } from "./CVUploadZone"

/** What the list holds for "no CV": an empty field would read as "nothing chosen yet". */
const NO_CV = "none"

export function CVSection() {
  const form = useFormContext<CandidatureFormValues>()
  const { cvs } = useCvs()
  const options = [{ value: NO_CV, label: "Aucun CV sélectionné" }, ...cvOptions(cvs)]

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[12px] font-bold text-text-secondary tracking-[0.3px]">CV utilisé</p>

      {/* Existing CV selector */}
      <FormField
        control={form.control}
        name="cv_id"
        render={({ field }) => (
          <FormItem className="space-y-0">
            <Select
              items={options}
              // The form keeps "no CV" as an empty string, which is what the
              // payload turns into null.
              onValueChange={(value) => {
                // Base UI reports null when the selected choice leaves the
                // list. That is never the user choosing "no CV", which has its
                // own value.
                if (value === null) return
                field.onChange(value === NO_CV ? "" : value)
              }}
              value={field.value || NO_CV}
            >
              <FormControl>
                <SelectTrigger aria-label="CV utilisé">
                  <FileText className="text-primary" />
                  <SelectValue>
                    {/* A CV just imported is selected before the list has caught
                        up: without this, the field would show its raw id. */}
                    {(value: string) => options.find((o) => o.value === value)?.label ?? "Chargement des CV…"}
                  </SelectValue>
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {options.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormItem>
        )}
      />

      <CVUploadZone />
    </div>
  )
}
