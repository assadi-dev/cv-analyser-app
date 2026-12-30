"use client"

import { useCallback } from "react"
import { useController, useFormContext } from "react-hook-form"
import { ToggleTile, ToggleTiles } from "@/components/ui/toggle-tiles"
import { AI_PROVIDERS } from "@/lib/ai-provider/config"
import type { SavedAiService } from "@/lib/ai-provider/saved"
import { serviceDefaults, type AiServiceFormValues } from "@/lib/ai-provider/schema"
import type { AIProvider } from "@/types"

const DETAILS: Partial<Record<AIProvider, string>> = {
  ollama: "Sur votre ordinateur",
  custom: "Votre endpoint",
}

const ERROR_ID = "service-erreur"

interface ServicePickerProps {
  /** Ollama on the user's machine is out of reach of a server in production. */
  allowLocal: boolean
  disabled: boolean
  saved?: SavedAiService | null
}

export function ServicePicker({ allowLocal, disabled, saved }: ServicePickerProps) {
  const { control, reset } = useFormContext<AiServiceFormValues>()
  const { field, fieldState } = useController({ control, name: "ai_provider" })
  // When nothing is chosen, the form gives the focus to the first tile.
  const { ref: registerFocus } = field
  const setTiles = useCallback((tiles: HTMLDivElement | null) => {
    registerFocus(tiles && { focus: () => tiles.querySelector("button")?.focus() })
  }, [registerFocus])
  const providers = AI_PROVIDERS.filter(({ id, local }) => allowLocal || !local || id === saved?.provider)
  const error = fieldState.error?.message

  return (
    <div className="flex flex-col gap-2">
      <ToggleTiles<AIProvider>
        ref={setTiles}
        aria-label="Service d'IA"
        aria-describedby={error ? ERROR_ID : undefined}
        value={field.value}
        onValueChange={(id) => reset(id === saved?.provider ? saved.values : serviceDefaults(id))}
        disabled={disabled}
      >
        {providers.map(({ id, label }, index) => (
          <ToggleTile
            key={id}
            value={id}
            label={label}
            detail={id === saved?.provider ? (saved.missing ? "À compléter" : "Utilisé") : DETAILS[id]}
            // Alone on its row: it takes the whole width.
            className={index === providers.length - 1 && providers.length % 3 === 1 ? "col-span-full" : undefined}
          />
        ))}
      </ToggleTiles>
      {error && <p id={ERROR_ID} role="alert" className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  )
}
