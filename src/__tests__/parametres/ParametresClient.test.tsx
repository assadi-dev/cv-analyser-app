import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { JobBoard } from "@/api/job-boards.api"
import { APP_VERSION } from "@/lib/version"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { NuqsTestingAdapter } from "nuqs/adapters/testing"

vi.mock("@/lib/api", async (original) => ({
  ...(await original<object>()),
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}))
vi.mock("@/api/cvs.api", async (original) => ({ ...(await original<object>()), uploadCv: vi.fn() }))
vi.mock("@/lib/auth-client", () => ({
  signOut: vi.fn(),
  authClient: {
    updateUser: vi.fn(async () => ({})), deleteUser: vi.fn(), listAccounts: vi.fn(),
    emailChange: { api: vi.fn() },
  },
}))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }))
vi.mock("@/lib/logger", () => ({ logError: vi.fn() }))

import { ParametresClient } from "@/app/(dashboard)/parametres/_components/ParametresClient"
import { uploadCv } from "@/api/cvs.api"
import { Toaster } from "@/components/ui/sonner"
import { ApiRequestError, api as client } from "@/lib/api"
import { authClient, signOut } from "@/lib/auth-client"
import { useCandidatureSettingsStore } from "@/store/candidatureSettings.store"
import type { CVSummary, User } from "@/types"
import { layOut } from "../analyser/layOut"

const api = vi.mocked(client)
const USER = {
  email: "camille@example.com", first_name: "Camille", last_name: "Martin", professional_title: "Dev",
  ai_provider: "mistral", ai_model: "mistral-large-latest", ai_base_url: null, has_ai_key: true, ai_configured: true,
  preferred_language: "fr", recommendation_detail: "detailed",
} as User
const CUSTOM = { ai_provider: "custom", ai_model: "m", ai_base_url: "https://llm.example.com/v1" } as const
const cv = (id: string, is_default = false): CVSummary => ({
  id, name: `CV ${id}`, is_default, file_size_kb: 214, mime_type: "application/pdf", created_at: "2020-12-03T10:00:00Z", updated_at: "",
})
const OK = { success: true, model: "m", message: "", latency_ms: 640, error_code: null }

let user: User
let cvs: CVSummary[]
let total: number
let boards: JobBoard[]

const board = (id: string, name: string, is_favorite = false): JobBoard => ({ id, name, description: null, logo: null, is_favorite })

/** What the settings page asks for, answered from the variables above. */
function answer(path: string): unknown {
  if (path === "/api/me") return user
  if (path === "/api/cvs") return cvs
  if (path.startsWith("/api/job-boards/search?")) {
    const page = Number(new URLSearchParams(path.split("?")[1]).get("page"))
    return { items: boards, total: 6, page, pages: 2 }
  }
  if (path.startsWith("/api/stats/applications")) return { total }
  if (path.startsWith("/api/models/")) return { provider: "mistral", models: ["mistral-large-latest", "mistral-small-latest"] }
  throw new Error(`Unexpected ${path}`)
}

function show(section = "", allowLocal = true) {
  render(
    <NuqsTestingAdapter searchParams={section && `?section=${section}`} hasMemory>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })}>
        <main id="contenu" tabIndex={-1}><ParametresClient allowLocal={allowLocal} /></main>
        <Toaster />
      </QueryClientProvider>
    </NuqsTestingAdapter>,
  )
}
const press = async (name: string | RegExp) => userEvent.click(await screen.findByRole("button", { name }))
const nav = () => within(screen.getByRole("navigation", { name: "Rubriques des paramètres" }))
const goTo = (name: RegExp) => userEvent.click(nav().getByRole("button", { name }))
const fill = async (label: string, text: string) => {
  const field = await screen.findByLabelText(label)
  await userEvent.clear(field)
  if (text) await userEvent.type(field, text)
}

Element.prototype.setPointerCapture ??= () => undefined

