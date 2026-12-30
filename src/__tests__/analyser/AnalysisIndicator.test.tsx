import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { act, cleanup, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { NuqsTestingAdapter } from "nuqs/adapters/testing"
import { toast } from "sonner"

vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn(), info: vi.fn(), warning: vi.fn(), loading: vi.fn(), dismiss: vi.fn() },
}))
const shoot = vi.hoisted(() => vi.fn())
vi.mock("canvas-confetti", () => ({ default: Object.assign(shoot, { reset: vi.fn() }) }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/dashboard" }))

import { AnalyserClient } from "@/app/(dashboard)/analyser/_components/AnalyserClient"
import { AppShell } from "@/components/layout/AppShell"
import { useAnalyseStore } from "@/store/analyse.store"
import { useAnalysisTracker } from "@/store/analysisTracker.store"
import { OFFER, analyse } from "./analyses"
import { layOut } from "./layOut"

const KEY = "cv-analyser:analyses"
const CV = { id: "cv-1", name: "cv-backend.pdf", created_at: "2026-01-01T00:00:00Z", is_default: true }
const { id: _id, cv_id: _cvId, job_description: _offer, conversation_id: _conversation, ...scores } = analyse
const user = { name: "Ada Lovelace", email: "ada@example.com", image: null }

const candidatures: Record<string, object> = {
  "cand-1": { id: "cand-1", company_name: "Datameid", job_title: "Dev IA", cv_id: "cv-1", job_description: OFFER, analyse_id: null },
  "cand-2": { id: "cand-2", company_name: "Aparté", job_title: "Dev web", cv_id: "cv-1", job_description: "Une autre offre, plus courte", analyse_id: null },
}

/** The body of each analysis asked for, and how to write to its stream. */
let runs: { body: FormData; push: (event: object) => void; end: () => void; cut: () => void }[]

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })
const notFound = () => json({ error: { code: "NOT_FOUND", message: "Not found", context: {} } }, 404)

