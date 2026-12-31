import { beforeEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { NuqsTestingAdapter } from "nuqs/adapters/testing"

vi.mock("@/app/(dashboard)/candidatures/_api/candidatures.api", async (original) => ({
  ...(await original<object>()),
  fetchBoard: vi.fn(), fetchCandidature: vi.fn(), moveCandidature: vi.fn(), updateCandidature: vi.fn(), deleteCandidature: vi.fn(),
}))
vi.mock("@/app/(dashboard)/candidatures/_lib/celebration", () => ({ celebrate: vi.fn(), prepareCelebration: vi.fn(), stopCelebration: vi.fn() }))
vi.mock("@/api/cvs.api", async (original) => ({ ...(await original<object>()), fetchCvs: vi.fn(async () => []) }))
vi.mock("@/api/stats.api", async (original) => ({ ...(await original<object>()), fetchApplicationStats: vi.fn(async () => applications), fetchSetup: vi.fn() }))
vi.mock("@/api/me.api", async (original) => ({ ...(await original<object>()), fetchMe: vi.fn() }))
vi.mock("@/api/goal.api", async (original) => ({ ...(await original<object>()), fetchGoal: vi.fn(async () => null) }))
vi.mock("@/lib/logger", () => ({ logError: vi.fn() }))

import { fetchMe } from "@/api/me.api"
import { fetchSetup } from "@/api/stats.api"
import * as candidaturesApi from "@/app/(dashboard)/candidatures/_api/candidatures.api"
import { CandidaturesClient } from "@/app/(dashboard)/candidatures/_components/CandidaturesClient"
import { celebrate } from "@/app/(dashboard)/candidatures/_lib/celebration"
import { Toaster } from "@/components/ui/sonner"
import { applications, setup, user } from "../dashboard/fixtures"
import { board, card, detail } from "./cards"

const api = vi.mocked(candidaturesApi)
const oree = card("oree", "to_send", { company_name: "Orée" })
const belvo = card("belvo", "to_send", { company_name: "Belvo", contract_type: "Freelance", score: 74, job_title: "Développeur Python" })
const sillon = card("sillon", "sent", { company_name: "Sillon", sent_at: "2026-12-10T09:00:00Z" })

const newClient = () => new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })

function show(search = "", client = newClient()) {
  return render(
    <NuqsTestingAdapter searchParams={search} hasMemory>
      <QueryClientProvider client={client}>
        <main id="contenu" tabIndex={-1}><CandidaturesClient /></main>
        <Toaster />
      </QueryClientProvider>
    </NuqsTestingAdapter>,
  )
}
const column = (name: string) => screen.getByRole("region", { name })
const names = (name: string) => within(column(name)).queryAllByRole("listitem").map((item) => item.querySelector("[data-open-card]")?.textContent)
const move = async (card: string, to: string) => {
  await userEvent.click(await screen.findByRole("button", { name: `Déplacer ${card}` }))
  await userEvent.click(await screen.findByRole("menuitem", { name: to }))
}

// Sonner follows the pointer to swipe a toast away; jsdom cannot.
Element.prototype.setPointerCapture ??= () => undefined

beforeEach(() => {
  vi.clearAllMocks()
  api.fetchBoard.mockResolvedValue(board(oree, belvo, sillon))
  api.fetchCandidature.mockResolvedValue(detail(oree))
  api.moveCandidature.mockResolvedValue({} as never)
  vi.mocked(fetchSetup).mockResolvedValue(setup)
  vi.mocked(fetchMe).mockResolvedValue(user)
})

