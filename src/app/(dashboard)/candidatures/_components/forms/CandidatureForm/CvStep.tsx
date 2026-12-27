"use client"

import { useCvs } from "@/hooks/useCvs"
import { cvOptions } from "@/components/cv/cv-options"
import type { CvImport } from "@/hooks/useCvImport"
import { ChoiceField } from "./ChoiceField"
import { CvDropzone } from "@/components/cv/CvDropzone"

/** A CV already there, or a new one: imported at once, it becomes the one chosen. */
export function CvStep({ cvImport }: { cvImport: CvImport }) {
  const { cvs } = useCvs()
  return (
    <>
      <ChoiceField
        name="cv_id"
        label="Choisir un CV enregistré"
        none="Aucun CV sélectionné"
        options={cvOptions(cvs)}
        fallback="Chargement des CV"
      />
      <div className="flex items-center gap-3 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        ou importer un nouveau CV
      </div>
      <CvDropzone cvImport={cvImport} />
    </>
  )
}
