"use client"

import { ArrowRightLeft, ExternalLink, FileText, RotateCcw } from "lucide-react"
import { cvFileUrl } from "@/app/(dashboard)/parametres/_api/cvs.api"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import { Skeleton } from "@/components/ui/skeleton"
import { useCvPreview } from "../../_hooks/useCvPreview"
import { SheetSubView } from "./SheetSubView"

interface CvViewProps {
  cvId: string
  name: string
  onBack: () => void
  onChange: () => void
}

const PAGE = "aspect-[210/297] w-full rounded-md"

/** The CV sent with the candidature, as the file itself. */
export function CvView({ cvId, name, onBack, onChange }: CvViewProps) {
  const { url, isPdf, canShow, isError, isFetching, refetch } = useCvPreview(cvId)

  return (
    <SheetSubView title="Votre CV" subtitle={name} onBack={onBack}>
      {isError ? (
        <div role="alert" className={`${PAGE} flex flex-col items-center justify-center gap-4 border bg-card p-6 text-center`}>
          <p>Le fichier de ce CV ne se charge pas.</p>
          <Button variant="outline" size="sm" loading={isFetching} onClick={() => void refetch()}>
            {!isFetching && <RotateCcw aria-hidden="true" />}
            Réessayer
          </Button>
        </div>
      ) : !url ? (
        <div role="status">
          <span className="sr-only">Chargement du CV</span>
          <Skeleton className={PAGE} />
        </div>
      ) : canShow ? (
        <iframe title={`Aperçu de ${name}`} src={`${url}#toolbar=0&navpanes=0&view=FitH`} className={`${PAGE} border bg-card shadow-md`} />
      ) : (
        <div className={`${PAGE} flex max-h-80 flex-col items-center justify-center gap-3 border bg-card p-6 text-center shadow-md`}>
          <FileText className="size-10 text-primary" aria-hidden="true" />
          <b className="break-all">{name}</b>
          <p className="text-sm text-muted-foreground">
            {isPdf ? "Votre navigateur n'affiche pas les PDF dans la page." : "Seuls les PDF s'affichent dans la page."}
          </p>
        </div>
      )}
      <div className="mt-auto flex flex-wrap gap-3">
        <a href={cvFileUrl(cvId)} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline" })}>
          <ExternalLink aria-hidden="true" />
          Ouvrir le fichier
        </a>
        <Button variant="outline" onClick={onChange}>
          <ArrowRightLeft aria-hidden="true" />
          Changer de CV
        </Button>
      </div>
    </SheetSubView>
  )
}
