"use client"

import { useEffect, useRef } from "react"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import type { BoardCard } from "@/types"
import { useNotesAutosave } from "../../_hooks/useNotesAutosave"
import { SheetSubView } from "./SheetSubView"

const STATE = {
  idle: "Enregistrées pendant la saisie.",
  saving: "Enregistrement",
  saved: "Enregistrées",
  failed: "Pas encore enregistrées",
}

/** The notes, written in place. There is nothing to press to keep them. */
export function NotesView({ card, subtitle, onBack }: { card: BoardCard; subtitle: string; onBack: () => void }) {
  const { text, write, saveNow, state } = useNotesAutosave(card)
  const fieldRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const field = fieldRef.current
    field?.focus()
    // To go on writing, not to start over.
    field?.setSelectionRange(field.value.length, field.value.length)
  }, [])

  return (
    <SheetSubView title="Vos notes" subtitle={subtitle} onBack={onBack} keepFocus>
      <div className="flex flex-1 flex-col gap-2">
        <Textarea
          ref={fieldRef}
          aria-label="Notes"
          aria-describedby="notes-state"
          placeholder="Une relance, une question à poser"
          value={text}
          onChange={(event) => write(event.target.value)}
          onBlur={saveNow}
          className="min-h-64 flex-1 resize-none"
        />
        <p id="notes-state" role="status" className={cn("text-sm text-muted-foreground", state === "failed" && "font-semibold text-danger-text")}>
          {STATE[state]}
        </p>
      </div>
    </SheetSubView>
  )
}
