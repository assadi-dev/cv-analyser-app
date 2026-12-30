"use client"

import { useState, type DragEvent } from "react"
import { Check, FileUp } from "lucide-react"
import { RingSpinner } from "@/components/loading-ui/ring-spinner"
import { Button } from "@/components/ui/Button"
import { MAX_CV_SIZE_MB } from "@/lib/cv-file"
import { focusVisible } from "@/lib/focus"
import { cn } from "@/lib/utils"
import type { CvImport } from "@/hooks/useCvImport"

const ZONE = "flex min-h-48 flex-1 flex-col items-center justify-center gap-3 rounded-[18px] border-2 p-6 text-center"
const DISC = "flex size-14 items-center justify-center rounded-full"

interface CvDropzoneProps {
  cvImport: CvImport
  title?: string
  help?: string
  /** Why the form around needs a file. What went wrong with the last one comes first. */
  error?: string
}

/** Drop or choose a PDF; the form around can also take a pasted one. A real file field: Tab reaches it, Space opens it. */
export function CvDropzone({
  cvImport: { state, importFile, reset },
  title = "Glissez votre CV ici",
  help = `PDF, ${MAX_CV_SIZE_MB} Mo maximum. Vous pouvez aussi le coller.`,
  error,
}: CvDropzoneProps) {
  const [isOver, setIsOver] = useState(false)

  function again() {
    reset()
    focusVisible("[data-cv-file]")
  }

  if (state.phase === "importing") {
    return (
      <div role="status" className={cn(ZONE, "border-contour bg-muted")}>
        <RingSpinner className="size-10 text-primary" />
        <p className="flex flex-col gap-0.5">
          <b className="text-lg break-all">{state.fileName}</b>
          <span className="text-muted-foreground">Importation en cours</span>
        </p>
      </div>
    )
  }

  if (state.phase === "done") {
    return (
      <div role="status" className={cn(ZONE, "border-primary bg-secondary")}>
        <span aria-hidden="true" className={cn(DISC, "bg-primary text-primary-foreground")}>
          <Check className="size-7" strokeWidth={3} />
        </span>
        <p className="flex flex-col gap-0.5">
          <b className="text-lg break-all">{state.fileName}</b>
          <span className="text-neutral-text">Importé, et ajouté à vos CV enregistrés</span>
        </p>
        <Button variant="outline" size="sm" onClick={again}>Importer un autre fichier</Button>
      </div>
    )
  }

  const problem = state.error ?? error

  function drop(event: DragEvent) {
    event.preventDefault()
    setIsOver(false)
    void importFile(event.dataTransfer.files[0])
  }

  return (
    <div className="flex flex-1 flex-col gap-2">
      <label
        onDragOver={(event) => {
          event.preventDefault()
          setIsOver(true)
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) setIsOver(false)
        }}
        onDrop={drop}
        className={cn(
          ZONE,
          "relative cursor-pointer border-dashed border-input bg-muted transition-colors hover:border-primary hover:bg-secondary",
          "outline-offset-2 outline-ring has-focus-visible:outline-2",
          isOver && "border-solid border-primary bg-secondary",
        )}
      >
        <span aria-hidden="true" className={cn(DISC, "bg-card text-primary")}>
          <FileUp className="size-7" />
        </span>
        <span className="flex flex-col gap-0.5">
          <b className="text-lg">{isOver ? "Déposez votre CV ici" : title}</b>
          <span className="text-neutral-text">
            ou <span className="font-bold text-accent-foreground underline underline-offset-4">parcourez vos fichiers</span>
          </span>
        </span>
        <span id="cv-file-help" className="text-sm text-neutral-text">{help}</span>
        <input
          type="file"
          data-cv-file
          accept=".pdf,application/pdf"
          aria-label="Importer un CV en PDF"
          aria-describedby={problem ? "cv-file-help cv-file-error" : "cv-file-help"}
          aria-invalid={problem ? true : undefined}
          onChange={(event) => {
            void importFile(event.target.files?.[0])
            // The same file can be chosen again.
            event.target.value = ""
          }}
          className="sr-only"
        />
      </label>
      {problem && <p id="cv-file-error" role="alert" className="text-sm font-medium text-destructive">{problem}</p>}
    </div>
  )
}
