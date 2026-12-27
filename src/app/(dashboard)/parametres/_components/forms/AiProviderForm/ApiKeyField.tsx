"use client"

import { useState } from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { Key, Eye, EyeOff } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form"
import type { AiProviderFormValues } from "../../../_lib/ai-provider.schema"

const LABEL_CLS = "text-[12px] font-semibold"
const LABEL_STYLE = { color: "var(--color-text-secondary)" }

export function ApiKeyField() {
  const [showKey, setShowKey] = useState(false)
  const form = useFormContext<AiProviderFormValues>()
  const isOllama = useWatch({ control: form.control, name: "ai_provider" }) === "ollama"

  return (
    <FormField
      control={form.control}
      name="ai_api_key"
      render={({ field }) => (
        <FormItem>
          <FormLabel className={LABEL_CLS} style={LABEL_STYLE}>
            Clé API{isOllama ? " (Ollama Cloud)" : ""}
          </FormLabel>
          <InputGroup>
            <InputGroupAddon>
              <Key />
            </InputGroupAddon>
            <FormControl>
              <InputGroupInput
                type={showKey ? "text" : "password"}
                placeholder={isOllama ? "Laisser vide pour un serveur local" : "sk-••••••••••••••••••••"}
                {...field}
              />
            </FormControl>
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                onClick={() => setShowKey((v) => !v)}
                aria-label={showKey ? "Masquer la clé" : "Afficher la clé"}
              >
                {showKey ? <EyeOff /> : <Eye />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <p className="text-[11px]" style={{ color: "var(--color-text-subtle)" }}>
            {isOllama
              ? "Requise uniquement pour Ollama Cloud — laissez vide pour un serveur local. Comme les autres clés, elle doit être ressaisie à chaque enregistrement."
              : "Doit être ressaisie à chaque enregistrement, même pour changer uniquement le modèle."}
          </p>
          <FormMessage className="text-[11px]" />
        </FormItem>
      )}
    />
  )
}
