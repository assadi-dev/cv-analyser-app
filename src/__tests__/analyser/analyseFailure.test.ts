import { describe, it, expect } from "vitest"

import { CONNECTION_LOST, describeCvError, describeFailure } from "../../app/(dashboard)/analyser/_lib/analyse-failure"

const AI = "AI_PROVIDER_ERROR"

describe("describeFailure", () => {
  it.each([
    ["key_rejected", "key"],
    ["service_missing", "settings"],
    ["model_missing", "settings"],
    ["key_missing", "settings"],
    ["model_not_found", "settings"],
    ["endpoint_refused", "settings"],
    ["unreachable", "retry"],
    ["timeout", "retry"],
    ["rate_limited", "retry"],
    ["unusable_answer", "settings"],
    ["unknown", "retry"],
  ] as const)("gives a way out of %s: %s", (cause, wayOut) => {
    expect(describeFailure({ code: AI, cause, provider: "openai", step: "scoring" }).wayOut).toBe(wayOut)
  })

  it("names the service, and asks to start the one on the computer", () => {
    expect(describeFailure({ code: AI, cause: "key_rejected", provider: "openai", step: null }).title).toBe("OpenAI a refusé votre clé")
    expect(describeFailure({ code: AI, cause: "unreachable", provider: "ollama", step: null })).toMatchObject({
      title: "Ollama ne répond pas",
      text: "Vérifiez qu'il est lancé, puis relancez.",
    })
    expect(describeFailure({ code: AI, cause: "timeout", provider: "custom", step: null }).title).toMatch(/^Votre service d'IA/)
  })

  it("says that the model gave no score, without blaming the connection", () => {
    expect(describeFailure({ code: AI, cause: "unusable_answer", provider: "mistral", step: "scoring" }).title).toBe(
      "Mistral n'a pas donné de note",
    )
    expect(describeFailure({ code: AI, cause: "unusable_answer", provider: "mistral", step: "recommendations" }).title).toBe(
      "Mistral n'a pas donné de conseils",
    )
  })

  it("says what an unfinished service lacks, even when it is not named", () => {
    const title = (cause: string, provider?: "openai") => describeFailure({ code: AI, cause, provider, step: null }).title
    expect(title("key_missing", "openai")).toBe("Il manque votre clé OpenAI")
    expect(title("key_missing")).toBe("Il manque la clé de votre service d'IA")
    expect(title("service_missing")).toBe("Vous n'avez pas encore choisi de service d'IA")
    expect(title("model_missing")).toBe("Il manque le modèle de votre service d'IA")
  })

  it("tells the network from the service, and sends back to the form for a CV gone", () => {
    expect(describeFailure({ code: CONNECTION_LOST, step: null }).title).toBe("La connexion a été coupée")
    expect(describeFailure({ code: "NOT_FOUND", step: null }).wayOut).toBe("edit")
  })
})

describe("describeCvError", () => {
  it("speaks of the CV only when the CV is at fault", () => {
    expect(describeCvError("CV_TEXT_UNREADABLE")).toMatch(/^Aucun texte lisible dans ce CV/)
    expect(describeCvError("FILE_TOO_LARGE")).toBe("Ce fichier dépasse 5 Mo.")
    expect(describeCvError(AI)).toBeNull()
  })
})