beforeEach(() => {
  vi.clearAllMocks()
  layOut()
  user = { ...USER }
  cvs = [cv("un", true), cv("deux")]
  total = 17
  api.get.mockImplementation(async (path) => answer(path) as never)
  api.post.mockImplementation(async () => ({ ...OK, provider: user.ai_provider }) as never)
  api.put.mockImplementation(async (_path, body) => {
    const { ai_api_key, keep_ai_key, ...settings } = body as Record<string, unknown>
    if ("ai_provider" in settings) Object.assign(user, settings, { has_ai_key: Boolean(ai_api_key || keep_ai_key) })
    return { ...user } as never
  })
  api.patch.mockImplementation(async (_path, body) => body as never)
  api.delete.mockResolvedValue(undefined as never)
  vi.mocked(authClient.listAccounts).mockResolvedValue({ data: [{ providerId: "google" }], error: null } as never)
  boards = [board("indeed", "Indeed", true), board("monster", "Monster")]
  useCandidatureSettingsStore.setState({ isSoundOn: true })
})
afterEach(() => vi.unstubAllGlobals())

describe("the page", () => {
  it("keeps what is typed from one section to another, and says where it is", async () => {
    show()
    await fill("Prénom", "Lou")
    await goTo(/^IA/)
    expect(await screen.findByRole("heading", { name: "Service d'IA" })).toBeInTheDocument()
    expect(nav().getByRole("button", { name: "Profil , modifications non enregistrées" })).toBeInTheDocument()
    await press(/^Groq/)
    await goTo(/^Profil/)
    expect(await screen.findByLabelText("Prénom")).toHaveValue("Lou")
    await press("Annuler")
    expect(screen.getByLabelText("Prénom")).toHaveValue("Camille")
    expect(nav().getByRole("button", { name: "Profil" })).toBeInTheDocument()
    await goTo(/^IA/)
    expect(await screen.findByRole("button", { name: /^Groq/ })).toHaveAttribute("aria-pressed", "true")
  })

  it("says when the settings do not load, and loads them again", async () => {
    api.get.mockRejectedValueOnce(new Error("500"))
    show()
    expect(await screen.findByRole("alert")).toHaveTextContent("Vos paramètres ne se chargent pas")
    await press("Réessayer")
    expect(await screen.findByLabelText("Prénom")).toHaveValue("Camille")
    expect(screen.getByRole("main")).toHaveFocus()
  })
})

describe("the profile", () => {
  it("saves the title, or clears it", async () => {
    show()
    await fill("Titre professionnel (facultatif)", "")
    expect(screen.getByText("Titre non précisé")).toBeInTheDocument()
    await press("Enregistrer")
    await waitFor(() => expect(api.patch).toHaveBeenCalledWith("/api/preferences/profile", { first_name: "Camille", last_name: "Martin", professional_title: null }))
    expect(await screen.findByText("Profil enregistré")).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole("button", { name: "Annuler" })).not.toBeInTheDocument())
  })

  it("asks for a name", async () => {
    show()
    await fill("Nom", "")
    await press("Enregistrer")
    expect(await screen.findByText("Indiquez votre nom.")).toBeInTheDocument()
    expect(api.patch).not.toHaveBeenCalled()
  })
})

