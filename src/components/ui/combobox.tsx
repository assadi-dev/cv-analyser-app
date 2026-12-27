"use client"

import { forwardRef, useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react"
import { Check, ChevronDown } from "lucide-react"
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"
import { fieldSurface } from "@/components/ui/field-surface"
import { popupItem } from "@/components/ui/popup-surface"
import { cn } from "@/lib/utils"

const OPTION = "shrink-0 gap-2 hover:bg-accent focus-visible:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"

interface ComboboxProps extends Omit<ComponentPropsWithoutRef<"button">, "value" | "onChange" | "defaultValue"> {
  value: string
  onChange: (value: string) => void
  options: string[]
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
}

/**
 * A searchable dropdown that also accepts a free-text value outside `options`
 * (e.g. a self-hosted Ollama model not in our static list) — unlike a plain
 * Select, the typed query itself is always a valid, submittable value.
 *
 * Forwards its ref/id/aria-* props to the trigger button so it can be used
 * inside a shadcn <FormControl> like any other form field.
 */
export const Combobox = forwardRef<HTMLButtonElement, ComboboxProps>(function Combobox(
  {
    value,
    onChange,
    options,
    placeholder = "Sélectionner...",
    searchPlaceholder = "Rechercher ou saisir une valeur...",
    emptyText = "Aucun résultat.",
    className,
    disabled,
    ...triggerProps
  },
  ref
) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState(value)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) setQuery(value)
  }, [open, value])

  const normalizedQuery = query.trim()
  const filtered = options.filter((o) => o.toLowerCase().includes(normalizedQuery.toLowerCase()))
  const hasExactMatch = options.some((o) => o.toLowerCase() === normalizedQuery.toLowerCase())

  function commit(next: string) {
    onChange(next)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        ref={ref}
        disabled={disabled}
        className={cn(
          fieldSurface,
          "flex h-11 w-full cursor-pointer items-center justify-between gap-2 px-3.5 text-left",
          !value && "text-muted-foreground",
          className
        )}
        {...triggerProps}
      >
        <span className="truncate">{value || placeholder}</span>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label={searchPlaceholder}
        initialFocus={inputRef}
        className="flex w-(--anchor-width) min-w-[240px] flex-col gap-1.5"
      >
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && normalizedQuery) {
              e.preventDefault()
              commit(normalizedQuery)
            }
          }}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className={cn(fieldSurface, "h-9 w-full rounded-[10px] px-2.5 doigt:h-11")}
        />
        <div className="max-h-[220px] overflow-y-auto flex flex-col gap-0.5">
          {filtered.length === 0 && (
            <p className="px-2.5 py-1.5 text-sm text-muted-foreground">{emptyText}</p>
          )}
          {filtered.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => commit(option)}
              className={cn(popupItem, OPTION)}
            >
              <Check className={cn("size-4 shrink-0 text-primary", option !== value && "opacity-0")} strokeWidth={3} aria-hidden="true" />
              <span className="truncate">{option}</span>
            </button>
          ))}
          {normalizedQuery && !hasExactMatch && (
            <button
              type="button"
              onClick={() => commit(normalizedQuery)}
              className={cn(popupItem, OPTION, "font-semibold text-primary")}
            >
              Utiliser « {normalizedQuery} »
            </button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
})
