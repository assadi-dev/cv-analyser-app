"use client"

import { useRef, type ReactNode } from "react"
import { Check, Copy } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { cn } from "@/lib/utils"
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

/** A line the assistant proposes for the CV, copied from the corner of its frame. */
export function ChatCvLine({ children, text, demand, onAdded }: ChatCvLineProps) {
  const { isCopied, copy } = useCopy()
  const copyRef = useRef<HTMLButtonElement>(null)
  const canBeAdded = demand?.state === "todo" || demand?.state === "skipped"
  return (
    <div className="mt-3">
      <div className="group/line relative">
        <blockquote className="rounded-lg border bg-card p-3 pr-12 font-bold text-card-foreground">{children}</blockquote>
        {/* Nothing to hover with a finger: it stays in sight there. */}
        <Button
          ref={copyRef}
          variant="outline"
          size="icon-xs"
          aria-label={isCopied ? "Copié" : "Copier la ligne"}
          className={cn(
            "absolute top-2 right-2 size-7 rounded-[9px] border-0 opacity-0 transition-[background-color,opacity] [--tranche:0px] [&_svg:not([class*='size-'])]:size-3.5 group-hover/line:opacity-100 focus-visible:opacity-100 doigt:opacity-100",
            isCopied && "opacity-100",
          )}
          onClick={() => void copy(text)}
        >
          {isCopied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        </Button>
        <span aria-live="polite" className="sr-only">
          {isCopied ? "Copié" : ""}
        </span>
      </div>
      {demand && (canBeAdded || demand.state === "added") && (
        <div className="mt-3 mb-1.5 flex">
          {canBeAdded ? (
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
          ) : (
            <Badge variant="purple">
              <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
              {demand.label} ajouté
            </Badge>
          )}
        </div>
      )}
    </div>
  )
}