describe("the CVs", () => {
  it("renames one, and gives the focus back", async () => {
    show("cvs")
    await press("Renommer CV deux")
    const field = screen.getByLabelText("Nom du CV")
    expect(field).toHaveFocus()
    cvs = [cvs[0]!, { ...cvs[1]!, name: "CV backend" }]
    api.put.mockResolvedValueOnce({ ...cvs[1]!, name: "CV backend" } as never)
    // The whole name is selected: typing replaces it.
    await userEvent.keyboard("CV backend{Enter}")
    expect(await screen.findByText("CV renommé")).toBeInTheDocument()
    expect(api.put).toHaveBeenCalledWith("/api/cvs/deux", { name: "CV backend" })
    await waitFor(() => expect(screen.getByRole("button", { name: "Renommer CV backend" })).toHaveFocus())
  })

  it("gives up with Escape", async () => {
    show("cvs")
    await press("Renommer CV deux")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.getByRole("button", { name: "Renommer CV deux" })).toHaveFocus())
    await press("Supprimer CV deux")
    expect(screen.getByRole("button", { name: "Garder" })).toHaveFocus()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.getByRole("button", { name: "Supprimer CV deux" })).toHaveFocus())
    expect(api.delete).not.toHaveBeenCalled()
  })

  it("deletes one after asking", async () => {
    show("cvs")
    await press("Supprimer CV un")
    cvs = [cv("deux", true)]
    await press("Supprimer")
    expect(await screen.findByText("CV un est supprimé")).toBeInTheDocument()
    expect(api.delete).toHaveBeenCalledWith("/api/cvs/un")
    // The API made the other one the default.
    await waitFor(() => expect(screen.queryByRole("button", { name: /Mettre par défaut/ })).not.toBeInTheDocument())
    expect(screen.getByText("Par défaut")).toBeInTheDocument()
  })

  it("changes the default one", async () => {
    show("cvs")
    await press("Mettre par défaut CV deux")
    expect(await screen.findByText("CV deux est le CV par défaut")).toBeInTheDocument()
    expect(api.put).toHaveBeenCalledWith("/api/cvs/deux/default", {})
  })

  it("imports a PDF, then waits for another", async () => {
    cvs = []
    vi.mocked(uploadCv).mockImplementation(async () => (cvs = [cv("trois", true)])[0]!)
    show("cvs")
    expect(await screen.findByText("Glissez votre premier CV ici")).toBeInTheDocument()
    await userEvent.upload(screen.getByLabelText("Importer un CV en PDF"), new File(["x"], "cv.pdf", { type: "application/pdf" }))
    expect(await screen.findByText("CV importé")).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole("button", { name: "Renommer CV trois" })).toHaveFocus())
    expect(screen.getByText("Glissez un nouveau CV ici")).toBeInTheDocument()
  })

  it("tells an outage from an empty list", async () => {
    api.get.mockImplementation(async (path) => {
      if (path === "/api/cvs") throw new Error("500")
      return answer(path) as never
    })
    show("cvs")
    expect(await screen.findByText("Vos CV ne se chargent pas")).toBeInTheDocument()
    expect(screen.queryByText(/Glissez/)).not.toBeInTheDocument()
    api.get.mockImplementation(async (path) => answer(path) as never)
    await press("Réessayer")
    expect(await screen.findByText(/Glissez/)).toBeInTheDocument()
    expect(document.activeElement).toContainElement(screen.getByText(/Glissez/))
    expect(document.body).not.toHaveFocus()
  })
})

