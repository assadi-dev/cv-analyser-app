"use client"

import { Loader2 } from "lucide-react"
import type { UseAiModelsResult } from "../../../_hooks/useAiModels"

interface ModelsStatusHintProps {
  models: UseAiModelsResult
  providerLabel: string
  currentModel: string
}

/** One line under the model field saying where the list comes from and whether it can be trusted. */
export function ModelsStatusHint({ models, providerLabel, currentModel }: ModelsStatusHintProps) {
  if (models.isFetching) {
    return (
      <p className="flex items-center gap-1.5 text-[11px]" style={{ color: "var(--color-text-subtle)" }}>
        <Loader2 size={11} className="animate-spin" />
        Récupération des modèles chez {providerLabel}…
      </p>
    )
  }

  if (models.errorMessage) {
    return (
      <p className="text-[11px]" style={{ color: "var(--color-danger-text)" }}>
        {models.errorMessage} — liste par défaut affichée.
      </p>
    )
  }

  if (models.isLive) {
    const unknownModel = currentModel !== "" && !models.models.includes(currentModel)
    return unknownModel ? (
      <p className="text-[11px]" style={{ color: "var(--color-danger-text)" }}>
        « {currentModel} » n&apos;est pas proposé par {providerLabel} — choisissez un modèle de la liste.
      </p>
    ) : (
      <p className="text-[11px]" style={{ color: "var(--color-text-subtle)" }}>
        {models.models.length} modèles disponibles chez {providerLabel}.
      </p>
    )
  }

  if (!models.canFetch) {
    return (
      <p className="text-[11px]" style={{ color: "var(--color-text-subtle)" }}>
        Renseignez la clé API pour charger la liste réelle des modèles.
      </p>
    )
  }

  return null
}
