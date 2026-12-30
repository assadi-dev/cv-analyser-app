"use client"

import { Button } from "@/components/ui/Button"

interface ChatSuggestionsProps {
  suggestions: readonly string[]
  /** Called with the label: the label is the message. */
  onSelect: (suggestion: string) => void
  disabled?: boolean
}

/**
 * Questions sent without typing. On a phone they stay on one row that scrolls
 * sideways; `pb-1.5` leaves room for the raised edge, which that box would cut.
 */
export function ChatSuggestions({ suggestions, onSelect, disabled = false }: ChatSuggestionsProps) {
  return (
    <div
      role="group"
      aria-label="Questions suggérées"
      className="no-scrollbar flex gap-2.5 pb-1.5 max-sm:-mx-4 max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:scroll-fade-x max-sm:px-4 sm:flex-wrap"
    >
      {suggestions.map((suggestion) => (
        <Button key={suggestion} variant="outline" size="sm" disabled={disabled} onClick={() => onSelect(suggestion)}>
          {suggestion}
        </Button>
      ))}
    </div>
  )
}