describe("the Candidatures page", () => {
  it("shows the same candidatures as a list or as a board, with the same search and contract", async () => {
    show("?q=dev&contract=Freelance")
    const table = await screen.findByRole("table")
    expect(within(table).getAllByRole("row")).toHaveLength(2)
    expect(within(table).getByRole("button", { name: "Belvo" })).toBeInTheDocument()

    await userEvent.click(screen.getByRole("button", { name: "Kanban" }))
    expect(names("À envoyer")).toEqual(["Belvo"])
    expect(names("Envoyée")).toEqual([])
    expect(screen.getByRole("searchbox")).toHaveValue("dev")
  })

  it("shows its skeleton once: not when one comes back to the page", async () => {
    const client = newClient()
    const { unmount } = show("", client)
    expect(screen.queryByRole("table")).toBeNull()
    expect(screen.getAllByRole("status").length).toBeGreaterThan(0)
    await screen.findByRole("table")
    unmount()

    show("", client)
    expect(screen.getByRole("table")).toBeInTheDocument()
    expect(document.querySelector(".animate-efface, [data-slot=skeleton]")).toBeNull()
  })

  it("marks the candidature that was just added, not those a search brings back", async () => {
    const client = newClient()
    show("", client)
    const rowOf = async (name: string) => (await within(await screen.findByRole("table")).findByRole("button", { name })).closest("tr")
    expect(await rowOf("Orée")).not.toHaveClass("animate-ajoute")

    const search = screen.getByRole("searchbox")
    fireEvent.change(search, { target: { value: "Belvo" } })
    await waitFor(() => expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(2))
    fireEvent.change(search, { target: { value: "" } })
    expect(await rowOf("Orée")).not.toHaveClass("animate-ajoute")

    api.fetchBoard.mockResolvedValue(board(card("neuve", "to_send", { company_name: "Neuve" }), oree, belvo, sillon))
    await client.invalidateQueries()
    expect(await rowOf("Neuve")).toHaveClass("animate-ajoute")
    expect(await rowOf("Orée")).not.toHaveClass("animate-ajoute")
  })

  it("offers to clear the filters when nothing matches", async () => {
    show("?q=introuvable")
    await userEvent.click(await screen.findByRole("button", { name: "Effacer les filtres" }))
    expect(within(await screen.findByRole("table")).getAllByRole("row")).toHaveLength(4)
    expect(screen.getByRole("searchbox")).toHaveFocus()
  })

  it("has a screen for no candidature at all", async () => {
    api.fetchBoard.mockResolvedValue(board())
    show()
    expect(await screen.findByRole("heading", { name: "Votre première candidature" })).toBeInTheDocument()
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument()
  })

  it("tells a failure from an empty page, and tries again", async () => {
    api.fetchBoard.mockRejectedValueOnce(new Error("503"))
    show()
    await userEvent.click(await screen.findByRole("button", { name: "Réessayer" }))
    expect(await screen.findByRole("table")).toBeInTheDocument()
  })
})

describe("without an AI service", () => {
  const notice = () => screen.findByRole("region", { name: "Service d'IA à régler" })

  it("shows the candidatures all the same, under a notice that leads to the settings", async () => {
    vi.mocked(fetchSetup).mockResolvedValue({ ...setup, ai_configured: false })
    show()
    expect(within(await screen.findByRole("table")).getAllByRole("row")).toHaveLength(4)
    expect(await notice()).toHaveTextContent("Choisissez votre service d'IA")
    expect(within(await notice()).getByRole("link", { name: /^Choisir/ })).toHaveAttribute("href", "/parametres?section=ai")
  })

  it("says what an unfinished service lacks", async () => {
    vi.mocked(fetchSetup).mockResolvedValue({ ...setup, ai_configured: false })
    vi.mocked(fetchMe).mockResolvedValue({ ...user, ai_provider: "openai", ai_model: "gpt-4o" })
    show()
    expect(await notice()).toHaveTextContent("OpenAI est enregistré, mais il manque votre clé.")
  })

  it("says nothing when the service is ready, or when that is not known", async () => {
    vi.mocked(fetchSetup).mockRejectedValue(new Error("503"))
    show()
    expect(await screen.findByRole("table")).toBeInTheDocument()
    expect(screen.queryByRole("region", { name: "Service d'IA à régler" })).not.toBeInTheDocument()
  })
})

