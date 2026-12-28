import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

vi.mock("@/api/stats.api", async (original) => ({
  ...(await original<object>()),
  fetchSetup: vi.fn(), fetchApplicationStats: vi.fn(), fetchScoreStats: vi.fn(),
}))
vi.mock("@/api/me.api", async (original) => ({ ...(await original<object>()), fetchMe: vi.fn() }))
vi.mock("@/api/goal.api", async (original) => ({
  ...(await original<object>()),
  fetchGoal: vi.fn(), saveGoal: vi.fn(), deleteGoal: vi.fn(),
}))

import * as goalApi from "@/api/goal.api"
import { fetchMe } from "@/api/me.api"
import * as statsApi from "@/api/stats.api"
import { DashboardClient } from "@/app/(dashboard)/dashboard/_components/DashboardClient"
import { applications, goal, noApplications, noScores, scores, setup, user } from "./fixtures"

const down = new Error("503")
const api = { ...vi.mocked(statsApi), ...vi.mocked(goalApi) }

function show() {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })}>
      <main id="contenu" tabIndex={-1}><DashboardClient firstName="Camille" allowLocal /></main>
    </QueryClientProvider>,
  )
}
const loaded = () => screen.findByRole("heading", { level: 1, name: /Vos scores|candidatures|Bienvenue/ })
const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }))

beforeEach(() => {
  vi.clearAllMocks()
  api.fetchSetup.mockResolvedValue(setup)
  api.fetchApplicationStats.mockResolvedValue(applications)
  api.fetchScoreStats.mockResolvedValue(scores)
  api.fetchGoal.mockResolvedValue(goal)
  vi.mocked(fetchMe).mockResolvedValue(user)
})

describe("the dashboard", () => {
  it("shows every block, and no board", async () => {
    show()
    expect(await loaded()).toHaveTextContent("Vos scores progressent")
    for (const name of ["Cette semaine", "Évolution du score", "Rythme", "Parcours", "Zone géographique", "Plateforme", "Type de contrat"]) {
      expect(screen.getByRole("heading", { level: 2, name })).toBeInTheDocument()
    }
    expect(screen.queryByText(/kanban/i)).not.toBeInTheDocument()
  })

  it("says it is loading, with the main action already there", () => {
    api.fetchApplicationStats.mockReturnValue(new Promise(() => {}))
    show()
    expect(screen.getByRole("status")).toHaveTextContent("Chargement du dashboard")
    expect(screen.getByRole("link", { name: "Analyser une offre" })).toHaveAttribute("href", "/analyser")
    expect(screen.queryByText("0")).not.toBeInTheDocument()
  })

  it("shows no figure when nothing loads, then comes back", async () => {
    api.fetchSetup.mockRejectedValueOnce(down)
    api.fetchApplicationStats.mockRejectedValueOnce(down)
    show()
    expect(await screen.findByRole("alert")).toHaveTextContent("Vos statistiques ne se chargent pas")
    expect(screen.queryByText("0")).not.toBeInTheDocument()
    await press("Réessayer")
    expect(await loaded()).toBeInTheDocument()
    expect(document.getElementById("contenu")).toHaveFocus()
  })

  it("only loses the score card when the scores fail", async () => {
    api.fetchScoreStats.mockRejectedValueOnce(down)
    show()
    expect(await loaded()).toHaveTextContent("14 candidatures envoyées")
    expect(screen.getByRole("alert")).toHaveTextContent("Vos scores ne se chargent pas")
    expect(screen.getByText("indisponible")).toBeInTheDocument()
    expect(screen.getByText("Objectif atteint 1 semaine sur 8.")).toBeInTheDocument()

    let answer!: (value: typeof scores) => void
    api.fetchScoreStats.mockReturnValueOnce(new Promise((resolve) => { answer = resolve }))
    await press("Réessayer")
    // The rest of the page does not move while the card tries again.
    expect(screen.getByRole("heading", { level: 2, name: "Parcours" })).toBeInTheDocument()
    expect(screen.queryByText("Chargement du dashboard")).not.toBeInTheDocument()
    expect(document.body).not.toHaveFocus()
    answer(scores)
    expect(await screen.findByText("67 de moyenne sur 6 analyses")).toBeInTheDocument()
    expect(document.body).not.toHaveFocus()
    expect(api.fetchApplicationStats).toHaveBeenCalledTimes(1)
  })

  it("only loses the goal when the goal fails", async () => {
    api.fetchGoal.mockRejectedValueOnce(down)
    show()
    expect(await loaded()).toHaveTextContent("Vos scores progressent")
    expect(screen.getByRole("alert")).toHaveTextContent("Votre objectif ne se charge pas")
    // Not "no goal": that would invite to overwrite the one that did not load.
    expect(screen.queryByRole("button", { name: "Définir un objectif" })).not.toBeInTheDocument()
    await press("Réessayer")
    expect(await screen.findByRole("heading", { name: "Cette semaine" })).toBeInTheDocument()
    expect(screen.getByRole("region", { name: "Objectif" })).toHaveFocus()
  })

  it("reads the curve with the arrows and changes score", async () => {
    show()
    await loaded()
    const chart = screen.getByRole("slider", { name: "Score Global par analyse" })
    expect(chart).toHaveAttribute("aria-valuetext", "Entreprise 5, 15 décembre : 78 sur 100")
    chart.focus()
    await userEvent.keyboard("{ArrowLeft}")
    expect(chart).toHaveAttribute("aria-valuetext", "Entreprise 4, 14 décembre : 76 sur 100")
    await press("ATS")
    expect(screen.getByRole("slider", { name: "Score ATS par analyse" })).toHaveAttribute("aria-valuetext", expect.stringContaining("68 sur 100"))
    expect(screen.getByText("57 de moyenne sur 6 analyses")).toBeInTheDocument()
  })
})

