import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { FakeSpeechRecognition, installFakeSpeechRecognition } from "./fakeSpeechRecognition"

const { toastError } = vi.hoisted(() => ({ toastError: vi.fn() }))
vi.mock("sonner", () => ({
  toast: { error: toastError, success: vi.fn(), info: vi.fn(), warning: vi.fn(), loading: vi.fn(), dismiss: vi.fn() },
}))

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
const refetchContext = vi.fn()
const chatContext = {
  context: {
    conversation_id: "c1",
    provider: "ollama",
    model: "gemma4:e4b",
    context_window: 131_072,
    used_tokens: 20_971,
    usage_percent: 16,
  } as unknown,
  isLoading: false,
  isError: false,
  isFetching: false,
  refetch: refetchContext,
}
vi.mock("../../app/(dashboard)/analyser/_hooks/useChatContext", () => ({
  useChatContext: () => chatContext,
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

  describe("dictation", () => {
    const startLabel = "Dicter votre question"
    const stopLabel = "Arrêter la dictée"

    beforeEach(() => {
      installFakeSpeechRecognition()
    })

    afterEach(() => {
      vi.unstubAllGlobals()
    })

    async function startDictation() {
      await userEvent.click(screen.getByRole("button", { name: startLabel }))
      act(() => FakeSpeechRecognition.last().begin())
    }

    it("has no microphone on a browser without speech recognition", () => {
      vi.unstubAllGlobals()
      renderPanel()

      expect(screen.queryByRole("button", { name: startLabel })).not.toBeInTheDocument()
      expect(screen.getByRole("button", { name: "Envoyer" })).toBeInTheDocument()
    })

    it("offers the microphone next to the send button, and it is not a way to send", async () => {
      renderPanel()

      const microphone = screen.getByRole("button", { name: startLabel })
      expect(microphone).toHaveAttribute("type", "button")
      expect(microphone.parentElement).toContainElement(screen.getByRole("button", { name: "Envoyer" }))

      await userEvent.click(microphone)
      expect(sendMessage).not.toHaveBeenCalled()
    })

    it("locks the microphone with the field, until there is an analysis to talk about", () => {
      chat.isEnabled = false
      renderPanel()

      expect(screen.getByRole("button", { name: startLabel })).toBeDisabled()
    })

    it("turns into a stop button while it listens", async () => {
      renderPanel()

      await startDictation()

      expect(screen.getByRole("button", { name: stopLabel })).toBeInTheDocument()
      expect(screen.queryByRole("button", { name: startLabel })).not.toBeInTheDocument()
    })

    it("writes what is heard into the field as it comes, replacing the words the browser revises", async () => {
      renderPanel()
      const field = screen.getByRole("textbox", { name: "Votre question" })
      await startDictation()

      act(() => FakeSpeechRecognition.last().hear("quel est mon sc"))
      expect(field).toHaveValue("quel est mon sc")

      act(() => FakeSpeechRecognition.last().hear("quel est mon score"))
      expect(field).toHaveValue("quel est mon score")
    })

    it("adds the dictation after what was typed, and keeps it for the next dictation", async () => {
      renderPanel()
      const field = screen.getByRole("textbox", { name: "Votre question" })
      await userEvent.type(field, "Bonjour")
      await startDictation()

      act(() => FakeSpeechRecognition.last().hear("quel est mon score"))
      await userEvent.click(screen.getByRole("button", { name: stopLabel }))
      act(() => FakeSpeechRecognition.last().finish())
      expect(field).toHaveValue("Bonjour quel est mon score")

      await startDictation()
      act(() => FakeSpeechRecognition.last().hear("et mes points faibles"))
      expect(field).toHaveValue("Bonjour quel est mon score et mes points faibles")
    })

    it("keeps listening through the browser closing its own session: only the person stops it", async () => {
      renderPanel()
      const field = screen.getByRole("textbox", { name: "Votre question" })
      await startDictation()
      const recognition = FakeSpeechRecognition.last()
      act(() => recognition.hear("quel est mon score"))

      act(() => recognition.finish())
      act(() => recognition.begin())

      expect(screen.getByRole("button", { name: stopLabel })).toBeInTheDocument()
      act(() => recognition.hear("et mes points faibles"))
      expect(field).toHaveValue("quel est mon score et mes points faibles")

      await userEvent.click(screen.getByRole("button", { name: stopLabel }))
      expect(recognition.stop).toHaveBeenCalledOnce()
    })

    it("leaves the question to be read and sent by the user", async () => {
      renderPanel()
      await startDictation()

      act(() => FakeSpeechRecognition.last().hear("quel est mon score"))
      await userEvent.click(screen.getByRole("button", { name: stopLabel }))
      act(() => FakeSpeechRecognition.last().finish())

      expect(sendMessage).not.toHaveBeenCalled()
      expect(screen.getByRole("button", { name: "Envoyer" })).toBeEnabled()
    })

    it("sends the dictated question, and what the microphone says afterwards does not refill the field", async () => {
      renderPanel()
      const field = screen.getByRole("textbox", { name: "Votre question" })
      await startDictation()
      const recognition = FakeSpeechRecognition.last()
      act(() => recognition.hear("quel est mon score"))

      await userEvent.type(field, "{Enter}")

      expect(sendMessage).toHaveBeenCalledWith("quel est mon score")
      expect(field).toHaveValue("")
      expect(recognition.abort).toHaveBeenCalledOnce()

      act(() => recognition.hear("quel est mon score et"))
      expect(field).toHaveValue("")
    })

    it("cuts the dictation when a suggestion is sent, for the same reason", async () => {
      renderPanel()
      await startDictation()
      const recognition = FakeSpeechRecognition.last()

      await userEvent.click(screen.getByRole("button", { name: "Comment améliorer mon score ATS ?" }))

      expect(recognition.abort).toHaveBeenCalledOnce()
    })

    it("gives way to the keyboard: typing over a dictation cancels it, and the typed text stays", async () => {
      renderPanel()
      const field = screen.getByRole("textbox", { name: "Votre question" })
      await startDictation()
      const recognition = FakeSpeechRecognition.last()
      act(() => recognition.hear("mon score"))

      await userEvent.type(field, "?")

      expect(recognition.abort).toHaveBeenCalledOnce()
      expect(field).toHaveValue("mon score?")

      act(() => recognition.hear("mon score est"))
      expect(field).toHaveValue("mon score?")
    })

    it("does not cancel anything when typing with the microphone off", async () => {
      renderPanel()

      await userEvent.type(screen.getByRole("textbox", { name: "Votre question" }), "Bonjour")

      expect(FakeSpeechRecognition.instances).toHaveLength(0)
    })

    it("cuts the dictation when the field gets locked", async () => {
      const { rerender } = renderPanel()
      await startDictation()
      const recognition = FakeSpeechRecognition.last()

      chat.isEnabled = false
      rerender(<ChatPanel result={null} recommendations={[]} />)

      expect(recognition.abort).toHaveBeenCalledOnce()
    })

    describe("waveform", () => {
      it("is not there while the microphone is off", () => {
        renderPanel()

        expect(screen.queryByText("Dictée en cours")).not.toBeInTheDocument()
      })

      it("is not there before the microphone has opened", async () => {
        renderPanel()

        await userEvent.click(screen.getByRole("button", { name: startLabel }))

        expect(screen.queryByText("Dictée en cours")).not.toBeInTheDocument()
      })

      it("appears to the left of the microphone once it listens, flat until someone talks", async () => {
        renderPanel()
        await startDictation()

        const waveform = screen.getByRole("status")
        const microphone = screen.getByRole("button", { name: stopLabel })
        expect(waveform).toHaveTextContent("Dictée en cours")
        expect(waveform).toHaveAttribute("data-speaking", "false")
        expect(waveform.compareDocumentPosition(microphone) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
      })

      it("comes alive while the person is heard talking", async () => {
        renderPanel()
        await startDictation()

        act(() => FakeSpeechRecognition.last().hear("quel est mon score"))

        expect(screen.getByRole("status")).toHaveAttribute("data-speaking", "true")
      })

      it("is in the brand colour, and is left to the screen reader as one announcement", async () => {
        const { container } = renderPanel()
        await startDictation()

        const bars = container.querySelectorAll("[aria-hidden=true] > span")
        expect(bars.length).toBeGreaterThan(1)
        bars.forEach((bar) => expect(bar.className).toContain("bg-[var(--color-primary)]"))
      })

      it("goes away when the dictation is stopped", async () => {
        renderPanel()
        await startDictation()
        const recognition = FakeSpeechRecognition.last()

        await userEvent.click(screen.getByRole("button", { name: stopLabel }))
        act(() => recognition.finish())

        expect(screen.queryByText("Dictée en cours")).not.toBeInTheDocument()
      })
    })

    it("tells the user when the microphone is refused", async () => {
      renderPanel()
      await userEvent.click(screen.getByRole("button", { name: startLabel }))

      act(() => FakeSpeechRecognition.last().fail("not-allowed"))

      expect(toastError).toHaveBeenCalledTimes(1)
      expect(toastError.mock.calls[0]?.[0]).toBe(
        "Accès au micro refusé. Autorisez-le dans votre navigateur pour dicter.",
      )
    })
  })

  describe("context gauge", () => {
    it("has a ring in the field that says how much of the window is used", () => {
      renderPanel()

      expect(screen.getByRole("button", { name: "Fenêtre de contexte : 16 % utilisé" })).toBeInTheDocument()
    })

    it("opens the model details on click, and asks the figure again", async () => {
      renderPanel()
      expect(screen.queryByText("Fournisseur")).not.toBeInTheDocument()

      await userEvent.click(screen.getByRole("button", { name: /Fenêtre de contexte/ }))

      expect(screen.getByText("Modèle").nextSibling).toHaveTextContent("gemma4:e4b")
      expect(screen.getByText("Fournisseur").nextSibling).toHaveTextContent("Ollama")
      expect(screen.getByText("Contexte").nextSibling).toHaveTextContent("128K")
      expect(screen.getByText("16 % utilisé")).toBeInTheDocument()
      expect(refetchContext).toHaveBeenCalledTimes(1)
    })

    it("closes the details again", async () => {
      renderPanel()
      await userEvent.click(screen.getByRole("button", { name: /Fenêtre de contexte/ }))

      await userEvent.keyboard("{Escape}")

      expect(screen.queryByText("Fournisseur")).not.toBeInTheDocument()
    })

    it("keeps the details outside the field, whose addon would steal the focus on any click", async () => {
      const { container } = renderPanel()
      await userEvent.click(screen.getByRole("button", { name: /Fenêtre de contexte/ }))

      expect(container.querySelector("[data-slot=input-group]")).not.toContainElement(screen.getByText("Fournisseur"))

      await userEvent.click(screen.getByText("Fournisseur"))
      // hidden: the open modal takes the rest of the page out of reach.
      expect(screen.getByRole("textbox", { name: "Votre question", hidden: true })).not.toHaveFocus()
    })

    it("does not move the card: it stays the panel's first element", () => {
      const { container } = renderPanel()

      expect(container.firstElementChild).toHaveClass("lg:w-[calc(18vw+2.5rem)]")
    })
  })
})
