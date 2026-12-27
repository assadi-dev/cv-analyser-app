import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { ReactNode } from "react"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { NuqsTestingAdapter } from "nuqs/adapters/testing"

vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn(), info: vi.fn(), warning: vi.fn(), loading: vi.fn(), dismiss: vi.fn() },
}))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/analyser" }))

import { AnalyserClient } from "@/app/(dashboard)/analyser/_components/AnalyserClient"
import { useAnalyseStore } from "@/store/analyse.store"
import { useAnswersStore } from "@/store/answers.store"
import { OFFER, analyse } from "./analyses"
import { layOut } from "./layOut"

const CVS = [{ id: "cv-1", name: "cv-backend.pdf", created_at: "2026-01-01T00:00:00Z", is_default: true }]
const { id: _id, cv_id: _cvId, job_description: _offer, conversation_id: _conversation, ...scores } = analyse

const progress = (step: string, value: number, data = {}) => ({ type: "progress", step, progress: value, data })
const SUCCESS = [
  progress("ats", 50, { keywords_found: ["python"] }),
  { type: "result", ...scores, analyse_id: "analyse-1" },
  { type: "done", analyse_id: "analyse-1" },
]
const refused = (cause: string) => [
  progress("ats", 50),
  { type: "error", error_code: "AI_PROVIDER_ERROR", message: "401", cause, provider: "openai", step: "scoring" },
]

/** What the next analyses answer, one after the other. */
let answers: Array<object[] | Error | Response>
/** The bodies received. */
let sent: FormData[]

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })

async function serve(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const url = String(input)
  if (url.includes("/analyse-stream")) {
    sent.push(init?.body as FormData)
    const answer = answers.shift()
    if (answer instanceof Error) throw answer
    if (answer instanceof Response) return answer
    return new Response(answer?.map((event) => `data: ${JSON.stringify(event)}\n\n`).join(""))
  }
  if (url.includes("/cvs")) return json(CVS)
  if (url.includes("/chat/context")) return json({ conversation_id: null, provider: "ollama", model: "m", context_window: null, used_tokens: 0, usage_percent: null })
  return json({})
}

function show() {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <NuqsTestingAdapter hasMemory>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>
    </NuqsTestingAdapter>
  )
  // In the <main> of the layout, where the page looks for what to focus.
  return render(<main><AnalyserClient /></main>, { wrapper })
}

const offerField = () => screen.getByRole("textbox", { name: "L'offre" })
const launch = () => userEvent.click(screen.getByRole("button", { name: "Lancer l'analyse" }))
const relaunch = () => userEvent.click(screen.getByRole("button", { name: "Relancer l'analyse" }))
const pdf = new File(["%PDF"], "mon-cv.pdf", { type: "application/pdf" })
const fileField = () => screen.getByLabelText("Importer un PDF")

async function fillAndLaunch() {
  show()
  await userEvent.upload(fileField(), pdf)
  await userEvent.click(offerField())
  await userEvent.paste(OFFER)
  await launch()
}

describe("Analyser", () => {
  beforeEach(() => {
    answers = []
    sent = []
    useAnalyseStore.getState().reset()
    useAnswersStore.setState({ byAnalyse: {} })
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

  it("gives the import of the CV to the keyboard", async () => {
    show()
    await screen.findByText(/cv-backend/)

    await userEvent.tab()
    await userEvent.tab()

    expect(fileField()).toHaveFocus()
    expect(fileField()).toHaveAttribute("type", "file")
  })

  it("chooses the default CV, and goes from the form to the results", async () => {
    answers = [SUCCESS]
    show()
    await screen.findByText(/cv-backend/)
    await userEvent.click(offerField())
    await userEvent.paste(OFFER)
    await launch()

    expect(await screen.findByText("2 demandes sur 4 couvertes")).toBeInTheDocument()
    expect(sent[0]?.get("cv_id")).toBe("cv-1")
    expect(sent[0]?.get("job_description")).toBe(OFFER)
  })

  it("says what is missing instead of launching", async () => {
    show()
    await screen.findByText(/cv-backend/)
    await launch()

    await waitFor(() => expect(offerField()).toBeInvalid())
    expect(sent).toHaveLength(0)
  })

  it("leads to the key when the service refuses it, and finds everything again on the way back", async () => {
    answers = [refused("key_rejected"), SUCCESS]
    await fillAndLaunch()

    expect(await screen.findByRole("alert")).toHaveTextContent("OpenAI a refusé votre clé")
    expect(screen.getByRole("link", { name: "Vérifier ma clé" })).toHaveAttribute("href", "/parametres?section=ai")

    // Off to the settings, then back.
    cleanup()
    show()
    await relaunch()

    expect(await screen.findByText("2 demandes sur 4 couvertes")).toBeInTheDocument()
    expect((sent[1]?.get("cv_file") as File).name).toBe("mon-cv.pdf")
    expect(sent[1]?.get("job_description")).toBe(OFFER)
  })

  it.each([
    ["the network is down", new TypeError("Failed to fetch")],
    ["the stream ends early", [progress("ats", 50)]],
  ])("keeps the CV and the offer when %s", async (_case, answer) => {
    answers = [answer]
    await fillAndLaunch()

    expect(await screen.findByRole("alert")).toHaveTextContent("La connexion a été coupée")
    await userEvent.click(screen.getByRole("button", { name: "Modifier le CV ou l'offre" }))

    expect(offerField()).toHaveValue(OFFER)
    expect(screen.getByText("mon-cv.pdf")).toBeInTheDocument()
  })

  it("says under the CV that it cannot be read, and refuses it until another is chosen", async () => {
    answers = [json({ error: "No text", code: "CV_TEXT_UNREADABLE" }, 422), SUCCESS]
    await fillAndLaunch()

    expect(await screen.findByRole("alert")).toHaveTextContent("Aucun texte lisible dans ce PDF")
    const cv = screen.getByRole("combobox", { name: "Votre CV" })
    expect(cv).toBeInvalid()
    await waitFor(() => expect(cv).toHaveFocus())
    expect(offerField()).toHaveValue(OFFER)

    await launch()
    expect(sent).toHaveLength(1)

    await userEvent.upload(fileField(), new File(["%PDF"], "corrige.pdf", { type: "application/pdf" }))
    expect(screen.queryByRole("alert")).not.toBeInTheDocument()
    await launch()
    await screen.findByText("2 demandes sur 4 couvertes")
    expect((sent[1]?.get("cv_file") as File).name).toBe("corrige.pdf")
  })

  it("refuses a file that is not a PDF before sending anything", async () => {
    show()
    await userEvent.setup({ applyAccept: false }).upload(fileField(), new File(["x"], "cv.docx"))

    expect(await screen.findByRole("alert")).toBeInTheDocument()
    expect(sent).toHaveLength(0)
  })

  it("opens the chat from the results, and comes back to them", async () => {
    answers = [SUCCESS]
    await fillAndLaunch()
    await screen.findByText("2 demandes sur 4 couvertes")

    await userEvent.click(document.querySelector("[data-open-chat]")!)
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Votre question" })).toHaveFocus())

    await userEvent.click(screen.getByRole("button", { name: "Retour aux résultats" }))
    await waitFor(() => expect(document.querySelector("[data-open-chat]")).toHaveFocus())
  })
})
