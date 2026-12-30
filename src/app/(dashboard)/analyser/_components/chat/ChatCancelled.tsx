"use client"

import { RotateCcw, Square } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { CANCELLED_MESSAGE } from "../../_lib/cancelled"

/** Under what was stopped. With `onRetry`, the question can be asked again. */
export default function ChatCancelled({ onRetry }: { onRetry?: () => void }) {
  return (
    <>
      <p className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
        <Square className="size-3.5 shrink-0" aria-hidden="true" />
        {CANCELLED_MESSAGE}
      </p>
      {onRetry && (
        <Button variant="outline" className="mt-3 mb-1.5" onClick={onRetry}>
          <RotateCcw aria-hidden="true" />
          Réessayer
        </Button>
      )}
    </>
  )
}