describe("the first day", () => {
  beforeEach(() => {
    api.fetchSetup.mockResolvedValue({ ...setup, ai_configured: false, has_cv: false, has_analysis: false, has_application: false })
    api.fetchApplicationStats.mockResolvedValue(noApplications)
    api.fetchScoreStats.mockResolvedValue(noScores)
    api.fetchGoal.mockResolvedValue(null)
  })

  it("shows three steps instead of empty charts", async () => {
    show()
    expect(await loaded()).toHaveTextContent("Bienvenue, Camille")
    expect(within(screen.getAllByRole("list")[0]!).getAllByRole("listitem")).toHaveLength(3)
    // The banner, then the first step.
    expect(screen.getAllByRole("button", { name: "Choisir : Choisissez votre service d'IA" })).toHaveLength(2)
    expect(screen.getByRole("link", { name: /^Importer/ })).toHaveAttribute("href", "/parametres?section=cvs")
    expect(screen.queryByRole("slider")).not.toBeInTheDocument()
  })

  it("no longer opens the AI setup once a service is chosen", async () => {
    api.fetchSetup.mockResolvedValue({ ...setup, has_cv: false, has_analysis: false, has_application: false })
    show()
    await loaded()
    expect(screen.queryByRole("button", { name: /^Choisir/ })).not.toBeInTheDocument()
    expect(screen.getByText("1 étape terminée sur 3")).toBeInTheDocument()
  })
})

describe("the goal", () => {
  it("is set with a typed number, by month", async () => {
    api.fetchGoal.mockResolvedValue(null)
    api.saveGoal.mockResolvedValue({ ...goal, applications_target: 12, period: "month" })
    show()
    await loaded()
    await press("Définir un objectif")
    const number = await screen.findByLabelText("Candidatures à envoyer")
    await userEvent.clear(number)
    await userEvent.type(number, "12")
    await userEvent.click(screen.getByRole("combobox", { name: "Période" }))
    await userEvent.click(await screen.findByRole("option", { name: "par mois" }))
    await press("Enregistrer l'objectif")
    await waitFor(() => expect(api.saveGoal.mock.calls[0]?.[0]).toEqual({ applications_target: 12, period: "month", score_target: 80, duration_months: 2 }))
    expect(await screen.findByRole("heading", { name: "Ce mois-ci" })).toBeInTheDocument()
  })

  it("refuses an impossible number", async () => {
    show()
    await loaded()
    await press("Modifier")
    const number = await screen.findByLabelText("Candidatures à envoyer")
    await userEvent.clear(number)
    expect(await screen.findByText("Entrez un nombre entier entre 1 et 50.")).toBeInTheDocument()
    await press("Enregistrer l'objectif")
    expect(api.saveGoal).not.toHaveBeenCalled()
  })

  it("stays open with what was typed when the API refuses", async () => {
    api.saveGoal.mockRejectedValue(down)
    show()
    await loaded()
    await press("Modifier")
    await userEvent.click(await screen.findByRole("button", { name: "Une de plus" }))
    await press("Enregistrer l'objectif")
    await waitFor(() => expect(api.saveGoal).toHaveBeenCalled())
    expect(screen.getByLabelText("Candidatures à envoyer")).toHaveValue("5")
  })

  it("can be deleted", async () => {
    api.deleteGoal.mockResolvedValue(undefined)
    show()
    await loaded()
    await press("Modifier")
    await userEvent.click(await screen.findByRole("button", { name: "Supprimer" }))
    expect(await screen.findByRole("heading", { name: "Fixez-vous un cap" })).toBeInTheDocument()
  })
})