describe("the AI service", () => {
  const saved = () => api.put.mock.calls.at(-1)?.[1]
  const status = (text: string | RegExp) => waitFor(() => expect(screen.getAllByRole("status").some((line) => line.textContent?.match(text))).toBe(true))

  it("tests the service in use without saving anything", async () => {
    show("ai")
    await press("Tester la connexion")
    await status("Mistral répond en 640 ms.")
    expect(api.put).not.toHaveBeenCalled()
    await waitFor(() => expect(screen.getByRole("button", { name: "Tester la connexion" })).toHaveFocus())
  })

  it("changes the model without asking for the key again", async () => {
    show("ai")
    expect(await screen.findByText("Clé enregistrée et chiffrée")).toBeInTheDocument()
    await fill("Modèle", "mistral-small-latest")
    await userEvent.tab()
    await press("Enregistrer et tester")
    await status("Enregistré. Mistral répond en 640 ms.")
    expect(saved()).toEqual({ ai_provider: "mistral", ai_model: "mistral-small-latest", ai_api_key: null, ai_base_url: null, keep_ai_key: true })
    expect(screen.getByRole("button", { name: "Tester la connexion" })).toBeInTheDocument()
  })

  it("warns that another service erases the key", async () => {
    show("ai")
    await press(/^OpenAI/)
    expect(screen.getByText("OpenAI remplacera Mistral, dont la clé sera effacée.")).toBeInTheDocument()
    // Coming back finds the saved settings again.
    await press(/^Mistral/)
    expect(screen.getByText("Clé enregistrée et chiffrée")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Annuler" })).not.toBeInTheDocument()
  })

  it("replaces a refused key", async () => {
    show("ai")
    await press("Remplacer")
    await waitFor(() => expect(screen.getByLabelText("Clé API")).toHaveFocus())
    await userEvent.type(screen.getByLabelText("Clé API"), "sk-neuve")
    api.post.mockResolvedValueOnce({ ...OK, provider: "mistral", success: false, error_code: "key_rejected" } as never)
    await press("Enregistrer et tester")
    await status("Enregistré, mais Mistral refuse cette clé. Vérifiez-la, puis remplacez-la.")
    expect(saved()).toMatchObject({ ai_api_key: "sk-neuve", keep_ai_key: false })
    await waitFor(() => expect(screen.getByRole("button", { name: "Remplacer" })).toHaveFocus())
  })

  it("asks for the key again when the address of a custom service changes", async () => {
    user = { ...USER, ...CUSTOM }
    show("ai")
    expect(await screen.findByText("Clé enregistrée et chiffrée")).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText("Endpoint (adresse de l'API)"), "2")
    expect(screen.queryByText("Clé enregistrée et chiffrée")).not.toBeInTheDocument()
    expect(screen.getByText("La clé enregistrée ne vaut que pour l'ancienne adresse. Saisissez-la de nouveau.")).toBeInTheDocument()
    expect(screen.getByLabelText("Clé API (facultatif)")).toHaveValue("")
    await press("Enregistrer et tester")
    await waitFor(() => expect(saved()).toEqual({ ...CUSTOM, ai_base_url: "https://llm.example.com/v12", ai_api_key: null, keep_ai_key: false }))
  })

  it("goes to the address the API refuses, nothing being saved", async () => {
    user = { ...USER, ...CUSTOM, has_ai_key: false }
    api.put.mockRejectedValueOnce(new ApiRequestError(400, "ENDPOINT_REFUSED", "x"))
    show("ai")
    await fill("Endpoint (adresse de l'API)", "https://10.0.0.5/v1")
    await press("Enregistrer et tester")
    await status(/^Cette adresse n'est pas acceptée/)
    expect(api.post).not.toHaveBeenCalled()
    await waitFor(() => expect(screen.getByLabelText("Endpoint (adresse de l'API)")).toHaveFocus())
  })

  it("saves a service without its key, tests nothing, and says what is missing", async () => {
    show("ai")
    await press(/^OpenAI/)
    await press("Enregistrer et tester")
    await status("Enregistré, mais il manque votre clé OpenAI. Sans elle, aucune analyse ne peut démarrer.")
    expect(saved()).toMatchObject({ ai_provider: "openai", ai_model: "gpt-4o", ai_api_key: null, keep_ai_key: false })
    expect(api.post).not.toHaveBeenCalled()
    expect(screen.getByRole("button", { name: /^OpenAI/ })).toHaveTextContent("À compléter")
    await press("Tester la connexion")
    await waitFor(() => expect(screen.getByLabelText("Clé API")).toHaveFocus())
    expect(api.post).not.toHaveBeenCalled()
  })

  it("shows what is saved of an unfinished service", async () => {
    user = { ...USER, ai_model: null, ai_configured: false }
    show("ai")
    await status("Il manque le modèle. Sans lui, aucune analyse ne peut démarrer.")
    expect(screen.getByText("Clé enregistrée et chiffrée")).toBeInTheDocument()
    expect(screen.getByLabelText("Modèle")).toHaveValue("")
  })

  it("starts on nothing while no service was chosen", async () => {
    user = { ...USER, ai_provider: null, ai_model: null, has_ai_key: false, ai_configured: false }
    show("ai", false)
    expect(await screen.findByRole("button", { name: "Enregistrer et tester" })).toBeInTheDocument()
    expect(screen.queryByText("Utilisé")).not.toBeInTheDocument()
    expect(nav().getByRole("button", { name: "IA" })).toBeInTheDocument()
  })
})

describe("the analyses", () => {
  it("saves a choice at once, and puts it back if it is refused", async () => {
    show("ai")
    await press("Anglais")
    expect(await screen.findByText("Enregistré")).toBeInTheDocument()
    expect(api.patch).toHaveBeenCalledWith("/api/preferences/analysis", { preferred_language: "en" })
    expect(screen.getByRole("button", { name: "Anglais" })).toHaveAttribute("aria-pressed", "true")

    api.patch.mockRejectedValueOnce(new Error("500"))
    await press("Courts")
    expect(await screen.findByText("Ce réglage n'a pas été enregistré")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Détaillés" })).toHaveAttribute("aria-pressed", "true")
    expect(screen.getByRole("button", { name: "Anglais" })).toHaveAttribute("aria-pressed", "true")
  })
})

describe("the candidatures", () => {
  it("marks a job board as a favorite", async () => {
    show("applications")
    expect(await screen.findByRole("button", { name: "Favori : Indeed" })).toHaveAttribute("aria-pressed", "true")
    await press("Favori : Monster")
    expect(api.put).toHaveBeenCalledWith("/api/job-boards/monster/favorite", {})
  })

  it("adds a job board, and refuses one without a name", async () => {
    show("applications")
    await press("Ajouter un job board")
    await press("Ajouter")
    expect(await screen.findByRole("alert")).toHaveTextContent("Indiquez un nom.")
    await fill("Nom", "Apec")
    await press("Ajouter")
    expect(api.post).toHaveBeenCalledWith("/api/job-boards", { name: "Apec", description: null, logo: null })
    expect(await screen.findByText("Job board ajouté")).toBeInTheDocument()
  })

  it("says that a name is already taken", async () => {
    api.post.mockRejectedValueOnce(new ApiRequestError(409, "DUPLICATE_ENTITY", "exists"))
    show("applications")
    await press("Ajouter un job board")
    await fill("Nom", "indeed")
    await press("Ajouter")
    expect(await screen.findByText("Vous avez déjà un job board à ce nom.")).toBeInTheDocument()
  })

  it("changes a job board", async () => {
    show("applications")
    await press("Modifier Monster")
    await fill("Nom", "Apec")
    await press("Enregistrer")
    expect(api.patch).toHaveBeenCalledWith("/api/job-boards/monster", { name: "Apec", description: null, logo: null })
  })

  it("asks for four boards by name, then searches, sorts and turns the page", async () => {
    show("applications")
    const asked = () => api.get.mock.calls.map(([path]) => path).filter((path) => path.startsWith("/api/job-boards/search")).at(-1)
    await press("Page suivante")
    await waitFor(() => expect(asked()).toBe("/api/job-boards/search?q=&sort=name&page=2&page_size=4"))

    await userEvent.type(screen.getByRole("searchbox", { name: "Rechercher un job board" }), "ind")
    await waitFor(() => expect(asked()).toBe("/api/job-boards/search?q=ind&sort=name&page=1&page_size=4"))

    await userEvent.click(screen.getByRole("combobox", { name: "Trier" }))
    await userEvent.click(await screen.findByRole("option", { name: "Plus récents" }))
    await waitFor(() => expect(asked()).toBe("/api/job-boards/search?q=ind&sort=created_at&page=1&page_size=4"))
  })

  it("adds the ticked job boards to the favorites", async () => {
    show("applications")
    await userEvent.click(await screen.findByRole("checkbox", { name: "Tout sélectionner sur la page" }))
    expect(screen.getByText("2 job boards sélectionnés")).toBeInTheDocument()
    await press("Ajouter aux favoris")
    expect(api.put).toHaveBeenCalledWith("/api/job-boards/indeed/favorite", {})
    expect(api.put).toHaveBeenCalledWith("/api/job-boards/monster/favorite", {})
    await waitFor(() => expect(screen.queryByRole("group", { name: "Sélection" })).not.toBeInTheDocument())
  })

  it("deletes the ticked job boards once confirmed", async () => {
    show("applications")
    await userEvent.click(await screen.findByRole("checkbox", { name: "Sélectionner Indeed" }))
    await userEvent.click(screen.getByRole("checkbox", { name: "Sélectionner Monster" }))
    await press("Supprimer la sélection")
    expect(screen.getByRole("alertdialog")).toHaveTextContent("Supprimer 2 job boards ?")
    expect(api.delete).not.toHaveBeenCalled()
    await press("Supprimer")
    expect(api.delete.mock.calls.map(([path]) => path)).toEqual(["/api/job-boards/indeed", "/api/job-boards/monster"])
  })

  it("offers the same actions in the menu of a phone", async () => {
    show("applications")
    await press("Actions : Monster")
    await userEvent.click(await screen.findByRole("menuitem", { name: "Ajouter aux favoris" }))
    expect(api.put).toHaveBeenCalledWith("/api/job-boards/monster/favorite", {})
    await press("Actions : Monster")
    await userEvent.click(await screen.findByRole("menuitem", { name: "Supprimer" }))
    expect(screen.getByRole("alertdialog")).toHaveTextContent("Supprimer Monster ?")
  })

  it("deletes a job board once confirmed", async () => {
    show("applications")
    await press("Supprimer Monster")
    expect(api.delete).not.toHaveBeenCalled()
    await press("Supprimer")
    expect(api.delete).toHaveBeenCalledWith("/api/job-boards/monster")
  })
})

describe("the effects", () => {
  it("plays the sound on demand, even turned off, and keeps the choice", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue()
    show("effects")
    await userEvent.click(await screen.findByRole("switch", { name: "Son de réussite" }))
    expect(useCandidatureSettingsStore.getState()).toMatchObject({ isSoundOn: false })
    await press("Écouter")
    expect(play).toHaveBeenCalledTimes(1)
    play.mockRestore()
  })
})

describe("the account", () => {
  it("says how the user signs in, and signs out", async () => {
    const assign = vi.fn()
    show("account")
    expect(await screen.findByText("Compte Google")).toBeInTheDocument()
    vi.stubGlobal("location", { assign })
    vi.mocked(signOut).mockResolvedValueOnce({ error: { status: 500 } } as never)
    await press("Se déconnecter")
    expect(await screen.findByText("La déconnexion a échoué")).toBeInTheDocument()
    expect(assign).not.toHaveBeenCalled()
    vi.mocked(signOut).mockResolvedValueOnce({ error: null } as never)
    await press("Se déconnecter")
    await waitFor(() => expect(assign).toHaveBeenCalledWith("/login"))
  })

  it("clears the candidatures after asking", async () => {
    show("account")
    expect(await screen.findByText(/^17 candidatures, avec leurs contacts/)).toBeInTheDocument()
    await press("Effacer les candidatures")
    const modal = await screen.findByRole("alertdialog", { name: "Effacer vos 17 candidatures ?" })
    await waitFor(() => expect(within(modal).getByRole("button", { name: "Annuler" })).toHaveFocus())
    total = 0
    await userEvent.click(within(modal).getByRole("button", { name: "Effacer" }))
    expect(api.delete).toHaveBeenCalledWith("/api/candidature/all")
    expect(await screen.findByText("Aucune candidature pour le moment")).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole("button", { name: "Supprimer le compte" })).toHaveFocus())
  })

  it("deletes the account only once DELETE is written", async () => {
    vi.mocked(authClient.deleteUser).mockResolvedValue({ data: null, error: { message: "Panne", code: "X" } } as never)
    show("account")
    await press("Supprimer le compte")
    const modal = await screen.findByRole("alertdialog", { name: "Supprimer votre compte ?" })
    const confirm = within(modal).getByRole("button", { name: "Supprimer" })
    const field = within(modal).getByLabelText("Écrivez DELETE pour confirmer")
    // The former word no longer counts.
    await userEvent.type(field, "SUPPRIMER{Enter}")
    expect(confirm).toBeDisabled()
    expect(authClient.deleteUser).not.toHaveBeenCalled()
    await userEvent.clear(field)
    await userEvent.type(field, "DELET{Enter}")
    expect(confirm).toBeDisabled()
    await userEvent.type(field, "E")
    await userEvent.click(confirm)
    expect(await screen.findByText("Impossible de supprimer le compte")).toBeInTheDocument()
    expect(authClient.deleteUser).toHaveBeenCalledTimes(1)
  })
})

