import { getAIProvider } from "@/lib/ai-provider/config"
import { CV_TOO_LARGE } from "@/lib/cv-file"
import type { AnalyseFailure } from "@/store/analyse.store"
import { STEPS } from "./analyse-steps"

/** What gets the user out of it. */
export type FailureWayOut = "key" | "settings" | "retry" | "edit"

export interface FailureText {
  title: string
  text: string
  wayOut: FailureWayOut
}

/** No answer, or cut before its end: the network, or the server gone. */
export const CONNECTION_LOST = "CONNECTION_LOST"

/** The service answered, but never with scores or advice that could be read. */
export const UNUSABLE_ANSWER = "unusable_answer"

/** Codes of a CV to replace: said under its field, not as a failure of the analysis. */
const CV_CODES = ["CV_TEXT_UNREADABLE", "FILE_TOO_LARGE", "UNSUPPORTED_FILE_TYPE"]

/** Why this CV is refused, or null when the CV is not at fault. */
export function describeCvError(code: string): string | null {
  if (!CV_CODES.includes(code)) return null
  if (code === "FILE_TOO_LARGE") return CV_TOO_LARGE
  if (code === "UNSUPPORTED_FILE_TYPE") return "Ce fichier n'est pas un PDF."
  return "Aucun texte lisible dans ce CV : c'est peut-être un scan. Choisissez-en un autre, ou importez une version dont le texte peut être sélectionné."
}

/** Words the API's codes. Its own message, technical and in English, is never shown. */
export function describeFailure({ code, cause, provider, step }: AnalyseFailure): FailureText {
  const isLocal = provider ? getAIProvider(provider).local : false
  const name = !provider || provider === "custom" ? "Votre service d'IA" : getAIProvider(provider).label

  if (code === "NOT_FOUND") {
    return { title: "Ce CV ou cette candidature n'existe plus", text: "Choisissez un autre CV, puis relancez.", wayOut: "edit" }
  }
  if (code === CONNECTION_LOST) {
    return { title: "La connexion a été coupée", text: "Vérifiez votre accès à internet, puis relancez.", wayOut: "retry" }
  }

  switch (cause) {
    case "key_rejected":
      return { title: `${name} a refusé votre clé`, text: "Elle a peut-être expiré ou été révoquée. Vérifiez-la, puis relancez.", wayOut: "key" }
    case "service_missing":
      return { title: "Vous n'avez pas encore choisi de service d'IA", text: "Choisissez-en un dans les paramètres, puis relancez.", wayOut: "settings" }
    case "model_missing":
      return { title: "Il manque le modèle de votre service d'IA", text: "Choisissez-le dans les paramètres, puis relancez.", wayOut: "settings" }
    case "key_missing":
      return {
        title: provider && provider !== "custom" ? `Il manque votre clé ${name}` : "Il manque la clé de votre service d'IA",
        text: "Ajoutez-la dans les paramètres, ou choisissez un autre service, puis relancez.",
        wayOut: "settings",
      }
    case "model_not_found":
      return { title: `${name} ne trouve pas votre modèle`, text: "Choisissez-en un autre dans les paramètres, puis relancez.", wayOut: "settings" }
    case "endpoint_refused":
      return { title: "L'adresse de votre service d'IA n'est pas acceptée", text: "Il faut une adresse publique, en https. Corrigez-la, puis relancez.", wayOut: "settings" }
    case "unreachable":
      return isLocal
        ? { title: `${name} ne répond pas`, text: "Vérifiez qu'il est lancé, puis relancez.", wayOut: "retry" }
        : { title: `${name} ne répond pas`, text: "Relancez dans un instant. Si l'erreur revient, vérifiez vos réglages dans les paramètres.", wayOut: "retry" }
    case "timeout":
      return { title: `${name} met trop de temps à répondre`, text: "Relancez dans un instant.", wayOut: "retry" }
    case "rate_limited":
      return { title: `${name} refuse la demande`, text: "Quota atteint, ou trop de demandes à la fois. Attendez un peu, puis relancez.", wayOut: "retry" }
    // The API already asked twice: another model is the surest way out.
    case UNUSABLE_ANSWER:
      return { title: `${name} n'a pas donné de ${step === "recommendations" ? "conseils" : "note"}`, text: "Sa réponse était illisible, même après un second essai. Choisissez un autre modèle, souvent un plus grand, ou relancez.", wayOut: "settings" }
  }

  const during = STEPS.find(({ id }) => id === step)?.failure ?? "l'analyse"
  return {
    title: `Une erreur est survenue pendant ${during}`,
    text: "Relancez dans un instant. Si l'erreur revient, testez votre service d'IA dans les paramètres.",
    wayOut: "retry",
  }
}
