import { describe, it, expect, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ChatContextModal } from "../../app/(dashboard)/analyser/_components/modals/ChatContextModal"
import type { ChatContextApiResponse } from "../../app/(dashboard)/analyser/_types/api"

const context: ChatContextApiResponse = {
  conversation_id: "c1",
  provider: "ollama",
  model: "gemma4:e4b",
  context_window: 131_072,
  used_tokens: 20_971,
  usage_percent: 16,
}

function renderModal(props: Partial<React.ComponentProps<typeof ChatContextModal>> = {}) {
  const onClose = vi.fn()
  render(
    <ChatContextModal isOpen onClose={onClose} context={context} isLoading={false} isError={false} {...props} />,
  )
  return { onClose }
}

describe("ChatContextModal", () => {
  it("shows the model, its provider and its context window", () => {
    renderModal()

    expect(screen.getByText("Modèle").nextSibling).toHaveTextContent("gemma4:e4b")
    expect(screen.getByText("Service d'IA").nextSibling).toHaveTextContent("Ollama")
    expect(screen.getByText("Mémoire du modèle").nextSibling).toHaveTextContent("128K")
  })

  it("shows what is used out of the window, and as a percentage", () => {
    renderModal()

    expect(screen.getByText("21K / 128K")).toBeInTheDocument()
    expect(screen.getByText("16 % utilisés")).toBeInTheDocument()
    const bar = screen.getByRole("progressbar", { name: "Part de la mémoire utilisée" })
    expect(bar).toHaveAttribute("aria-valuenow", "16")
  })

  it("writes a window in millions with an M", () => {
    renderModal({ context: { ...context, context_window: 1_048_576, used_tokens: 5_000, usage_percent: 0.5 } })

    expect(screen.getByText("Mémoire du modèle").nextSibling).toHaveTextContent("1M")
  })

  it("says so, with no percentage, when the provider publishes no window", () => {
    renderModal({ context: { ...context, provider: "openai", model: "gpt-4o", context_window: null, usage_percent: null } })

    expect(screen.getByText("Mémoire du modèle").nextSibling).toHaveTextContent("Non communiqué")
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument()
    expect(screen.queryByText(/% utilisé/)).not.toBeInTheDocument()
    expect(screen.getByText(/Pourcentage indisponible/)).toBeInTheDocument()
    // What is used is still worth knowing.
    expect(screen.getByText("21K")).toBeInTheDocument()
  })

  it("keeps the bar full, not overflowing, when the estimate is past the window", () => {
    renderModal({ context: { ...context, used_tokens: 150_000, usage_percent: 114.4 } })

    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100")
    expect(screen.getByText("114 % utilisés")).toBeInTheDocument()
  })

  it("says it is loading until something arrives", () => {
    renderModal({ context: undefined, isLoading: true })

    expect(screen.getByRole("status")).toHaveTextContent("Chargement…")
  })

  it("says the details could not be fetched, rather than stay blank", () => {
    renderModal({ context: undefined, isError: true })

    expect(screen.getByRole("alert")).toHaveTextContent("Impossible de récupérer les informations du modèle.")
  })

  it("renders nothing while closed", () => {
    renderModal({ isOpen: false })

    expect(screen.queryByText("Mémoire de la conversation")).not.toBeInTheDocument()
  })

  it("closes from its close button and on Escape", async () => {
    const { onClose } = renderModal()

    await userEvent.click(within(screen.getByRole("dialog", { name: "Mémoire de la conversation" })).getByRole("button", { name: "Fermer" }))
    await userEvent.keyboard("{Escape}")

    expect(onClose).toHaveBeenCalledTimes(2)
  })
})
