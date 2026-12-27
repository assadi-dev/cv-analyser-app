"use client"

import { Button } from "@/components/ui/Button"
import { cn } from "@/lib/utils"
import { CHAT_SUGGESTIONS } from "../../_lib/chat-suggestions"

interface ChatSuggestionsProps {
  /** Called with the suggestion's label: the label is the message. */
  onSelect: (suggestion: string) => void
  suggestions?: readonly string[]
  disabled?: boolean
  className?: string
}

/**
 * A row of questions sent without typing. It scrolls sideways when they do not
 * fit: `scroll-fade-x` fades the edge that has more to show, and `shrink-0`
 * keeps each label on one line. `pb-1` leaves room for the raised edge of the buttons,
 * which the scrolling box would otherwise cut.
 */
export function ChatSuggestions({
  onSelect,
  suggestions = CHAT_SUGGESTIONS,
  disabled = false,
  className,
}: ChatSuggestionsProps) {
  return (
    <div
      role="group"
      aria-label="Questions suggérées"
      className={cn(
        "flex w-full scroll-fade-x no-scrollbar gap-2 overflow-x-auto overscroll-x-contain pb-1",
        className,
      )}
    >
      {suggestions.map((suggestion) => (
        <Button
          key={suggestion}
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => onSelect(suggestion)}
        >
          {suggestion}
        </Button>
      ))}
    </div>
  )
}
