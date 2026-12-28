"use client"

import { CvDropzone } from "@/components/cv/CvDropzone"
import { LoadError } from "@/components/layout/LoadError"
import { useCvImport } from "@/hooks/useCvImport"
import { useCvs } from "@/hooks/useCvs"
import { useRetry } from "@/hooks/useRetry"
import { useToast } from "@/hooks/useToast"
import { MAX_CV_SIZE_MB } from "@/lib/cv-file"
import { focusVisible } from "@/lib/focus"
import { SettingsCard } from "../SettingsCard"
import { CvList } from "./CvList"
import { CvListSkeleton } from "./CvListSkeleton"

export function CvsSection() {
  const { cvs, isLoading, isError, isFetching, refetch } = useCvs()
  const { zoneRef, retry } = useRetry<HTMLDivElement>(refetch)
  const toast = useToast()
  const cvImport = useCvImport(
    (id) => {
      toast.success("CV importé")
      // Its name comes from the file: often the first thing to change.
      focusVisible(`[data-rename-cv="${id}"]`)
    },
    { isContinuous: true },
  )

  return (
    <div ref={zoneRef} tabIndex={-1} className="outline-none">
      <SettingsCard title="Vos CV" description="Celui par défaut est proposé en premier quand vous analysez une offre.">
        {isLoading ? (
          <CvListSkeleton />
        ) : isError ? (
          <LoadError title="Vos CV ne se chargent pas" onRetry={retry} isRetrying={isFetching}>
            Ils restent enregistrés. Réessayez dans un instant.
          </LoadError>
        ) : (
          <div className="flex flex-col gap-5">
            {cvs.length > 0 && <CvList cvs={cvs} />}
            <CvDropzone
              cvImport={cvImport}
              title={cvs.length > 0 ? "Glissez un nouveau CV ici" : "Glissez votre premier CV ici"}
              help={`PDF, ${MAX_CV_SIZE_MB} Mo maximum`}
            />
          </div>
        )}
      </SettingsCard>
    </div>
  )
}
