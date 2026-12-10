"use client"

import { InputGroupButton } from "@/components/ui/input-group"
import { cn } from "@/lib/utils"
import { contextLevel, contextSummary, ringFill, type ContextLevel } from "../../_lib/chat-context"
import type { ChatContextApiResponse } from "../../_types/api"

const RADIUS = 7
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const LEVEL_STROKE: Record<ContextLevel, string> = {
  ok: "stroke-primary",
  high: "stroke-warning-text",
  full: "stroke-danger",
}

interface ChatContextButtonProps {
  context: ChatContextApiResponse | undefined
  isLoading: boolean
  onClick: () => void
}

/**
 * A small ring showing how full the model's context window is; a click opens
 * the details. With no known window there is no share to draw, so the ring
 * stays empty instead of guessing one.
 */
export function ChatContextButton({ context, isLoading, onClick }: ChatContextButtonProps) {
  const percent = context?.usage_percent ?? null
  const label = contextSummary(context)

  return (
    <InputGroupButton
      type="button"
      variant="ghost"
      size="sm"
      onClick={onClick}
      title={label}
      aria-haspopup="dialog"
      className="rounded-full p-1.5! size-6.5"
    >
      <svg
        viewBox="0 0 18 18"
        aria-hidden="true"
        data-slot="context-ring"
        className={cn("size-[18px] -rotate-90", isLoading && "animate-pulse")}
      >
        <circle cx="9" cy="9" r={RADIUS} fill="none" strokeWidth="2.5" className="stroke-border" />
        <circle
          cx="9"
          cy="9"
          r={RADIUS}
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={`${(ringFill(percent) / 100) * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
          className={cn("transition-[stroke-dasharray] duration-500", LEVEL_STROKE[contextLevel(percent)])}
        />
      </svg>
      <span className="sr-only">{label}</span>
    </InputGroupButton>
  )
}
