"use client"

import { useFormContext } from "react-hook-form"
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form"
import { Combobox } from "@/components/ui/combobox"
import type { UseAiModelsResult } from "../../../_hooks/useAiModels"
import type { AiProviderFormValues } from "../../../_lib/ai-provider.schema"
import { ModelsStatusHint } from "./ModelsStatusHint"

interface ModelSelectFieldProps {
  models: UseAiModelsResult
  providerLabel: string
}

export function ModelSelectField({ models, providerLabel }: ModelSelectFieldProps) {
  const form = useFormContext<AiProviderFormValues>()

  return (
    <FormField
      control={form.control}
      name="ai_model"
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-[12px] font-semibold" style={{ color: "var(--color-text-secondary)" }}>
            Modèle par défaut
          </FormLabel>
          <FormControl>
            <Combobox
              value={field.value}
              onChange={field.onChange}
              options={models.models}
              placeholder="Sélectionner un modèle"
              searchPlaceholder="Rechercher ou saisir un modèle..."
              emptyText="Aucun modèle correspondant — vous pouvez saisir le vôtre."
            />
          </FormControl>
          <ModelsStatusHint models={models} providerLabel={providerLabel} currentModel={field.value} />
          <FormMessage className="text-[11px]" />
        </FormItem>
      )}
    />
  )
}
