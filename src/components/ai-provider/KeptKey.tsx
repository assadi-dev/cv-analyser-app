"use client"

import { useId } from "react"
import { Check, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/Button"

/** In place of the key field: a key is saved, and never shown again. */
export function KeptKey({ onReplace }: { onReplace?: () => void }) {
  const titleId = useId()
  return (
    <div className="flex flex-col gap-2">
      <span id={titleId} className="text-sm font-medium">Clé API</span>
      <div
        role="group"
        aria-labelledby={titleId}
        className="flex flex-wrap items-center justify-between gap-3 rounded-[15px] border-2 border-contour px-4 pt-2.5 pb-3"
      >
        <span className="flex items-center gap-2.5 font-semibold">
          <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-3.5" strokeWidth={3.5} />
          </span>
          Clé enregistrée et chiffrée
        </span>
        <Button variant="outline" size="sm" data-replace-key onClick={onReplace}>
          <RefreshCw aria-hidden="true" />
          Remplacer
        </Button>
      </div>
    </div>
  )
}
