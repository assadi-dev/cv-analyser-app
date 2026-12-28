import { describe, expect, it, vi } from "vitest"
import { describeCv } from "@/app/(dashboard)/parametres/_lib/describe-cv"
import { describeSignInMethods } from "@/app/(dashboard)/parametres/_lib/sign-in-methods"
import { describeReplacement, describeSavedFailure } from "@/lib/ai-provider/messages"
import { canKeepKey, toSavedService } from "@/lib/ai-provider/saved"
import { platformChoices } from "@/lib/platforms"
import type { CVSummary, User } from "@/types"

describe("a saved key", () => {
  const service = (fields: Partial<User>) =>
    toSavedService({ ai_model: "m", ai_base_url: null, has_ai_key: true, ai_configured: true, ...fields } as User)

  it("only goes with its service and its address", () => {
    const custom = service({ ai_provider: "custom", ai_base_url: "https://a.example/v1" })
    expect(canKeepKey(custom, { ai_provider: "custom", ai_base_url: "https://a.example/v1/" })).toBe(true)
    expect(canKeepKey(custom, { ai_provider: "custom", ai_base_url: "https://b.example/v1" })).toBe(false)
    expect(canKeepKey(custom, { ai_provider: "openai", ai_base_url: "" })).toBe(false)
    expect(canKeepKey(service({ ai_provider: "openai" }), { ai_provider: "openai", ai_base_url: "" })).toBe(true)
    expect(canKeepKey(service({ ai_provider: "openai", has_ai_key: false }), { ai_provider: "openai", ai_base_url: "" })).toBe(false)
  })

  it("belongs to nobody while the service was never chosen", () => {
    expect(service({ ai_provider: null })).toBeNull()
  })

  it("is only missing for a service that needs one", () => {
    expect(service({ ai_provider: "openai", has_ai_key: false })?.missing).toBe("key_missing")
    expect(service({ ai_provider: "openai", ai_model: null })?.missing).toBe("model_missing")
    for (const ai_provider of ["ollama", "custom"] as const) expect(service({ ai_provider, has_ai_key: false })?.missing).toBeNull()
  })
})

it("words a failure after the settings were saved", () => {
  const failure = (error_code: "unreachable" | "failed") => ({ success: false, provider: "custom" as const, model: "m", message: "", latency_ms: null, error_code })
  expect(describeSavedFailure(failure("unreachable"), "custom", true, true)).toBe("Enregistré, mais votre service ne répond pas. Vérifiez son adresse.")
  expect(describeSavedFailure(failure("unreachable"), "ollama", false, true)).toMatch(/^Enregistré, mais Ollama ne répond pas/)
  expect(describeSavedFailure(failure("failed"), "groq", true, false)).toMatch(/^Le test avec Groq a échoué/)
  expect(describeReplacement("ollama", "custom", false)).toBe("Votre service remplacera Ollama.")
})

it("describes a CV", () => {
  const cv = { mime_type: "application/pdf", file_size_kb: 214, created_at: "2026-12-03T10:00:00" } as CVSummary
  expect(describeCv(cv, new Date(2026, 11, 27))).toBe("PDF, 214 Ko, ajouté le 3 décembre")
  expect(describeCv({ ...cv, file_size_kb: 1536 }, new Date(2026, 11, 3, 20))).toBe("PDF, 1,5 Mo, ajouté aujourd'hui")
  expect(describeCv(cv, new Date(2027, 0, 2))).toBe("PDF, 214 Ko, ajouté le 3 décembre 2026")
})

it("lists the favorite platforms first, the others in the usual order", () => {
  expect(platformChoices(["Monster", "Indeed"])).toEqual([
    "Indeed", "Monster", "LinkedIn", "France Travail", "Collective", "Welcome to the Jungle", "JobTeaser", "Autre",
  ])
})

it("names every way to sign in", () => {
  expect(describeSignInMethods(["credential", "google"])).toBe("Adresse e-mail et mot de passe, compte Google")
})

it("keeps quiet for an acceptance once the sound is off", async () => {
  vi.mock("canvas-confetti", () => ({ default: Object.assign(vi.fn(), { reset: vi.fn() }) }))
  const { useCandidatureSettingsStore } = await import("@/store/candidatureSettings.store")
  const { celebrate } = await import("@/app/(dashboard)/candidatures/_lib/celebration")
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue()
  useCandidatureSettingsStore.setState({ isSoundOn: false })
  await celebrate("accepted")
  expect(play).not.toHaveBeenCalled()
  useCandidatureSettingsStore.setState({ isSoundOn: true })
  await celebrate("accepted")
  expect(play).toHaveBeenCalledTimes(1)
})
