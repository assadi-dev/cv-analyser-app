"use client"

import { useFormContext, useFormState } from "react-hook-form"
import { CvDropzone } from "@/components/cv/CvDropzone"
import { Button } from "@/components/ui/Button"
import type { CvImport } from "@/hooks/useCvImport"
import type { useCvs } from "@/hooks/useCvs"
import type { AnalyseFormValues } from "../../../_lib/analyse-form.schema"
import { SavedCvField } from "./SavedCvField"

interface CvStepProps {
  saved: ReturnType<typeof useCvs>
  cvImport: CvImport
  onChoose: (cvId: string) => void
}

/** One of the user's CVs, if there are any, or a new one, which joins them and becomes the one chosen. */
export function CvStep({ saved: { cvs, isLoading, isError, isFetching, refetch }, cvImport, onChoose }: CvStepProps) {
  const { control } = useFormContext<AnalyseFormValues>()
  const { errors } = useFormState({ control, name: "cv" })
  const hasList = isLoading || cvs.length > 0

  return (
    <>
      {hasList && (
        <>
          <SavedCvField cvs={cvs} isLoading={isLoading} onChoose={onChoose} />
          <div className="flex items-center gap-3 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
            ou importer un nouveau CV
          </div>
        </>
      )}
      {isError && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-[15px] bg-warning-light px-4 py-3 text-warning-text">
          <p>Vos CV enregistrés ne se chargent pas.</p>
          <Button variant="outline" size="sm" onClick={() => void refetch()} loading={isFetching}>Réessayer</Button>
        </div>
      )}
      <CvDropzone cvImport={cvImport} error={hasList ? undefined : errors.cv?.message} />
    </>
  )
}
