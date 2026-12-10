"use client"

import { Mic, Square } from "lucide-react"
import { InputGroupButton } from "@/components/ui/input-group"
import { cn } from "@/lib/utils"

interface ChatDictationButtonProps {
  listening: boolean
  onToggle: () => void
  disabled?: boolean
}

/**
 * The microphone of the chat field: one click to start dictating, one to stop.
 * Its name follows what a click does, so a screen reader never has to infer it
 * from a pressed state.
 */
export function ChatDictationButton({ listening, onToggle, disabled = false }: ChatDictationButtonProps) {
  const label = listening ? "Arrêter la dictée" : "Dicter votre question"

  return (
    <InputGroupButton
      type="button"
      variant="ghost"
      size="sm"
      disabled={disabled}
      onClick={onToggle}
      title={label}
      className={cn(
        "rounded-full p-1.5! size-6.5",
        listening && "animate-pulse border-transparent! bg-[var(--color-danger-light)]! text-[var(--color-danger-text)]",
      )}
    >
      {listening ? <Square className="size-3.5 fill-current" /> : <Mic className="size-4" />}
      <span className="sr-only">{label}</span>
    </InputGroupButton>
  )
}