async function serve(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const url = String(input)
  if (url.includes("/analyse-stream")) {
    const encoder = new TextEncoder()
    let controller!: ReadableStreamDefaultController<Uint8Array>
    const stream = new ReadableStream<Uint8Array>({ start: (c) => void (controller = c) })
    runs.push({
      body: init?.body as FormData,
      push: (event) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`)),
      end: () => controller.close(),
      cut: () => controller.error(new TypeError("network error")),
    })
    return new Response(stream)
  }
  const candidature = url.match(/\/api\/candidature\/(.+)$/)?.[1]
  if (candidature) return candidatures[candidature] ? json(candidatures[candidature]) : notFound()
  if (/\/api\/analyse\/.+$/.test(url)) return notFound()
  if (url.includes("/cvs")) return json([CV])
  return json({})
}

/** Goes to a page, as a link of the bar would: the address, or null for a page other than Analyser. */
function goTo(address: string | null) {
  cleanup()
  render(
    <NuqsTestingAdapter hasMemory searchParams={address?.split("?")[1] ?? ""}>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <AppShell user={user}>{address === null ? <h1>Dashboard</h1> : <AnalyserClient />}</AppShell>
      </QueryClientProvider>
    </NuqsTestingAdapter>,
  )
}

/** Long enough for the confetti to find where they start from. */
const settled = () => act(() => new Promise((resolve) => setTimeout(resolve, 300)))
/** The two shots are told apart by their number of confetti. */
const shots = () => shoot.mock.calls.map(([{ particleCount }]) => (particleCount === 60 ? "button" : "score"))

const bar = () => within(screen.getByRole("banner"))
const indicator = (name: RegExp) => bar().findByRole("link", { name })
const follow = async (name: RegExp) => goTo((await indicator(name)).getAttribute("href"))
const expectLogo = () => waitFor(() => expect(bar().getByText("MatchCV")).toBeInTheDocument())
const launchButton = () => screen.findByRole("button", { name: "Lancer l'analyse" })

const progress = { type: "progress", step: "ats", progress: 50, data: { keywords_found: ["python"] } }
const refused = { type: "error", error_code: "AI_PROVIDER_ERROR", message: "401", cause: "key_rejected", provider: "openai", step: "scoring" }

async function finish(index = 0) {
  const { body, push, end } = runs[index]!
  await act(async () => {
    push({ type: "result", ...scores, analyse_id: null })
    push({ type: "done", analyse_id: body.get("analyse_id") })
    end()
  })
}
async function fail(index = 0) {
  await act(async () => {
    runs[index]!.push(refused)
    runs[index]!.end()
  })
}

async function launchAlone() {
  goTo("/analyser")
  await screen.findByText(/cv-backend/)
  await userEvent.click(screen.getByRole("button", { name: "Suivant" }))
  await userEvent.click(await screen.findByRole("textbox", { name: "L'offre" }))
  await userEvent.paste(OFFER)
  await userEvent.click(await launchButton())
  await screen.findByRole("heading", { name: "On compare votre CV à l'offre" })
}

async function launchFor(candidatureId: string) {
  goTo(`/analyser?candidature_id=${candidatureId}`)
  await userEvent.click(await launchButton())
  await screen.findByRole("heading", { name: "On compare votre CV à l'offre" })
}

/** The page loads again: memory is gone, what the browser keeps is read. */
async function reload(address: string | null) {
  cleanup()
  useAnalyseStore.setState(useAnalyseStore.getInitialState(), true)
  await act(async () => useAnalysisTracker.persist.rehydrate())
  goTo(address)
}

describe("the analysis in the top bar", () => {
  beforeEach(() => {
    runs = []
    vi.clearAllMocks()
    useAnalyseStore.setState(useAnalyseStore.getInitialState(), true)
    useAnalysisTracker.getState().clear()
    layOut()
    vi.stubGlobal("scrollTo", vi.fn())
    vi.stubGlobal("fetch", vi.fn(serve))
    vi.spyOn(console, "error").mockImplementation(() => undefined)
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it("takes the place of the logo on every page, follows the progress, and leads back", async () => {
    goTo(null)
    await expectLogo()
    await launchAlone()
    expect(await indicator(/^Analyse en cours, 0 %/)).toBeInTheDocument()
    expect(bar().queryByText("MatchCV")).not.toBeInTheDocument()

    goTo(null)
    await act(async () => runs[0]!.push(progress))
    expect(await indicator(/^Analyse en cours, 50 %/)).toBeInTheDocument()
    // The change of state is read out, the percents are not.
    expect(bar().getByRole("status")).toHaveTextContent(/^Analyse en cours$/)

    await follow(/^Analyse en cours/)
    expect(await screen.findByRole("heading", { name: "On compare votre CV à l'offre" })).toBeInTheDocument()
  })

  it("says that the result is ready until it is opened, without a toast on another page", async () => {
    await launchFor("cand-1")
    goTo(null)
    await finish()

    expect(await indicator(/^Résultat prêt/)).toHaveAttribute("href", "/analyser?candidature_id=cand-1")
    expect(bar().getByRole("status")).toHaveTextContent("le résultat est prêt")
    expect(toast.success).not.toHaveBeenCalled()

    // Another page, then a form for something else: still unseen.
    goTo("/analyser")
    expect(await screen.findByRole("button", { name: "Suivant" })).toBeInTheDocument()
    expect(await indicator(/^Résultat prêt/)).toBeInTheDocument()

    await follow(/^Résultat prêt/)
    expect(await screen.findByText("Résultat de l'analyse")).toBeInTheDocument()
    await expectLogo()
    expect(toast.success).toHaveBeenCalledWith("Analyse rattachée à la candidature", expect.anything())
    expect(bar().getByRole("status")).toBeEmptyDOMElement()
  })

  it("says that it failed, and why once opened", async () => {
    await launchAlone()
    goTo(null)
    await fail()
    await follow(/^Échec de l'analyse/)

    expect(await screen.findByRole("alert")).toHaveTextContent("OpenAI a refusé votre clé")
    await expectLogo()
    await userEvent.click(screen.getByRole("button", { name: "Relancer l'analyse" }))
    expect(runs[1]?.body.get("job_description")).toBe(OFFER)
  })

  it("gives the logo back at once when the user is there to see the end", async () => {
    await launchAlone()
    await finish()
    expect(await screen.findByText("Résultat de l'analyse")).toBeInTheDocument()
    await expectLogo()
  })

  it("gives the logo back when the user stops the analysis", async () => {
    await launchAlone()
    await act(async () => {
      runs[0]!.push({ type: "cancelled", message: "Traitement annulé" })
      runs[0]!.end()
    })
    expect(await launchButton()).toBeInTheDocument()
    await expectLogo()
  })

  it("keeps the analysis when another candidature opens, which has to wait for its end", async () => {
    await launchFor("cand-1")
    goTo("/analyser?candidature_id=cand-2")

    expect(await launchButton()).toBeDisabled()
    expect(await launchButton()).toHaveAccessibleDescription(/Une autre analyse est en cours/)
    await act(async () => runs[0]!.push(progress))
    expect(await indicator(/^Analyse en cours, 50 %/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole("textbox", { name: "L'offre" }))
    await userEvent.paste(" et modifiée")

    // To the running one, then back to what was typed.
    goTo(screen.getByRole("link", { name: "Voir l'analyse en cours" }).getAttribute("href"))
    expect(await screen.findByRole("heading", { name: "On compare votre CV à l'offre" })).toBeInTheDocument()
    goTo("/analyser?candidature_id=cand-2")
    expect(await screen.findByRole<HTMLTextAreaElement>("textbox", { name: "L'offre" })).toHaveValue("Une autre offre, plus courte et modifiée")

    await finish()
    expect(await launchButton()).toBeEnabled()
    expect(runs).toHaveLength(1)

    // Launched before the first result is opened: both are told, one after the other.
    await userEvent.click(await launchButton())
    expect(runs[1]?.body.get("candidature_id")).toBe("cand-2")
    await finish(1)
    await screen.findByText("Résultat de l'analyse")
    expect(await indicator(/^Résultat prêt/)).toHaveAttribute("href", "/analyser?candidature_id=cand-1")
  })

  it("says after a reload that it was interrupted, and finds the CV again", async () => {
    await launchAlone()
    await reload(null)
    expect(await indicator(/^Analyse interrompue/)).toBeInTheDocument()
    expect(bar().queryByText(/en cours/)).not.toBeInTheDocument()

    await follow(/^Analyse interrompue/)
    expect(await screen.findByText("Votre analyse a été interrompue")).toBeInTheDocument()
    expect(screen.getByText(/recollez l'offre, puis relancez/)).toBeInTheDocument()
    expect(await screen.findByText("cv-backend")).toBeInTheDocument()
    expect(screen.getByRole("textbox", { name: "L'offre" })).toHaveValue("")
    await expectLogo()
  })

  it("says it in the page itself when that is the one reloaded", async () => {
    await launchAlone()
    await reload("/analyser")
    expect(await screen.findByText("Votre analyse a été interrompue")).toBeInTheDocument()
    expect(await screen.findByText("cv-backend")).toBeInTheDocument()
    await expectLogo()
  })

  it("does not take the reload for a failure when the browser cuts the stream first", async () => {
    await launchAlone()
    window.dispatchEvent(new Event("beforeunload"))
    await act(async () => runs[0]!.cut())
    expect(screen.queryByRole("alert")).not.toBeInTheDocument()

    await reload("/analyser")
    expect(await screen.findByText("Votre analyse a été interrompue")).toBeInTheDocument()
  })

  it("finds the offer again too when the analysis was for a candidature", async () => {
    await launchFor("cand-1")
    await reload("/analyser?candidature_id=cand-1")

    expect(await screen.findByText(/Votre CV et l'offre sont toujours là/)).toBeInTheDocument()
    expect(screen.getByRole("textbox", { name: "L'offre" })).toHaveValue(OFFER)
    expect(await launchButton()).toBeEnabled()
    await expectLogo()
  })

  it("still tells an unseen failure after a reload, and why", async () => {
    await launchAlone()
    goTo(null)
    await fail()
    await reload(null)
    await follow(/^Échec de l'analyse/)

    expect(await screen.findByText("Votre analyse a échoué")).toBeInTheDocument()
    expect(screen.getByText(/OpenAI a refusé votre clé/)).toBeInTheDocument()
    await expectLogo()
  })

  it("stops telling about a result that no longer exists", async () => {
    await launchAlone()
    goTo(null)
    await finish()
    await reload(null)
    await follow(/^Résultat prêt/)

    expect(await screen.findByText(/Cette analyse n'existe plus/)).toBeInTheDocument()
    await expectLogo()
  })

  it("keeps no word of the CV nor of the offer in the browser", async () => {
    await launchFor("cand-1")
    goTo(null)
    await act(async () => runs[0]!.push(progress))
    await finish()

    const kept = JSON.stringify({ ...localStorage, tracker: localStorage.getItem(KEY) })
    expect(kept).toContain(String(runs[0]!.body.get("analyse_id")))
    for (const word of ["Python", "python", "Airflow", "Datameid", "Dev IA", "cv-backend"]) expect(kept).not.toContain(word)
  })

  it("throws confetti around the button when it ends elsewhere, then from the score once opened", async () => {
    await launchAlone()
    goTo(null)
    await indicator(/^Analyse en cours/)
    await finish()
    await settled()
    expect(shots()).toEqual(["button"])

    // On another page: it has been celebrated already.
    goTo(null)
    await settled()
    expect(shots()).toEqual(["button"])

    await follow(/^Résultat prêt/)
    await screen.findByText("Résultat de l'analyse")
    await settled()
    expect(shots()).toEqual(["button", "score"])

    goTo(null)
    goTo(`/analyser?analyse_id=${String(runs[0]!.body.get("analyse_id"))}`)
    await screen.findByText("Résultat de l'analyse")
    await settled()
    expect(shots()).toEqual(["button", "score"])
  })

  it("throws them from the score only when the user is there to see the end", async () => {
    await launchAlone()
    await finish()
    await screen.findByText("Résultat de l'analyse")
    await settled()
    expect(shots()).toEqual(["score"])
  })

  it("throws none for a failure, neither in the bar nor in the page", async () => {
    await launchAlone()
    goTo(null)
    await indicator(/^Analyse en cours/)
    await fail()
    await settled()
    await follow(/^Échec de l'analyse/)
    await settled()
    expect(shots()).toEqual([])
  })

  it("moves the focus to the page when the indicator that had it goes away", async () => {
    await launchAlone()
    ;(await indicator(/^Analyse en cours/)).focus()
    await finish()
    await waitFor(() => expect(document.querySelector("[data-screen-title]")).toHaveFocus())
  })
})
