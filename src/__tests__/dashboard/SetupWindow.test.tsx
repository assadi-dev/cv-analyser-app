import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

vi.mock("@/lib/api", async (original) => ({
  ...(await original<object>()),
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}))
vi.mock("@/lib/logger", () => ({ logError: vi.fn() }))

import type { SetupStatus } from "@/api/stats.api"
import { DashboardClient } from "@/app/(dashboard)/dashboard/_components/DashboardClient"
import { Toaster } from "@/components/ui/sonner"
import { ApiRequestError, api as client } from "@/lib/api"
import type { User } from "@/types"
import { applications, noApplications, noScores, scores, setup as done, user as newUser } from "./fixtures"

const api = vi.mocked(client)
const SEEN = "/api/preferences/welcome-seen"
const AI = "/api/preferences/ai-provider"
const NEW: SetupStatus = { ai_configured: false, has_title: false, welcome_seen: false, has_cv: false, has_analysis: false, has_application: false }

let setup: SetupStatus
let user: User
/** The settings do not load. */
let isMeDown: boolean

/** The API, in short: what is written is what is read next. */
function answer(path: string): unknown {
  if (path === "/api/stats/setup") return { ...setup }
  if (path === "/api/stats/scores") return setup.has_analysis ? scores : noScores
  if (path.startsWith("/api/stats/applications")) return setup.has_application ? applications : noApplications
  if (path === "/api/goal") return null
  if (path.startsWith("/api/models/")) return { provider: "openai", models: ["gpt-4o"] }
  if (path === "/api/me") {
    if (isMeDown) throw new Error("500")
    return { ...user }
  }
  throw new Error(`Unexpected ${path}`)
}

beforeEach(() => {
  vi.clearAllMocks()
  setup = { ...NEW }
  user = { ...newUser }
  isMeDown = false
  api.get.mockImplementation(async (path) => answer(path) as never)
  api.patch.mockImplementation(async (_path, body) => {
    Object.assign(user, body)
    setup.has_title = true
    return body as never
  })
  api.put.mockImplementation(async (_path, body) => {
    const { ai_api_key, keep_ai_key, ...settings } = body as Record<string, unknown>
    const has_ai_key = Boolean(ai_api_key || keep_ai_key)
    Object.assign(user, settings, { has_ai_key })
    setup.ai_configured = Boolean(settings.ai_model) && (has_ai_key || settings.ai_provider === "ollama")
    return { ...settings, has_ai_key } as never
  })
  api.post.mockImplementation(async (path) => {
    if (path === SEEN) setup.welcome_seen = true
    else return { success: true, provider: user.ai_provider, model: "m", message: "", latency_ms: 640, error_code: null } as never
    return undefined as never
  })
})

function show() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <main id="contenu" tabIndex={-1}><DashboardClient firstName="Camille" allowLocal /></main>
      <Toaster />
    </QueryClientProvider>,
  )
}
const opened = () => screen.findByRole("dialog", { name: "Bienvenue, Camille" })
const closed = () => waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
const press = async (name: string | RegExp) => userEvent.click(await within(screen.getByRole("dialog")).findByRole("button", { name }))
const status = (text: string) => waitFor(() => expect(within(screen.getByRole("dialog")).getByText(text)).toBeInTheDocument())
/** The banner says it, and so does the first step. */
const setUp = (name: RegExp, from: "banner" | "step") =>
  userEvent.click(within(from === "banner" ? screen.getByRole("region", { name: "Service d'IA à régler" }) : screen.getAllByRole("list")[0]!).getByRole("button", { name }))
const page = () => screen.findByRole("heading", { level: 1, name: /Bienvenue|candidatures|scores/ })
const seenCalls = () => api.post.mock.calls.filter(([path]) => path === SEEN)

