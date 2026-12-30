import type { AiProviderTestError, AiProviderTestResult } from "@/api/ai-provider.api"
import type { AIProvider } from "@/types"
import { getAIProvider } from "./config"
import type { MissingSetting } from "./saved"
import type { AiServiceFormValues } from "./schema"

/** The service at the start of a sentence. */
function serviceName(id: AIProvider): string {
  return id === "custom" ? "Votre service" : getAIProvider(id).label
}

interface TestFailure {
  message: string
  /** The field to correct, when there is one. */
  field: Exclude<keyof AiServiceFormValues, "ai_provider"> | null
}

export function describeSuccess({ latency_ms }: AiProviderTestResult, provider: AIProvider): string {
  const time = latency_ms == null ? "" : ` en ${latency_ms} ms`
  return `${serviceName(provider)} répond${time}.`
}

/** Words the API's code. Its own message, technical and in English, is never shown. */
export function describeFailure(
  code: AiProviderTestError | null | undefined,
  provider: AIProvider,
  model: string,
): TestFailure {
  const name = serviceName(provider)
  const { hasAddress, local } = getAIProvider(provider)

  switch (code) {
    case "key_rejected":
      return { message: `${name} refuse cette clé. Vérifiez-la, puis réessayez.`, field: "ai_api_key" }
    case "model_not_found":
      return hasAddress && !local
        ? { message: `Votre service ne trouve pas « ${model} ». Vérifiez le nom du modèle et l'adresse.`, field: "ai_model" }
        : { message: `${name} ne trouve pas « ${model} ». Vérifiez le nom du modèle.`, field: "ai_model" }
    case "rate_limited":
      return { message: `${name} refuse la demande : quota atteint ou trop d'essais.`, field: null }
    case "timeout":
      return { message: `${name} met trop de temps à répondre. Réessayez dans un instant.`, field: null }
    case "unreachable":
      if (local) return { message: "Ollama ne répond pas. Vérifiez qu'il est lancé et que l'adresse est la bonne.", field: "ai_base_url" }
      if (hasAddress) return { message: "Votre service ne répond pas. Vérifiez son adresse.", field: "ai_base_url" }
      return { message: `${name} ne répond pas. Réessayez dans un instant.`, field: null }
    case "endpoint_refused":
      return { message: "Cette adresse n'est pas acceptée. Utilisez une adresse publique, en https.", field: "ai_base_url" }
    default:
      return { message: `Le test avec ${provider === "custom" ? "votre service" : name} a échoué. Vérifiez vos réglages, puis réessayez.`, field: null }
  }
}

/** The same failure, for settings already saved: the key is then replaced, not typed again. */
export function describeSavedFailure(result: AiProviderTestResult, provider: AIProvider, hasKey: boolean, isJustSaved: boolean): string {
  let { message } = describeFailure(result.error_code, provider, result.model)
  if (result.error_code === "key_rejected" && hasKey) message = message.replace("puis réessayez", "puis remplacez-la")
  if (!isJustSaved) return message
  // The name of a service keeps its capital.
  return message.startsWith(getAIProvider(provider).label) ? `Enregistré, mais ${message}` : butSaved(message)
}

const butSaved = (message: string) => `Enregistré, mais ${message[0]!.toLowerCase()}${message.slice(1)}`

/** A service without all it needs, and what comes of it. */
export function describeMissing(missing: MissingSetting, provider: AIProvider, isJustSaved = false): string {
  const message =
    missing === "model_missing"
      ? "Il manque le modèle. Sans lui, aucune analyse ne peut démarrer."
      : `Il manque votre clé ${getAIProvider(provider).label}. Sans elle, aucune analyse ne peut démarrer.`
  return isJustSaved ? butSaved(message) : message
}

/** What is lost when another service takes the place of the saved one. */
export function describeReplacement(from: AIProvider, to: AIProvider, hasKey: boolean): string {
  const previous = from === "custom" ? "votre service personnalisé" : getAIProvider(from).label
  return `${serviceName(to)} remplacera ${previous}${hasKey ? ", dont la clé sera effacée" : ""}.`
}

interface ModelHintParams {
  provider: AIProvider
  model: string
  models: string[]
  isLive: boolean
  isFetching: boolean
}

/** The line under the model field: where the list comes from, and whether the name is in it. */
export function describeModels({ provider, model, models, isLive, isFetching }: ModelHintParams): string {
  if (isFetching) return "Recherche des modèles en cours."

  if (provider === "custom") {
    if (!isLive) return "Le nom exact, tel que votre service le donne."
    return !model || models.includes(model)
      ? "Tapez un nom, ou choisissez un modèle annoncé par cette adresse."
      : "Ce nom n'est pas dans la liste annoncée par cette adresse. Vous pouvez quand même l'utiliser."
  }

  const { label } = getAIProvider(provider)
  if (!isLive) return "Choisissez un modèle, ou tapez son nom."
  if (model && !models.includes(model)) return `« ${model} » n'est pas proposé par ${label}. Vérifiez son nom.`
  return models.length > 1
    ? `${models.length} modèles proposés par ${label}. Tapez pour chercher.`
    : `Un seul modèle proposé par ${label}.`
}
