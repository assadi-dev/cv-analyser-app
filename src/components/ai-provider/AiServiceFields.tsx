"use client"

import { useFormContext, useWatch } from "react-hook-form"
import { getAIProvider } from "@/lib/ai-provider/config"
import type { AiServiceFormValues } from "@/lib/ai-provider/schema"
import { AddressField } from "./AddressField"
import { ApiKeyField } from "./ApiKeyField"
import { ModelField } from "./ModelField"
import { ServicePicker } from "./ServicePicker"

interface AiServiceFieldsProps {
  allowLocal: boolean
  disabled: boolean
}

/** The choice of an AI service and what it needs: address, key, model. */
export function AiServiceFields({ allowLocal, disabled }: AiServiceFieldsProps) {
  const { control } = useFormContext<AiServiceFormValues>()
  const selected = useWatch({ control, name: "ai_provider" })
  const provider = selected ? getAIProvider(selected) : null

  return (
    <>
      <ServicePicker allowLocal={allowLocal} disabled={disabled} />
      {provider && (
        // The key drops what the fields keep to themselves, such as a visible key.
        <fieldset key={provider.id} disabled={disabled} className="flex min-w-0 flex-col gap-5">
          <legend className="sr-only">Réglages de {provider.label}</legend>
          {provider.hasAddress && <AddressField provider={provider} />}
          {!provider.local && <ApiKeyField provider={provider} />}
          <ModelField provider={provider} />
        </fieldset>
      )}
    </>
  )
}
