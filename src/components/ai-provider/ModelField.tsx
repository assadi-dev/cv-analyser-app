"use client"

import { useEffect } from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { SuggestInput } from "@/components/ui/suggest-input"
import { useAiModels } from "@/hooks/useAiModels"
import type { AIProviderConfig } from "@/lib/ai-provider/config"
import { describeModels } from "@/lib/ai-provider/messages"
import type { AiServiceFormValues } from "@/lib/ai-provider/schema"

interface ModelFieldProps {
  provider: AIProviderConfig
  /** The saved key can list the models. */
  isKeyKept: boolean
  /** The model comes from the saved settings: never replaced by another one. */
  isSaved: boolean
}

export function ModelField({ provider, isKeyKept, isSaved }: ModelFieldProps) {
  const { control, setValue, getFieldState, getValues } = useFormContext<AiServiceFormValues>()
  // Not watch(): the React compiler would keep its first result.
  const [apiKey, baseUrl] = useWatch({ control, name: ["ai_api_key", "ai_base_url"] })
  const { models, isLive, isFetching } = useAiModels({
    provider: provider.id,
    apiKey,
    baseUrl,
    savedProvider: isKeyKept ? provider.id : undefined,
  })

  // The model proposed first is a guess: Ollama only runs those installed on it.
  useEffect(() => {
    const [first] = models
    if (!provider.local || isSaved || !isLive || !first) return
    if (getFieldState("ai_model").isDirty || models.includes(getValues("ai_model"))) return
    setValue("ai_model", first)
  }, [provider.local, isSaved, isLive, models, getFieldState, getValues, setValue])

  return (
    <FormField
      control={control}
      name="ai_model"
      render={({ field: { onChange, ...field }, fieldState }) => (
        <FormItem>
          <FormLabel>Modèle</FormLabel>
          <FormControl>
            <SuggestInput
              suggestions={models}
              onValueChange={onChange}
              placeholder={provider.id === "custom" ? "Tapez le nom du modèle" : "Choisir un modèle"}
              emptyText="Aucun modèle de ce nom. Vous pouvez quand même l'utiliser."
              {...field}
            />
          </FormControl>
          {!fieldState.error && (
            <FormDescription className="wrap-anywhere">
              {describeModels({ provider: provider.id, model: field.value.trim(), models, isLive, isFetching })}
            </FormDescription>
          )}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
