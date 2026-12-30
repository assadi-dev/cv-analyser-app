"use client"

import { useState } from "react"
import { ExternalLink, Eye, EyeOff, KeyRound } from "lucide-react"
import { useFormContext } from "react-hook-form"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import type { AIProviderConfig } from "@/lib/ai-provider/config"
import type { AiServiceFormValues } from "@/lib/ai-provider/schema"

export function ApiKeyField({ provider }: { provider: AIProviderConfig }) {
  const { control } = useFormContext<AiServiceFormValues>()
  const [isVisible, setIsVisible] = useState(false)
  const Icon = isVisible ? EyeOff : Eye

  return (
    <FormField
      control={control}
      name="ai_api_key"
      render={({ field, fieldState }) => (
        <FormItem>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <FormLabel>{provider.isKeyOptional ? "Clé API (facultatif)" : "Clé API"}</FormLabel>
            {provider.keyUrl && (
              <a
                href={provider.keyUrl}
                target="_blank"
                rel="noreferrer"
                className="zone-tactile relative flex items-center gap-1.5 rounded-sm text-sm font-bold text-accent-foreground underline underline-offset-4"
              >
                Obtenir une clé {provider.label}
                <ExternalLink className="size-3.5" aria-hidden="true" />
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            )}
          </div>
          <InputGroup>
            <InputGroupAddon>
              <KeyRound aria-hidden="true" />
            </InputGroupAddon>
            <FormControl>
              <InputGroupInput
                type={isVisible ? "text" : "password"}
                // Not a password of this site: "off" alone is ignored by password managers.
                autoComplete="new-password"
                spellCheck={false}
                placeholder="Collez votre clé"
                {...field}
              />
            </FormControl>
            <InputGroupAddon align="inline-end" className="pr-2.5">
              <button
                type="button"
                onClick={() => setIsVisible((visible) => !visible)}
                aria-label={isVisible ? "Masquer la clé" : "Afficher la clé"}
                className="zone-tactile relative flex size-9 cursor-pointer items-center justify-center rounded-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-accent-foreground"
              >
                <Icon className="size-5" aria-hidden="true" />
              </button>
            </InputGroupAddon>
          </InputGroup>
          {!fieldState.error && (
            <FormDescription>
              {provider.id === "custom" ? "Laissez vide si votre service n'en demande pas. " : "Vous pouvez l'ajouter plus tard. "}
              Elle est chiffrée dès l&apos;enregistrement.
            </FormDescription>
          )}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
