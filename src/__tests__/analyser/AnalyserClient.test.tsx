import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { ReactNode } from "react"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { NuqsTestingAdapter } from "nuqs/adapters/testing"
import { toast } from "sonner"

vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn(), info: vi.fn(), warning: vi.fn(), loading: vi.fn(), dismiss: vi.fn() },
}))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/analyser" }))

import { AnalyserClient } from "@/app/(dashboard)/analyser/_components/AnalyserClient"
import { useAnalyseStore } from "@/store/analyse.store"
import { useAnswersStore } from "@/store/answers.store"
import { OFFER, analyse } from "./analyses"
import { layOut } from "./layOut"

const CV = { id: "cv-1", name: "cv-backend.pdf", created_at: "2026-01-01T00:00:00Z", is_default: true }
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

/** An answer the test writes as it goes. */
const LIVE: object[] = []

/** What the next analyses answer, one after the other. */
let answers: Array<object[] | Error | Response>
/** The CVs of the user: an import adds one. */
let cvs: Array<typeof CV>
/** The bodies received. */
let sent: FormData[]
/** The analyses asked to stop. */
let stopped: string[]
/** What asking to stop answers. */
let stopAnswer: () => Response | Promise<Response>
/** The stream of an analysis that goes on until told otherwise. */
let live: ReturnType<typeof liveStream>

