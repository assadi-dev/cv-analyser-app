"use client"

import { useRef, type ReactNode } from "react"
import { Check, Copy } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { useCopy } from "../../_hooks/useCopy"
import type { Demand } from "../../_types"

interface ChatCvLineProps {
  children: ReactNode
  /** The line alone, as it goes in the CV. */
  text: string
  /** The demand it answers, when the question named one. */
  demand?: Demand
  onAdded: (demandId: string) => void
}

/** A line the assistant proposes for the CV. */
export function ChatCvLine({ children, text, demand, onAdded }: ChatCvLineProps) {
  const { isCopied, copy } = useCopy()
  const copyRef = useRef<HTMLButtonElement>(null)
  return (
    <div className="mt-3">
      <blockquote className="rounded-lg border bg-card p-3 font-bold text-card-foreground">{children}</blockquote>
      <div className="mt-3 mb-1.5 flex flex-wrap items-center gap-3">
        {demand && (demand.state === "todo" || demand.state === "skipped") && (
          <Button
            onClick={() => {
              onAdded(demand.id)
              // This button goes away.
              copyRef.current?.focus({ preventScroll: true })
            }}
          >
            <Check aria-hidden="true" />
            C&apos;est ajouté à mon CV
          </Button>
        )}
        {demand?.state === "added" && (
          <Badge variant="purple">
            <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
            {demand.label} ajouté
          </Badge>
        )}
        <Button ref={copyRef} variant="outline" onClick={() => void copy(text)}>
          {isCopied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          <span aria-live="polite">{isCopied ? "Copié" : "Copier la ligne"}</span>
        </Button>
      </div>
    </div>
  )
}
