import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

const sendMessage = vi.fn()
const chat = {
  messages: [] as unknown[],
  isPending: false,
  isEnabled: true,
  reasoning: "",
  isReasoning: true,
  sendMessage,
}

vi.mock("../../app/(dashboard)/analyser/_hooks/useChatMessage", () => ({
  useChatMessage: () => chat,
}))
vi.mock("../../app/(dashboard)/analyser/_hooks/useChatPanel", () => ({
  useChatPanel: () => ({ close: vi.fn() }),
}))
vi.mock("@/hooks/use-highlighted-code", () => ({
  useHighlightedCode: (code: string) => code.split("\n"),
}))

import { ChatPanel } from "../../app/(dashboard)/analyser/_components/ChatBot/ChatPanel"

function renderPanel() {
  return render(<ChatPanel result={null} recommendations={[]} />)
}

describe("ChatPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    Object.assign(chat, { messages: [], isPending: false, isEnabled: true, reasoning: "", isReasoning: true })
  })

  it("owns its width on the card, so the thread fills it and the suggestions cannot stretch it", () => {
    // The card used to size itself on its content: the suggestions row (all of
    // them on one line) made it far wider than the thread, which kept a fixed
    // 18vw. jsdom has no layout, so the guard is on where the width lives.
    const { container } = renderPanel()

    expect(container.firstElementChild).toHaveClass("lg:w-[calc(18vw+2.5rem)]")
    expect(container.querySelector("[data-slot=card-content]")).toHaveClass("w-full")
    expect(container.querySelector("[data-slot=card-content]")?.className).not.toContain("18vw")
  })

  it("sends a suggestion as the question, in one click", async () => {
    renderPanel()

    await userEvent.click(screen.getByRole("button", { name: "Comment améliorer mon score ATS ?" }))

    expect(sendMessage).toHaveBeenCalledWith("Comment améliorer mon score ATS ?")
  })

  it("sends the typed question on Enter and clears the field", async () => {
    renderPanel()
    const field = screen.getByRole("textbox", { name: "Votre question" })

    await userEvent.type(field, "Mes points forts ?{Enter}")

    expect(sendMessage).toHaveBeenCalledWith("Mes points forts ?")
    expect(field).toHaveValue("")
  })

  it("keeps Shift+Enter for a new line", async () => {
    renderPanel()
    const field = screen.getByRole("textbox", { name: "Votre question" })

    await userEvent.type(field, "ligne 1{Shift>}{Enter}{/Shift}ligne 2")

    expect(sendMessage).not.toHaveBeenCalled()
    expect(field).toHaveValue("ligne 1\nligne 2")
  })

  it("does not send an empty question", async () => {
    renderPanel()

    expect(screen.getByRole("button", { name: "Envoyer" })).toBeDisabled()
    await userEvent.type(screen.getByRole("textbox", { name: "Votre question" }), "   {Enter}")

    expect(sendMessage).not.toHaveBeenCalled()
  })

  it("locks the field and the suggestions until there is an analysis to talk about", async () => {
    chat.isEnabled = false
    renderPanel()

    expect(screen.getByRole("textbox", { name: "Votre question" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Comment améliorer mon score ATS ?" })).toBeDisabled()
    expect(screen.getByText("Analyse requise")).toBeInTheDocument()
  })

  it("locks them too while an answer is on its way, and shows the agent thinking", () => {
    Object.assign(chat, {
      isPending: true,
      messages: [{ id: "1", role: "user", content: "Bonjour", timestamp: "2026-01-01T00:00:00Z" }],
    })
    renderPanel()

    expect(screen.getByRole("button", { name: "Comment améliorer mon score ATS ?" })).toBeDisabled()
    expect(screen.getByRole("status")).toHaveTextContent("Réflexion en cours")
  })

  it("shows the thinking as it arrives, open, while the model is still at it", async () => {
    Object.assign(chat, {
      isPending: true,
      reasoning: "Je compare le CV et l'offre.",
      isReasoning: true,
      messages: [{ id: "1", role: "user", content: "Bonjour", timestamp: "2026-01-01T00:00:00Z" }],
    })
    renderPanel()

    expect(screen.getByRole("status")).toHaveTextContent("Réflexion en cours")
    expect(screen.getByText("Je compare le CV et l'offre.")).toBeVisible()
  })

  it("folds the thinking away once the answer has started", () => {
    Object.assign(chat, {
      isPending: true,
      reasoning: "Je compare le CV et l'offre.",
      isReasoning: false,
      messages: [{ id: "1", role: "user", content: "Bonjour", timestamp: "2026-01-01T00:00:00Z" }],
    })
    renderPanel()

    expect(screen.getByRole("status")).toHaveTextContent("Réflexion terminée")
    expect(screen.queryByText("Je compare le CV et l'offre.")).not.toBeInTheDocument()
  })

  it("shows an answer as markdown, with its reasoning folded away and its code block copyable", () => {
    Object.assign(chat, {
      messages: [
        { id: "1", role: "user", content: "Un exemple ?", timestamp: "2026-01-01T00:00:00Z" },
        {
          id: "2",
          role: "assistant",
          content: "Voici **un exemple** :\n\n```ts\nconst a = 1\n```",
          reasoning: "Je cherche un exemple court.",
          timestamp: "2026-01-01T00:00:01Z",
        },
      ],
    })
    const { container } = renderPanel()

    expect(screen.getByText("un exemple").tagName).toBe("STRONG")
    expect(container.querySelector("[data-slot=code-block]")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Copier" })).toBeInTheDocument()
    expect(screen.getByText("Réflexion terminée")).toBeInTheDocument()
    expect(screen.queryByText("Je cherche un exemple court.")).not.toBeInTheDocument()
  })
})
