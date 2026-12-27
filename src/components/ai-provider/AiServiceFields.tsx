"use client"

import { useFormContext, useWatch } from "react-hook-form"
import { getAIProvider } from "@/lib/ai-provider/config"
import { describeReplacement } from "@/lib/ai-provider/messages"
import { canKeepKey, type SavedAiService } from "@/lib/ai-provider/saved"
import type { AiServiceFormValues } from "@/lib/ai-provider/schema"
import { AddressField } from "./AddressField"
import { ApiKeyField } from "./ApiKeyField"
import { KeptKey } from "./KeptKey"
import { ModelField } from "./ModelField"
import { ServiceNotice } from "./ServiceNotice"
import { ServicePicker } from "./ServicePicker"

interface AiServiceFieldsProps {
  allowLocal: boolean
  disabled: boolean
  /** The service in use, when the user already chose one. */
  saved?: SavedAiService | null
  /** Its key goes with what the fields hold. */
  isKeyKept?: boolean
  onReplaceKey?: () => void
}

/** The choice of an AI service and what it needs: address, key, model. */
export function AiServiceFields({ allowLocal, disabled, saved, isKeyKept = false, onReplaceKey }: AiServiceFieldsProps) {
  const { control } = useFormContext<AiServiceFormValues>()
  const [selected, address] = useWatch({ control, name: ["ai_provider", "ai_base_url"] })
  const provider = selected ? getAIProvider(selected) : null
  const isSaved = saved != null && saved.provider === provider?.id
  // Never sent to another address than the one it was given for.
  const isKeyLeftBehind = isSaved && saved.hasKey && !canKeepKey(saved, { ai_provider: saved.provider, ai_base_url: address })

  return (
    <>
      <ServicePicker allowLocal={allowLocal} disabled={disabled} saved={saved} />
      {saved && provider && !isSaved && (
        <ServiceNotice>{describeReplacement(saved.provider, provider.id, saved.hasKey)}</ServiceNotice>
      )}
      {provider && (
        // The key drops what the fields keep to themselves, such as a visible key.
        <fieldset key={provider.id} disabled={disabled} className="flex min-w-0 flex-col gap-5">
          <legend className="sr-only">Réglages de {provider.label}</legend>
          {provider.hasAddress && <AddressField provider={provider} />}
          {isKeyLeftBehind && <ServiceNotice>La clé enregistrée ne vaut que pour l&apos;ancienne adresse. Saisissez-la de nouveau.</ServiceNotice>}
          {!provider.local && (isKeyKept ? <KeptKey onReplace={onReplaceKey} /> : <ApiKeyField provider={provider} />)}
          <ModelField provider={provider} isKeyKept={isKeyKept} isSaved={isSaved} />
        </fieldset>
      )}
    </>
  )
}