describe("the welcome window", () => {
  it("asks for the job, then the service, and leaves on the next thing to do", async () => {
    show()
    const field = await within(await opened()).findByLabelText("Titre professionnel")
    await waitFor(() => expect(field).toHaveFocus())
    await userEvent.keyboard("Développeuse Python{Enter}")
    expect(await screen.findByRole("heading", { name: "Quel service d'IA utiliser ?" })).toBeInTheDocument()
    expect(api.patch).toHaveBeenCalledWith("/api/preferences/profile", { professional_title: "Développeuse Python" })
    // Nothing is chosen for the user.
    expect(screen.queryByRole("button", { pressed: true })).not.toBeInTheDocument()

    await press(/^OpenAI/)
    await userEvent.type(await screen.findByLabelText("Clé API"), "sk-test")
    await press("Enregistrer et tester")
    await status("Enregistré. OpenAI répond en 640 ms.")
    await waitFor(() => expect(screen.getByRole("button", { name: "Terminer" })).toHaveFocus())
    await press("Terminer")
    await closed()
    expect(seenCalls()).toHaveLength(1)
    expect(await screen.findByText("1 étape terminée sur 3")).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole("link", { name: /^Importer/ })).toHaveFocus())
  })

  it("can be skipped step by step, nothing being saved", async () => {
    const { unmount } = show()
    await opened()
    await press("Passer")
    await screen.findByRole("heading", { name: "Quel service d'IA utiliser ?" })
    await press("Passer")
    await closed()
    expect(api.patch).not.toHaveBeenCalled()
    expect(api.put).not.toHaveBeenCalled()
    expect(seenCalls()).toHaveLength(1)

    // Not at the next visit either.
    unmount()
    show()
    await page()
    await waitFor(() => expect(api.get).toHaveBeenCalledWith("/api/me"))
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("keeps the job already saved when it is closed at the next step", async () => {
    show()
    await userEvent.type(await within(await opened()).findByLabelText("Titre professionnel"), "Dev")
    await press("Continuer")
    await screen.findByRole("heading", { name: "Quel service d'IA utiliser ?" })
    await press("Fermer")
    await closed()
    expect(user.professional_title).toBe("Dev")
    expect(seenCalls()).toHaveLength(1)
  })

  it("asks for a job, or to skip, rather than saving nothing", async () => {
    show()
    await opened()
    await press("Continuer")
    expect(await screen.findByText("Indiquez votre métier, ou passez cette étape.")).toBeInTheDocument()
    expect(api.patch).not.toHaveBeenCalled()
  })

  it("stays on the job when it could not be saved", async () => {
    api.patch.mockRejectedValue(new Error("500"))
    show()
    await userEvent.type(await within(await opened()).findByLabelText("Titre professionnel"), "Dev")
    await press("Continuer")
    expect(await screen.findByText("Votre métier n'a pas été enregistré")).toBeInTheDocument()
    expect(screen.getByLabelText("Titre professionnel")).toHaveValue("Dev")
  })

  it("only asks for what is missing", async () => {
    setup.has_title = true
    show()
    await opened()
    expect(screen.queryByRole("navigation", { name: "Étapes" })).not.toBeInTheDocument()
    expect(screen.queryByLabelText("Titre professionnel")).not.toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole("button", { name: "OpenAI" })).toHaveFocus())
  })

  it("does not come when everything is set, nor over a page that did not load", async () => {
    setup = { ...done, welcome_seen: false }
    const { unmount } = show()
    await page()
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(api.get).not.toHaveBeenCalledWith("/api/me")
    unmount()

    setup = { ...NEW }
    isMeDown = true
    show()
    await page()
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    // Not counted as seen: it will come at the next visit.
    expect(seenCalls()).toHaveLength(0)
  })

  it("does not lose what is typed for a click beside it", async () => {
    show()
    await userEvent.type(await within(await opened()).findByLabelText("Titre professionnel"), "Dev")
    await userEvent.click(document.querySelector("[data-slot=modal-backdrop]")!)
    expect(screen.getByLabelText("Titre professionnel")).toHaveValue("Dev")
  })
})

describe("a service left unfinished", () => {
  it("is saved without its key, then completed from the first day", async () => {
    setup.has_title = true
    show()
    await opened()
    await press(/^OpenAI/)
    await press("Enregistrer et tester")
    await status("Enregistré, mais il manque votre clé OpenAI. Sans elle, aucune analyse ne peut démarrer.")
    expect(api.post).not.toHaveBeenCalledWith(`${AI}/test`, {})
    await press("Terminer")
    await closed()

    expect(await screen.findByText("OpenAI est enregistré, mais il manque votre clé. Sans elle, aucune analyse ne peut démarrer.")).toBeInTheDocument()
    await setUp(/^Compléter/, "step")
    await opened()
    expect(screen.getByRole("button", { name: /^OpenAI/ })).toHaveTextContent("À compléter")
    await waitFor(() => expect(screen.getByLabelText("Clé API")).toHaveFocus())
    await userEvent.keyboard("sk-test")
    await press("Enregistrer et tester")
    await status("Enregistré. OpenAI répond en 640 ms.")
    await press("Terminer")
    await closed()
    expect(screen.queryByRole("button", { name: /^Compléter/ })).not.toBeInTheDocument()
    // Told once, not at each closing.
    expect(seenCalls()).toHaveLength(1)
  })

  it("is recalled above the figures", async () => {
    setup = { ...done, ai_configured: false }
    user = { ...user, ai_provider: "mistral", has_ai_key: true }
    show()
    expect(await screen.findByText("Mistral est enregistré, mais il manque le modèle. Sans lui, aucune analyse ne peut démarrer.")).toBeInTheDocument()
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    await setUp(/^Compléter/, "banner")
    await opened()
    await waitFor(() => expect(screen.getByLabelText("Modèle")).toHaveFocus())
  })

  it("is saved even when the service refuses the key", async () => {
    setup.has_title = true
    api.post.mockResolvedValueOnce({ success: false, provider: "openai", model: "m", message: "", latency_ms: null, error_code: "key_rejected" } as never)
    show()
    await opened()
    await press(/^OpenAI/)
    await userEvent.type(await screen.findByLabelText("Clé API"), "sk-faux")
    await press("Enregistrer et tester")
    await status("Enregistré, mais OpenAI refuse cette clé. Vérifiez-la, puis remplacez-la.")
    expect(screen.getByRole("button", { name: "Tester la connexion" })).toBeInTheDocument()
    await press("Terminer")
    await closed()
  })

  it("goes to the address the API refuses", async () => {
    setup.has_title = true
    api.put.mockRejectedValueOnce(new ApiRequestError(400, "ENDPOINT_REFUSED", "x"))
    show()
    await opened()
    await press(/^Personnalisé/)
    await userEvent.type(await screen.findByLabelText(/^Endpoint/), "https://10.0.0.5/v1")
    await press("Enregistrer et tester")
    await status("Cette adresse n'est pas acceptée. Utilisez une adresse publique, en https.")
    expect(setup.ai_configured).toBe(false)
  })

  it("says so when the settings do not load, then opens", async () => {
    setup.welcome_seen = true
    isMeDown = true
    show()
    await page()
    await setUp(/^Choisir/, "banner")
    expect(await screen.findByText("Vos réglages ne se chargent pas")).toBeInTheDocument()
    isMeDown = false
    await setUp(/^Choisir/, "banner")
    await opened()
  })
})
