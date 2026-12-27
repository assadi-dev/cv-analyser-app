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
      size="icon-sm"
      disabled={disabled}
      onClick={onToggle}
      title={label}
      className={cn(listening && "border-primary bg-primary-light text-primary")}
    >
      {listening ? <Square className="fill-current" /> : <Mic />}
      <span className="sr-only">{label}</span>
    </InputGroupButton>
  )
}