describe("moving a card without dragging it", () => {
  it("changes the status, and can be undone", async () => {
    show("?view=board")
    await screen.findByRole("button", { name: "Orée" })
    api.fetchBoard.mockResolvedValue(board(belvo, sillon, { ...oree, status: "interview" }))
    await move("Orée", "Entretien")
    await waitFor(() => expect(names("Entretien")).toEqual(["Orée"]))
    expect(api.moveCandidature).toHaveBeenCalledWith("oree", { status: "interview", before_id: null, after_id: null })
    await waitFor(() => expect(celebrate).toHaveBeenCalledWith("interview"))
    await waitFor(() => expect(names("Entretien")).toEqual(["Orée"]))

    api.fetchBoard.mockResolvedValue(board(oree, belvo, sillon))
    await userEvent.click(await screen.findByRole("button", { name: "Annuler" }))
    await waitFor(() => expect(names("À envoyer")).toEqual(["Orée", "Belvo"]))
    expect(await screen.findByText("Orée est de retour dans « À envoyer »")).toBeInTheDocument()
    expect(api.moveCandidature).toHaveBeenLastCalledWith("oree", { status: "to_send", before_id: null, after_id: "belvo" })
  })

  it("changes the order in a column", async () => {
    show("?view=board")
    await move("Belvo", "Monter")
    await waitFor(() => expect(api.moveCandidature).toHaveBeenCalledWith("belvo", { status: "to_send", before_id: null, after_id: "oree" }))
    expect(celebrate).not.toHaveBeenCalled()
  })

  it("puts the card back when the server refuses, and offers to try again", async () => {
    api.moveCandidature.mockRejectedValueOnce(new Error("503"))
    show("?view=board")
    await move("Orée", "Acceptée")
    expect(await screen.findByText("Le statut d'Orée n'a pas été enregistré.")).toBeInTheDocument()
    expect(names("À envoyer")).toEqual(["Orée", "Belvo"])
    expect(celebrate).not.toHaveBeenCalled()

    await userEvent.click(screen.getByRole("button", { name: "Réessayer" }))
    await waitFor(() => expect(api.moveCandidature).toHaveBeenCalledTimes(2))
    await waitFor(() => expect(celebrate).toHaveBeenCalledWith("accepted"))
  })
})

