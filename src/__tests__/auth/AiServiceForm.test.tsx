import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

vi.mock("@/api/ai-provider.api", () => ({ testAiProviderDraft: vi.fn(), updateAiProvider: vi.fn() }))
vi.mock("@/api/ai-models.api", () => ({ AI_MODELS_QUERY_KEY: "ai-models", fetchAiModels: vi.fn() }))

import { fetchAiModels } from "@/api/ai-models.api"
import { testAiProviderDraft, updateAiProvider } from "@/api/ai-provider.api"
import { AiServiceForm } from "@/app/bienvenue/_components/forms/AiServiceForm"
import { isValidAddress } from "@/lib/ai-provider/address"

const test = vi.mocked(testAiProviderDraft)
const save = vi.mocked(updateAiProvider)
const listModels = vi.mocked(fetchAiModels)

const OK = { success: true, provider: "ollama" as const, model: "m", message: "ok", latency_ms: 640, error_code: null }
const refused = (error_code: "key_rejected" | "unreachable" | "endpoint_refused") => ({ ...OK, success: false, error_code })

function show(allowLocal = true) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { mutations: { retry: false } } })}>
      <AiServiceForm allowLocal={allowLocal} />
    </QueryClientProvider>,
  )
}

const service = (name: RegExp) => screen.getByRole("button", { name })
const run = () => userEvent.click(service(/Tester la connexion/))
const model = () => screen.getByLabelText("Modèle")

beforeEach(() => {
  vi.clearAllMocks()
  test.mockResolvedValue(OK)
  save.mockResolvedValue({} as never)
  listModels.mockResolvedValue({ provider: "ollama", models: ["llama3.2:latest", "qwen3:8b"] })
})

describe("the first choice of an AI service", () => {
  it("starts on Ollama in development", () => {
    show()
    expect(service(/^Ollama/)).toHaveAttribute("aria-pressed", "true")
    expect(screen.getByLabelText("Adresse du serveur")).toHaveValue("http://localhost:11434")
  })

  it("starts on nothing in production, without Ollama", async () => {
    show(false)
    expect(screen.queryByRole("button", { name: /^Ollama/ })).not.toBeInTheDocument()
    expect(screen.queryByLabelText("Modèle")).not.toBeInTheDocument()
    await run()
    expect(await screen.findByText("Choisissez un service.")).toBeInTheDocument()
    expect(service(/^OpenAI/)).toHaveFocus()
    expect(test).not.toHaveBeenCalled()
  })

  it("can be put off", () => {
    show()
    expect(screen.getByRole("link", { name: "Plus tard" })).toHaveAttribute("href", "/dashboard")
  })

  it("saves after a successful test, then goes on to the dashboard", async () => {
    show()
    await run()
    const next = await screen.findByRole("link", { name: "Continuer" })
    expect(next).toHaveAttribute("href", "/dashboard")
    expect(next).toHaveFocus()
    expect(screen.getByRole("status")).toHaveTextContent("Ollama répond en 640 ms.")
    expect(save).toHaveBeenCalledWith(test.mock.calls[0]?.[0])
  })

  it("saves nothing when the test fails, and goes to the field to correct", async () => {
    test.mockResolvedValue(refused("unreachable"))
    show()
    await run()
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Ollama ne répond pas."))
    expect(save).not.toHaveBeenCalled()
    await waitFor(() => expect(screen.getByLabelText("Adresse du serveur")).toHaveFocus())
    expect(screen.queryByRole("link", { name: "Continuer" })).not.toBeInTheDocument()
  })

  it("says so when the test succeeds but nothing could be saved", async () => {
    save.mockRejectedValue(new Error("500"))
    show()
    await run()
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(/n'ont pas pu être enregistrés/))
    expect(screen.queryByRole("link", { name: "Continuer" })).not.toBeInTheDocument()
  })

  it("forgets the result once a setting changes", async () => {
    show()
    await run()
    await screen.findByRole("link", { name: "Continuer" })
    await userEvent.type(model(), "x")
    // The open list hides the rest of the page from screen readers.
    await userEvent.keyboard("{Escape}")
    expect(model()).toHaveValue("llama3.2:latestx")
    expect(service(/Tester la connexion/)).toBeInTheDocument()
    expect(screen.getByRole("status")).toBeEmptyDOMElement()
  })

  it("asks for a key, and never carries it over to another service", async () => {
    show()
    await userEvent.click(service(/^OpenAI/))
    await run()
    expect(await screen.findByText("Collez votre clé API.")).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText("Clé API"), "sk-openai")
    await userEvent.click(service(/^Mistral/))
    expect(screen.getByLabelText("Clé API")).toHaveValue("")
    await waitFor(() => expect(listModels).toHaveBeenCalled())
    for (const [call] of listModels.mock.calls) {
      if (call.apiKey === "sk-openai") expect(call.provider).toBe("openai")
    }
  })

  it("tests a custom service with an address and a free model name", async () => {
    show()
    await userEvent.click(service(/^Personnalisé/))
    await userEvent.type(screen.getByLabelText(/^Endpoint/), "https://llm.example.com/v1")
    await userEvent.type(model(), "mon-modele")
    await run()
    await waitFor(() => expect(save).toHaveBeenCalled())
    expect(save).toHaveBeenCalledWith({
      ai_provider: "custom", ai_model: "mon-modele", ai_api_key: "", ai_base_url: "https://llm.example.com/v1",
    })
  })

  it("picks a model that is installed when the usual one is not", async () => {
    listModels.mockResolvedValue({ provider: "ollama", models: ["qwen3:8b"] })
    show()
    await waitFor(() => expect(model()).toHaveValue("qwen3:8b"))
  })
})

describe("the address of a service", () => {
  it("must use https, except on this machine during development", () => {
    expect(isValidAddress("custom", "https://llm.example.com/v1")).toBe(true)
    expect(isValidAddress("custom", "http://localhost:1234/v1")).toBe(true)
    for (const bad of ["", "llm.example.com", "http://llm.example.com", "https://a:b@llm.example.com", "https://x.fr?k=1"]) {
      expect(isValidAddress("custom", bad)).toBe(false)
    }
    vi.stubEnv("NODE_ENV", "production")
    expect(isValidAddress("custom", "http://localhost:1234/v1")).toBe(false)
    vi.unstubAllEnvs()
  })
})