describe("À propos", () => {
  it("gives the version there, and only there", async () => {
    show("about")

    expect(await screen.findByRole("heading", { name: "À propos" })).toBeInTheDocument()
    expect(screen.getByText(APP_VERSION)).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Mentions légales" })).toHaveAttribute("href", "/mentions-legales")
  })
})

describe("the address of the account", () => {
  const change = vi.mocked(authClient.emailChange.api)
  const field = () => screen.findByLabelText("Adresse e-mail")

  it("asks for the password once the address differs, then saves", async () => {
    user = { ...USER, auth_provider: "email" }
    change.mockResolvedValue({ data: { email: "new@example.com" }, error: null } as never)
    show("account")
    expect(await field()).toHaveValue("camille@example.com")
    expect(screen.queryByLabelText("Mot de passe")).toBeNull()

    await fill("Adresse e-mail", "New@example.com")
    await userEvent.type(screen.getByLabelText("Mot de passe"), "Bonjour123")
    await press("Changer l'adresse")

    expect(change).toHaveBeenCalledWith({ email: "new@example.com", password: "Bonjour123" })
    await waitFor(() => expect(screen.queryByLabelText("Mot de passe")).toBeNull())
    expect(await field()).toHaveValue("new@example.com")
  })

  it("says a wrong password under its field", async () => {
    user = { ...USER, auth_provider: "email" }
    change.mockResolvedValue({ data: null, error: { code: "INVALID_PASSWORD" } } as never)
    show("account")

    await fill("Adresse e-mail", "new@example.com")
    await userEvent.type(screen.getByLabelText("Mot de passe"), "Faux12345")
    await press("Changer l'adresse")

    expect(await screen.findByText("Ce n'est pas votre mot de passe.")).toBeInTheDocument()
  })

  it("is greyed out for a Google account", async () => {
    user = { ...USER, auth_provider: "google" }
    show("account")

    expect(await field()).toBeDisabled()
  })
})
