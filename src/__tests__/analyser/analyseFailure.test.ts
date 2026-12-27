import { describe, it, expect } from "vitest"

import { CONNECTION_LOST, describeCvError, describeFailure } from "../../app/(dashboard)/analyser/_lib/analyse-failure"

const AI = "AI_PROVIDER_ERROR"

describe("describeFailure", () => {
  it.each([
    ["key_rejected", "key"],
    ["key_missing", "settings"],
    ["model_not_found", "settings"],
    ["endpoint_refused", "settings"],
    ["unreachable", "retry"],
    ["timeout", "retry"],
    ["rate_limited", "retry"],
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

  it("tells the network from the service, and sends back to the form for a CV gone", () => {
    expect(describeFailure({ code: CONNECTION_LOST, step: null }).title).toBe("La connexion a été coupée")
    expect(describeFailure({ code: "NOT_FOUND", step: null }).wayOut).toBe("edit")
  })
})

describe("describeCvError", () => {
  it("speaks of the CV only when the CV is at fault", () => {
    expect(describeCvError("CV_TEXT_UNREADABLE", new File([], "cv.pdf"))).toMatch(/^Aucun texte lisible dans ce PDF/)
    expect(describeCvError("CV_TEXT_UNREADABLE", "cv-1")).toMatch(/^Aucun texte lisible dans ce CV/)
    expect(describeCvError("FILE_TOO_LARGE", null)).toBe("Ce fichier dépasse 5 Mo.")
    expect(describeCvError(AI, "cv-1")).toBeNull()
  })
})
