"use client"

import { useState, type ComponentProps } from "react"
import { Autocomplete } from "@base-ui/react/autocomplete"
import { Check, ChevronsUpDown } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { popupItem, popupSurface } from "@/components/ui/popup-surface"
import { cn } from "@/lib/utils"

interface SuggestInputProps extends Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange"> {
  value: string
  onValueChange: (value: string) => void
  suggestions: string[]
  /** Shown when nothing matches what is typed. */
  emptyText: string
}

/** A text field with suggestions: what is typed is always kept, the list only helps. */
export function SuggestInput({ value, onValueChange, suggestions, emptyText, className, ...props }: SuggestInputProps) {
  // The whole list shows until the user types: filtering on the current value
  // would open a list holding only the choice already made.
  const [isTyping, setIsTyping] = useState(false)

  return (
    <Autocomplete.Root
      items={suggestions}
      value={value}
      onValueChange={(next, { reason }) => {
        setIsTyping(reason === "input-change")
        onValueChange(next)
      }}
      onOpenChange={(open) => {
        if (!open) setIsTyping(false)
      }}
      filter={isTyping ? undefined : null}
      openOnInputClick
    >
      <InputGroup className={className}>
        <Autocomplete.Input render={<InputGroupInput autoComplete="off" spellCheck={false} {...props} />} />
        {suggestions.length > 0 && (
          <InputGroupAddon align="inline-end" className="pointer-events-none">
            <ChevronsUpDown aria-hidden="true" />
          </InputGroupAddon>
        )}
      </InputGroup>
      {suggestions.length > 0 && (
        <Autocomplete.Portal>
          <Autocomplete.Positioner sideOffset={8} className="z-50 w-(--anchor-width) outline-none">
            <Autocomplete.Popup className={cn(popupSurface, "max-h-[min(16rem,var(--available-height))] overflow-y-auto")}>
              <Autocomplete.Empty className="px-2.5 py-2 text-muted-foreground empty:hidden">{emptyText}</Autocomplete.Empty>
              <Autocomplete.List>
                {(item: string) => (
                  <Autocomplete.Item
                    key={item}
                    value={item}
                    className={cn(popupItem, "justify-between gap-3 font-semibold break-all data-highlighted:bg-accent data-highlighted:text-accent-foreground")}
                  >
                    {item}
                    {item === value && <Check className="size-4 shrink-0 text-primary" strokeWidth={3} aria-hidden="true" />}
                  </Autocomplete.Item>
                )}
              </Autocomplete.List>
            </Autocomplete.Popup>
          </Autocomplete.Positioner>
        </Autocomplete.Portal>
      )}
    </Autocomplete.Root>
  )
}
