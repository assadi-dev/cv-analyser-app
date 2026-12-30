"use client"

import { useState } from "react"
import { CircleCheckIcon } from "lucide-react"
import { RingSpinner } from "@/components/loading-ui/ring-spinner"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace"

interface ChatReasoningProps {
  /** What the model thought. Empty while nothing has arrived yet. */
  text: string
  /** True while the model is still thinking. */
  running: boolean
}

/**
 * The agent's thinking as one line. It starts as a plain line and becomes a
 * collapsible once text arrives, so there is nothing to open before the model
 * has written anything. It opens while the model thinks and closes when it
 * is done; if the reader opens or closes it, their choice wins.
 */
export function ChatReasoning({ text, running }: ChatReasoningProps) {
  const [open, setOpen] = useState<boolean>()

  const line = (
    <TraceLine status={running ? "running" : undefined}>
      <TraceIcon>
        {running ? <RingSpinner /> : <CircleCheckIcon />}
      </TraceIcon>
      <TraceTitle>{running ? "Réflexion en cours" : "Réflexion terminée"}</TraceTitle>
    </TraceLine>
  )

  if (text.length === 0) {
    return <Trace>{line}</Trace>
  }

  return (
    <Trace>
      <TraceCollapsible open={open ?? running} onOpenChange={setOpen}>
        <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
        <TraceCollapsibleContent className="whitespace-pre-wrap">{text}</TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