describe("the sheet", () => {
  it("reads what is there and offers to add what is missing", async () => {
    show("?id=oree")
    const sheet = await screen.findByRole("dialog", { name: "Orée" })
    expect(within(sheet).getByRole("button", { name: "Ajouter un CV" })).toBeInTheDocument()
    expect(within(sheet).getByRole("button", { name: "Ajouter des notes" })).toBeInTheDocument()

    await userEvent.click(await within(sheet).findByRole("button", { name: "Voir l'offre" }))
    expect(screen.getByText("Une offre")).toBeInTheDocument()
    await userEvent.keyboard("{Escape}")
    expect(screen.getByRole("button", { name: "Voir l'offre" })).toHaveFocus()
  })

  it("leads to the page of the offer, by the name of its site", async () => {
    const linked = card("oree", "to_send", { company_name: "Orée", source_url: "https://www.free-work.com/fr/offre-12" })
    api.fetchBoard.mockResolvedValue(board(linked))
    api.fetchCandidature.mockResolvedValue(detail(linked))
    show("?id=oree")
    const link = await screen.findByRole("link", { name: "Ouvrir l'annonce sur free-work.com, nouvel onglet" })
    expect(link).toHaveTextContent("free-work.com")
    expect(link).toHaveAttribute("href", "https://www.free-work.com/fr/offre-12")
    expect(link).toHaveAttribute("target", "_blank")
    expect(link).toHaveAttribute("rel", "noopener noreferrer")
  })

  it("offers to add the link of the offer when it is missing", async () => {
    show("?id=oree")
    const add = await screen.findByRole("button", { name: "Ajouter le lien" })
    await waitFor(() => expect(add).toBeEnabled())
    await userEvent.click(add)
    expect(await screen.findByRole("textbox", { name: /Lien de l'offre/ })).toBeInTheDocument()
  })

  it("saves the notes typed just before it closes", async () => {
    show("?id=oree")
    await userEvent.click(await screen.findByRole("button", { name: "Ajouter des notes" }))
    await userEvent.type(screen.getByRole("textbox", { name: "Notes" }), "Relancer lundi")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(api.updateCandidature).toHaveBeenLastCalledWith("oree", { notes: "Relancer lundi" }))
  })

  it("asks before it deletes", async () => {
    show("?id=oree")
    await userEvent.click(await screen.findByRole("button", { name: "Supprimer" }))
    expect(api.deleteCandidature).not.toHaveBeenCalled()
    const question = screen.getByRole("alertdialog")
    expect(within(question).getByRole("button", { name: "Garder" })).toHaveFocus()
    api.fetchBoard.mockResolvedValue(board(belvo, sillon))
    await userEvent.click(within(question).getByRole("button", { name: "Supprimer" }))
    await waitFor(() => expect(api.deleteCandidature).toHaveBeenCalledWith("oree"))
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })
})

describe("the actions of the list", () => {
  const table = async () => within(await screen.findByRole("table"))

  it("deletes the ticked candidatures, after asking", async () => {
    api.deleteCandidature.mockResolvedValue(undefined)
    show()
    await userEvent.click((await table()).getByRole("checkbox", { name: "Sélectionner Orée" }))
    await userEvent.click((await table()).getByRole("checkbox", { name: "Sélectionner Belvo" }))
    expect(screen.getByText("2 candidatures sélectionnées")).toBeInTheDocument()

    await userEvent.click(screen.getByRole("button", { name: "Supprimer la sélection" }))
    const question = await screen.findByRole("alertdialog", { name: "Supprimer 2 candidatures ?" })
    expect(api.deleteCandidature).not.toHaveBeenCalled()
    api.fetchBoard.mockResolvedValue(board(sillon))
    await userEvent.click(within(question).getByRole("button", { name: "Supprimer" }))

    await waitFor(() => expect(api.deleteCandidature.mock.calls.map(([id]) => id).sort()).toEqual(["belvo", "oree"]))
    await waitFor(() => expect(screen.queryByRole("group", { name: "Sélection" })).not.toBeInTheDocument())
  })

  it("ticks every row shown from the header", async () => {
    show()
    await userEvent.click((await table()).getByRole("checkbox", { name: "Sélectionner toutes les candidatures affichées" }))
    expect(screen.getByText("3 candidatures sélectionnées")).toBeInTheDocument()
  })

  it("gathers the actions of a row in a menu on a phone", async () => {
    show()
    await userEvent.click(await screen.findByRole("button", { name: "Actions : Belvo" }))
    expect(await screen.findByRole("menuitem", { name: "Voir les résultats" })).toHaveAttribute("href", "/analyser?candidature_id=belvo")
    await userEvent.keyboard("{Escape}")
    await userEvent.click(screen.getByRole("button", { name: "Actions : Orée" }))
    await userEvent.click(await screen.findByRole("menuitem", { name: "Modifier" }))
    expect(await screen.findByRole("dialog", { name: "Modifier Orée" })).toBeInTheDocument()
  })

  it("opens the form or the results of a row", async () => {
    show()
    const rows = await table()
    expect(rows.getByRole("link", { name: "Voir les résultats : Belvo" })).toHaveAttribute("href", "/analyser?candidature_id=belvo")
    await userEvent.click(rows.getByRole("button", { name: "Modifier Orée" }))
    expect(await screen.findByRole("dialog", { name: "Modifier Orée" })).toBeInTheDocument()
  })
})