function liveStream() {
  const encoder = new TextEncoder()
  let controller!: ReadableStreamDefaultController<Uint8Array>
  const body = new ReadableStream<Uint8Array>({ start: (c) => void (controller = c) })
  return {
    body,
    push: (event: object) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`)),
    end: () => controller.close(),
    cut: () => controller.error(new DOMException("aborted", "AbortError")),
  }
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })

async function serve(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const url = String(input)
  const stop = url.match(/\/analyse-stream\/(.+)\/stop$/)?.[1]
  if (stop) {
    stopped.push(stop)
    return stopAnswer()
  }
  if (url.includes("/analyse-stream")) {
    sent.push(init?.body as FormData)
    const answer = answers.shift()
    if (answer === LIVE) {
      init?.signal?.addEventListener("abort", () => live.cut())
      return new Response(live.body)
    }
    if (answer instanceof Error) throw answer
    if (answer instanceof Response) return answer
    return new Response(answer?.map((event) => `data: ${JSON.stringify(event)}\n\n`).join(""))
  }
  if (url.includes("/cvs")) {
    if (init?.method !== "POST") return json(cvs)
    const { name } = (init.body as FormData).get("file") as File
    const cv = { ...CV, id: `cv-${cvs.length + 1}`, name, is_default: cvs.length === 0 }
    cvs = [...cvs, cv]
    return json(cv, 201)
  }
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
const pdf = (name = "mon-cv.pdf") => new File(["%PDF"], name, { type: "application/pdf" })
const fileField = () => screen.getByLabelText("Importer un CV en PDF")
const next = () => userEvent.click(screen.getByRole("button", { name: "Suivant" }))
const savedCv = () => screen.getByRole("combobox", { name: "Choisir un CV enregistré" })

async function importCv(name?: string) {
  await userEvent.upload(fileField(), pdf(name))
  await screen.findByText("Importé, et ajouté à vos CV enregistrés")
}

async function fillOffer() {
  await userEvent.click(await screen.findByRole("textbox", { name: "L'offre" }))
  await userEvent.paste(OFFER)
}

async function fillAndLaunch() {
  show()
  await screen.findByText(/cv-backend/)
  await importCv()
  await next()
  await fillOffer()
  await launch()
}

describe("Analyser", () => {
  beforeEach(() => {
    answers = []
    sent = []
    stopped = []
    live = liveStream()
    stopAnswer = () => {
      live.push({ type: "cancelled", message: "Traitement annulé par l'utilisateur" })
      live.end()
      return json({ cancelled: true, message: "Traitement annulé par l'utilisateur" })
    }
    cvs = [CV]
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

    // The first step, the list, then the file.
    for (let i = 0; i < 3; i++) await userEvent.tab()

    expect(fileField()).toHaveFocus()
    expect(fileField()).toHaveAttribute("type", "file")
  })

  it("chooses the default CV, and goes from the form to the results", async () => {
    answers = [SUCCESS]
    show()
    await screen.findByText(/cv-backend/)
    await next()
    expect(await screen.findByText("cv-backend")).toBeInTheDocument()
    expect(screen.getByRole("group", { name: "Étape 2 sur 2, L'offre" })).toHaveFocus()
    await fillOffer()
    await launch()

    expect(await screen.findByText("2 demandes sur 4 couvertes")).toBeInTheDocument()
    expect(sent[0]?.get("cv_id")).toBe("cv-1")
    expect(sent[0]?.get("job_description")).toBe(OFFER)
  })

  it("says what is missing instead of launching", async () => {
    show()
    await screen.findByText(/cv-backend/)
    await next()
    await screen.findByRole("textbox", { name: "L'offre" })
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
    expect(sent[1]?.get("cv_id")).toBe("cv-2")
    expect(sent[1]?.get("job_description")).toBe(OFFER)
  })

  it("raises an alert when the model gives no score", async () => {
    answers = [refused("unusable_answer")]
    await fillAndLaunch()

    expect(await screen.findByRole("alert")).toHaveTextContent("OpenAI n'a pas donné de note")
    expect(toast.error).toHaveBeenCalledWith("OpenAI n'a pas donné de note", expect.objectContaining({ id: "analyse-failed" }))
  })

  it.each([
    ["the network is down", new TypeError("Failed to fetch")],
    ["the stream ends early", [progress("ats", 50)]],
  ])("keeps the CV and the offer when %s", async (_case, answer) => {
    answers = [answer]
    await fillAndLaunch()

    expect(await screen.findByRole("alert")).toHaveTextContent("La connexion a été coupée")
    await userEvent.click(screen.getByRole("button", { name: "Modifier le CV ou l'offre" }))

    expect(savedCv()).toHaveTextContent("mon-cv")
    await next()
    expect(await screen.findByRole("textbox", { name: "L'offre" })).toHaveValue(OFFER)
  })

  it("says under the CV that it cannot be read, and refuses it until another is chosen", async () => {
    answers = [json({ error: "No text", code: "CV_TEXT_UNREADABLE" }, 422), SUCCESS]
    await fillAndLaunch()

    expect(await screen.findByRole("alert")).toHaveTextContent("Aucun texte lisible dans ce CV")
    const cv = savedCv()
    expect(cv).toBeInvalid()
    await waitFor(() => expect(cv).toHaveFocus())

    await next()
    expect(screen.getByRole("group", { name: "Étape 1 sur 2, Votre CV" })).toBeInTheDocument()

    await importCv("corrige.pdf")
    expect(screen.queryByRole("alert")).not.toBeInTheDocument()
    await next()
    expect(await screen.findByRole("textbox", { name: "L'offre" })).toHaveValue(OFFER)
    await launch()
    await screen.findByText("2 demandes sur 4 couvertes")
    expect(sent[1]?.get("cv_id")).toBe("cv-3")
  })

  it("refuses a file that is not a PDF before sending anything", async () => {
    show()
    await userEvent.setup({ applyAccept: false }).upload(fileField(), new File(["x"], "cv.docx"))

    expect(await screen.findByRole("alert")).toHaveTextContent("Ce fichier n'est pas un PDF.")
    expect(cvs).toHaveLength(1)
  })

  it("has no list without a stored CV, and asks for a file", async () => {
    cvs = []
    show()
    await waitFor(() => expect(screen.queryByRole("combobox")).not.toBeInTheDocument())
    await next()
    expect(await screen.findByRole("alert")).toHaveTextContent("Choisissez ou importez un CV.")
    await waitFor(() => expect(fileField()).toHaveFocus())
    expect(fileField()).toBeInvalid()
    await importCv()
    expect(savedCv()).toHaveTextContent("mon-cv")
  })

  it("takes a CV pasted anywhere, on its step only", async () => {
    show()
    await screen.findByText(/cv-backend/)
    fireEvent.paste(document.body, { clipboardData: { files: [pdf("colle.pdf")] } })
    await screen.findByText("Importé, et ajouté à vos CV enregistrés")
    expect(savedCv()).toHaveTextContent("colle")
    await waitFor(() => expect(screen.getByRole("button", { name: "Suivant" })).toHaveFocus())
    await next()
    await screen.findByRole("textbox", { name: "L'offre" })
    fireEvent.paste(document.body, { clipboardData: { files: [pdf("autre.pdf")] } })
    expect(cvs).toHaveLength(2)
  })

  it("does not launch on the second half of a double click on Suivant", async () => {
    useAnalyseStore.setState({ draft: { cv: "cv-1", jobDescription: OFFER } })
    show()
    await screen.findByText(/cv-backend/)
    await next()
    const button = await screen.findByRole("button", { name: "Lancer l'analyse" })
    fireEvent.click(button, { detail: 2 })
    expect(sent).toHaveLength(0)
  })

  it("says that the stored CVs do not load, and still takes a new one", async () => {
    vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => (init?.method === "POST" ? serve(input, init) : json({}, 503))))
    show()
    expect(await screen.findByText("Vos CV enregistrés ne se chargent pas.")).toBeInTheDocument()
    vi.stubGlobal("fetch", vi.fn(serve))
    await userEvent.click(screen.getByRole("button", { name: "Réessayer" }))
    await waitFor(() => expect(savedCv()).toHaveTextContent("cv-backend"))
  })

  it("shows the Markdown of the offer laid out, and keeps the step and the text for later", async () => {
    show()
    await screen.findByText(/cv-backend/)
    await next()
    await userEvent.click(await screen.findByRole("textbox", { name: "L'offre" }))
    await userEvent.paste("# Développeur backend\n\n- **Python**\n- [Annonce](https://example.com)\n\n![logo](https://example.com/x.png)")
    await userEvent.click(screen.getByRole("button", { name: "Aperçu" }))

    const preview = screen.getByRole("region", { name: "Aperçu de l'offre" })
    expect(preview.querySelector("h1")).toHaveTextContent("Développeur backend")
    expect(preview.querySelectorAll("li")).toHaveLength(2)
    expect(screen.getByRole("link", { name: "Annonce" })).toHaveAttribute("target", "_blank")
    // Nothing is fetched from an address the offer brings.
    expect(preview.querySelector("img")).toBeNull()

    cleanup()
    show()
    expect((await screen.findByRole<HTMLTextAreaElement>("textbox", { name: "L'offre" })).value).toMatch(/^# Développeur backend/)
    await userEvent.click(screen.getByRole("button", { name: "Étape 1, Votre CV, faite" }))
    expect(await screen.findByRole("combobox")).toHaveTextContent("cv-backend")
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

  const stopButton = () => screen.findByRole("button", { name: "Arrêter l'analyse" })
  const cancelledToast = () =>
    expect(toast.info).toHaveBeenCalledWith(
      "Traitement annulé par l'utilisateur",
      expect.objectContaining({ id: "analyse-cancelled" }),
    )

  it("stops a running analysis from the keyboard, keeps the CV and the offer, and can start again", async () => {
    answers = [LIVE, SUCCESS]
    await fillAndLaunch()

    // The new screen takes the focus on its title, one frame later.
    const title = screen.getByRole("heading", { name: "On compare votre CV à l'offre" })
    await waitFor(() => expect(title).toHaveFocus())
    await userEvent.tab()
    expect(await stopButton()).toHaveFocus()
    await userEvent.keyboard("{Enter}")

    expect(await screen.findByRole("textbox", { name: "L'offre" })).toHaveValue(OFFER)
    expect(stopped).toEqual([sent[0]?.get("analyse_id")])
    cancelledToast()
    expect(screen.queryByRole("alert")).not.toBeInTheDocument()

    await launch()
    expect(await screen.findByText("2 demandes sur 4 couvertes")).toBeInTheDocument()
    expect(sent[1]?.get("analyse_id")).not.toBe(sent[0]?.get("analyse_id"))
  })

  it("cuts the connection when the server cannot be asked to stop", async () => {
    answers = [LIVE]
    stopAnswer = () => json({ error: { code: "INTERNAL_ERROR", message: "x", context: {} } }, 500)
    await fillAndLaunch()

    await userEvent.click(await stopButton())

    expect(await screen.findByRole("textbox", { name: "L'offre" })).toHaveValue(OFFER)
    cancelledToast()
  })

  it("shows the result when it is too late to stop", async () => {
    answers = [LIVE]
    stopAnswer = () => json({ cancelled: false, message: null })
    await fillAndLaunch()

    await userEvent.click(await stopButton())
    await waitFor(async () => expect(await stopButton()).toBeEnabled())
    SUCCESS.forEach(live.push)
    live.end()

    expect(await screen.findByText("2 demandes sur 4 couvertes")).toBeInTheDocument()
    expect(toast.info).not.toHaveBeenCalled()
  })
})
