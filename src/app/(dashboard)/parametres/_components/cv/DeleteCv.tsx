"use client"

import { useEffect, useRef } from "react"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import type { CVSummary } from "@/types"

interface DeleteCvProps {
  cv: CVSummary
  isPending: boolean
  onCancel: () => void
  onConfirm: () => void
}

/** The question asked in the list, in place of the CV. Escape means "no". */
export function DeleteCv({ cv, isPending, onCancel, onConfirm }: DeleteCvProps) {
  const keepRef = useRef<HTMLButtonElement>(null)
  useEffect(() => keepRef.current?.focus(), [])

  return (
    <div
      role="alertdialog"
      aria-labelledby="delete-cv-title"
      aria-describedby="delete-cv-text"
      onKeyDown={(event) => event.key === "Escape" && !isPending && onCancel()}
      className="flex flex-wrap items-center gap-3"
    >
      <div className="min-w-0 flex-1 basis-56">
        <p id="delete-cv-title" className="font-bold wrap-anywhere">Supprimer {cv.name} ?</p>
        <p id="delete-cv-text" className="text-pretty text-muted-foreground">Vos candidatures et vos analyses restent, sans ce CV.</p>
      </div>
      <div className="flex gap-3 max-sm:w-full max-sm:*:flex-1">
        <Button ref={keepRef} variant="outline" onClick={onCancel} disabled={isPending}>Garder</Button>
        <Button variant="danger" onClick={onConfirm} loading={isPending}>
          {!isPending && <Trash2 aria-hidden="true" />}
          Supprimer
        </Button>
      </div>
    </div>
  )
}
