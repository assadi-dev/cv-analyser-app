import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { useState } from "react"
import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { ChatMessageItem } from "../../app/(dashboard)/analyser/_types"
import { FakeSpeechRecognition, installFakeSpeechRecognition } from "./fakeSpeechRecognition"

const { toastError } = vi.hoisted(() => ({ toastError: vi.fn() }))
vi.mock("sonner", () => ({
  toast: { error: toastError, success: vi.fn(), info: vi.fn(), warning: vi.fn(), loading: vi.fn(), dismiss: vi.fn() },
}))

const ask = vi.fn()
const retry = vi.fn()
const stop = vi.fn()
const chat = {
  messages: [] as ChatMessageItem[],
  isPending: false,
  isStopping: false,
  reasoning: "",
  isReasoning: true,
  isAnswerLost: false,
  lostCause: null as string | null,
  ask,
  retry,
  stop,
}
const history = { isMissing: false, isError: false, reload: vi.fn() }

const refetchContext = vi.fn()
vi.mock("../../app/(dashboard)/analyser/_hooks/useChatContext", () => ({
  useChatContext: () => ({
    context: {
      conversation_id: "c1",
      provider: "ollama",
      model: "gemma4:e4b",
      context_window: 131_072,
      used_tokens: 20_971,
      usage_percent: 16,
    },
    isLoading: false,
    isError: false,
    refetch: refetchContext,
  }),
}))
vi.mock("@/hooks/use-highlighted-code", () => ({
  useHighlightedCode: (code: string) => code.split("\n"),
}))

import { ChatScreen } from "../../app/(dashboard)/analyser/_components/chat/ChatScreen"
import { useDemands } from "../../app/(dashboard)/analyser/_hooks/useDemands"
import { useAnswersStore } from "@/store/answers.store"
import type { Analyse } from "@/types"
import { analyse as withDemands } from "./analyses"
import { layOut } from "./layOut"

/** No demand: the general suggestions. */
const plain: Analyse = { ...withDemands, keywords_found: [], keywords_missing: [] }
const SUGGESTION = "Comment améliorer mon score ATS ?"
const onClose = vi.fn()

function Screen({ analyse = plain }: { analyse?: Analyse }) {
  const [question, setQuestion] = useState("")
  return (
    <ChatScreen
      chat={{ ...chat }}
      history={{ ...history }}
      demands={useDemands(analyse)}
      score={78}
      question={question}
      onQuestionChange={setQuestion}
      onClose={onClose}
    />
  )
}

const renderChat = (analyse?: Analyse) => render(<Screen analyse={analyse} />)

describe("ChatScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal("scrollTo", vi.fn())
    useAnswersStore.setState({ byAnalyse: {} })
    Object.assign(chat, { messages: [], isPending: false, isStopping: false, reasoning: "", isReasoning: true, isAnswerLost: false, lostCause: null })
    Object.assign(history, { isMissing: false, isError: false })
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it.each([
    ["the question field", false, () => screen.getByRole("textbox", { name: "Votre question" })],
    ["the title under the finger, where the keyboard would cover the messages", true, () => screen.getByRole("heading", { level: 1 })],
  ])("takes the focus into the chat when it opens: %s", async (_case, isTouch, target) => {
    layOut()
    vi.stubGlobal("matchMedia", () => ({ matches: isTouch, addEventListener: vi.fn(), removeEventListener: vi.fn() }))
    renderChat()

    await waitFor(() => expect(target()).toHaveFocus())
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0 })
  })

  it("goes back to the results", async () => {
    renderChat()

    await userEvent.click(screen.getByRole("button", { name: "Retour aux résultats" }))

    expect(onClose).toHaveBeenCalledOnce()
  })

  it("suggests questions about the demand picked", async () => {
    renderChat(withDemands)
    expect(screen.getByRole("button", { name: "Écrire une ligne pour Airflow" })).toBeInTheDocument()

    await userEvent.click(screen.getByRole("button", { name: "Python, dans votre CV" }))
    await userEvent.click(screen.getByRole("button", { name: "Comment renforcer Python ?" }))

    expect(ask).toHaveBeenCalledWith("Comment renforcer Python ?")
  })

  describe("an answer lost", () => {
    beforeEach(() => {
      Object.assign(chat, {
        isAnswerLost: true,
        messages: [{ id: "1", role: "user", content: "Mes points forts ?", timestamp: "" }],
      })
    })

    it("can be asked for again, without typing the question", async () => {
      renderChat()
      expect(screen.getByRole("alert")).toHaveTextContent("La réponse n'est pas arrivée.")
      expect(screen.getByText("Mes points forts ?")).toBeInTheDocument()

      await userEvent.click(screen.getByRole("button", { name: "Réessayer" }))

      expect(retry).toHaveBeenCalledOnce()
      expect(ask).not.toHaveBeenCalled()
    })

    it("leads to the key when the key is what stopped it", () => {
      chat.lostCause = "key_rejected"
      renderChat()

      expect(screen.getByRole("alert")).toHaveTextContent("a refusé votre clé")
      expect(screen.getByRole("link", { name: "Vérifier ma clé" })).toHaveAttribute("href", "/parametres?section=ai")
      expect(screen.getByRole("button", { name: "Réessayer" })).toBeInTheDocument()
    })
  })

  it("says the old messages did not load, and loads them again", async () => {
    Object.assign(history, { isError: true })
    renderChat()

    expect(screen.getByRole("alert")).toHaveTextContent("Vos anciens messages ne se chargent pas.")
    await userEvent.click(screen.getByRole("button", { name: "Réessayer" }))

    expect(history.reload).toHaveBeenCalledOnce()
  })

  it("waits for the old messages before sending, and lets the question be typed", async () => {
    Object.assign(history, { isMissing: true })
    renderChat()
    const field = screen.getByRole("textbox", { name: "Votre question" })

    await userEvent.type(field, "Bonjour{Enter}")

    expect(field).toHaveValue("Bonjour")
    expect(ask).not.toHaveBeenCalled()
  })

  it("sends a suggestion as the question, in one click", async () => {
    renderChat()

    await userEvent.click(screen.getByRole("button", { name: SUGGESTION }))

    expect(ask).toHaveBeenCalledWith(SUGGESTION)
  })

  it("sends the typed question on Enter and clears the field", async () => {
    renderChat()
    const field = screen.getByRole("textbox", { name: "Votre question" })

    await userEvent.type(field, "Mes points forts ?{Enter}")

    expect(ask).toHaveBeenCalledWith("Mes points forts ?")
    expect(field).toHaveValue("")
  })

  it("keeps Shift+Enter for a new line", async () => {
    renderChat()
    const field = screen.getByRole("textbox", { name: "Votre question" })

    await userEvent.type(field, "ligne 1{Shift>}{Enter}{/Shift}ligne 2")

    expect(ask).not.toHaveBeenCalled()
    expect(field).toHaveValue("ligne 1\nligne 2")
  })

  it("does not send an empty question", async () => {
    renderChat()

    await userEvent.click(screen.getByRole("button", { name: "Envoyer" }))
    await userEvent.type(screen.getByRole("textbox", { name: "Votre question" }), "   {Enter}")

    expect(ask).not.toHaveBeenCalled()
  })

  it("locks the suggestions while an answer is on its way, and shows the agent thinking", () => {
    Object.assign(chat, {
      isPending: true,
      messages: [{ id: "1", role: "user", content: "Bonjour", timestamp: "2026-01-01T00:00:00Z" }],
    })
    renderChat()

    expect(screen.getByRole("button", { name: SUGGESTION })).toBeDisabled()
    expect(screen.getByRole("status")).toHaveTextContent("L'assistant réfléchit")
  })

  it("shows the thinking as it arrives, open, while the model is still at it", async () => {
    Object.assign(chat, {
      isPending: true,
      reasoning: "Je compare le CV et l'offre.",
      isReasoning: true,
      messages: [{ id: "1", role: "user", content: "Bonjour", timestamp: "2026-01-01T00:00:00Z" }],
    })
    renderChat()

    expect(screen.getByText("Réflexion en cours")).toBeInTheDocument()
    expect(screen.getByText("Je compare le CV et l'offre.")).toBeVisible()
  })

  it("folds the thinking away once the answer has started", () => {
    Object.assign(chat, {
      isPending: true,
      reasoning: "Je compare le CV et l'offre.",
      isReasoning: false,
      messages: [{ id: "1", role: "user", content: "Bonjour", timestamp: "2026-01-01T00:00:00Z" }],
    })
    renderChat()

    expect(screen.getByText("Réflexion terminée")).toBeInTheDocument()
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
    const { container } = renderChat()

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
      renderChat()

      expect(screen.queryByRole("button", { name: startLabel })).not.toBeInTheDocument()
      expect(screen.getByRole("button", { name: "Envoyer" })).toBeInTheDocument()
    })

    it("offers the microphone next to the send button, and it is not a way to send", async () => {
      renderChat()

      const microphone = screen.getByRole("button", { name: startLabel })
      expect(microphone).toHaveAttribute("type", "button")
      expect(microphone.parentElement).toContainElement(screen.getByRole("button", { name: "Envoyer" }))

      await userEvent.click(microphone)
      expect(ask).not.toHaveBeenCalled()
    })

    it("turns into a stop button while it listens", async () => {
      renderChat()

      await startDictation()

      expect(screen.getByRole("button", { name: stopLabel })).toBeInTheDocument()
      expect(screen.queryByRole("button", { name: startLabel })).not.toBeInTheDocument()
    })

    it("writes what is heard into the field as it comes, replacing the words the browser revises", async () => {
      renderChat()
      const field = screen.getByRole("textbox", { name: "Votre question" })
      await startDictation()

      act(() => FakeSpeechRecognition.last().hear("quel est mon sc"))
      expect(field).toHaveValue("quel est mon sc")

      act(() => FakeSpeechRecognition.last().hear("quel est mon score"))
      expect(field).toHaveValue("quel est mon score")
    })

    it("adds the dictation after what was typed, and keeps it for the next dictation", async () => {
      renderChat()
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
      renderChat()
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
      renderChat()
      await startDictation()

      act(() => FakeSpeechRecognition.last().hear("quel est mon score"))
      await userEvent.click(screen.getByRole("button", { name: stopLabel }))
      act(() => FakeSpeechRecognition.last().finish())

      expect(ask).not.toHaveBeenCalled()
      expect(screen.getByRole("button", { name: "Envoyer" })).toBeEnabled()
    })

    it("sends the dictated question, and what the microphone says afterwards does not refill the field", async () => {
      renderChat()
      const field = screen.getByRole("textbox", { name: "Votre question" })
      await startDictation()
      const recognition = FakeSpeechRecognition.last()
      act(() => recognition.hear("quel est mon score"))

      await userEvent.type(field, "{Enter}")

      expect(ask).toHaveBeenCalledWith("quel est mon score")
      expect(field).toHaveValue("")
      expect(recognition.abort).toHaveBeenCalledOnce()

      act(() => recognition.hear("quel est mon score et"))
      expect(field).toHaveValue("")
    })

    it("cuts the dictation when a suggestion is sent, for the same reason", async () => {
      renderChat()
      await startDictation()
      const recognition = FakeSpeechRecognition.last()

      await userEvent.click(screen.getByRole("button", { name: SUGGESTION }))

      expect(recognition.abort).toHaveBeenCalledOnce()
    })

    it("gives way to the keyboard: typing over a dictation cancels it, and the typed text stays", async () => {
      renderChat()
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
      renderChat()

      await userEvent.type(screen.getByRole("textbox", { name: "Votre question" }), "Bonjour")

      expect(FakeSpeechRecognition.instances).toHaveLength(0)
    })

    describe("waveform", () => {
      it("is not there while the microphone is off", () => {
        renderChat()

        expect(screen.queryByText("Dictée en cours")).not.toBeInTheDocument()
      })

      it("is not there before the microphone has opened", async () => {
        renderChat()

        await userEvent.click(screen.getByRole("button", { name: startLabel }))

        expect(screen.queryByText("Dictée en cours")).not.toBeInTheDocument()
      })

      it("appears to the left of the microphone once it listens, flat until someone talks", async () => {
        renderChat()
        await startDictation()

        const waveform = screen.getByRole("status")
        const microphone = screen.getByRole("button", { name: stopLabel })
        expect(waveform).toHaveTextContent("Dictée en cours")
        expect(waveform).toHaveAttribute("data-speaking", "false")
        expect(waveform.compareDocumentPosition(microphone) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
      })

      it("comes alive while the person is heard talking", async () => {
        renderChat()
        await startDictation()

        act(() => FakeSpeechRecognition.last().hear("quel est mon score"))

        expect(screen.getByRole("status")).toHaveAttribute("data-speaking", "true")
      })

      it("is in the brand colour, and is left to the screen reader as one announcement", async () => {
        const { container } = renderChat()
        await startDictation()

        const bars = container.querySelectorAll("[aria-hidden=true] > span")
        expect(bars.length).toBeGreaterThan(1)
        bars.forEach((bar) => expect(bar.className).toContain("bg-primary"))
      })

      it("goes away when the dictation is stopped", async () => {
        renderChat()
        await startDictation()
        const recognition = FakeSpeechRecognition.last()

        await userEvent.click(screen.getByRole("button", { name: stopLabel }))
        act(() => recognition.finish())

        expect(screen.queryByText("Dictée en cours")).not.toBeInTheDocument()
      })
    })

    it("tells the user when the microphone is refused", async () => {
      renderChat()
      await userEvent.click(screen.getByRole("button", { name: startLabel }))

      act(() => FakeSpeechRecognition.last().fail("not-allowed"))

      expect(toastError).toHaveBeenCalledTimes(1)
      expect(toastError.mock.calls[0]?.[0]).toBe(
        "Accès au micro refusé. Autorisez-le dans votre navigateur pour dicter.",
      )
    })
  })

  describe("memory", () => {
    it("says in the field how much of it is used", () => {
      renderChat()

      expect(screen.getByRole("button", { name: "Mémoire : 16 % utilisés" })).toBeInTheDocument()
    })

    it("opens the model details on click, asks the figure again, and closes on Escape", async () => {
      renderChat()

      await userEvent.click(screen.getByRole("button", { name: /Mémoire/ }))
      const dialog = await screen.findByRole("dialog")
      expect(dialog).toHaveTextContent("gemma4:e4b")
      expect(dialog).toHaveTextContent("Ollama")
      expect(dialog).toHaveTextContent("16 % utilisés")
      expect(refetchContext).toHaveBeenCalledTimes(1)

      await userEvent.keyboard("{Escape}")
      expect(screen.queryByText("gemma4:e4b")).not.toBeInTheDocument()
    })
  })

  describe("while an answer is on its way", () => {
    beforeEach(() => {
      Object.assign(chat, {
        isPending: true,
        messages: [{ id: "1", role: "user", content: "Mes points forts ?", timestamp: "" }],
      })
    })

    it("offers to stop it instead of sending, from the keyboard too", async () => {
      layOut()
      renderChat()
      const field = screen.getByRole("textbox", { name: "Votre question" })
      expect(screen.queryByRole("button", { name: "Envoyer" })).not.toBeInTheDocument()

      screen.getByRole("button", { name: "Arrêter" }).focus()
      await userEvent.keyboard("{Enter}")

      expect(stop).toHaveBeenCalledOnce()
      expect(ask).not.toHaveBeenCalled()
      await waitFor(() => expect(field).toHaveFocus())
    })

    it("does not stop it on a double click meant for Envoyer", async () => {
      renderChat()

      await userEvent.dblClick(screen.getByRole("button", { name: "Arrêter" }))

      // The first click of the pair counts, the second is ignored.
      expect(stop).toHaveBeenCalledOnce()
    })

    it("cannot be pressed again while stopping", () => {
      Object.assign(chat, { isStopping: true })
      renderChat()

      expect(screen.getByRole("button", { name: "Arrêter" })).toBeDisabled()
    })
  })

  it("says an answer was stopped, and asks for it again", async () => {
    Object.assign(chat, {
      messages: [
        { id: "1", role: "user", content: "Mes points forts ?", timestamp: "" },
        { id: "2", role: "assistant", content: "Vos points", timestamp: "", isCancelled: true },
      ],
    })
    renderChat()

    expect(screen.getByText("Vos points")).toBeInTheDocument()
    expect(screen.getByText("Traitement annulé par l'utilisateur")).toBeInTheDocument()
    expect(screen.queryByRole("alert")).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Réessayer" }))

    expect(retry).toHaveBeenCalledOnce()
  })

  it("offers to ask again for the last answer only", () => {
    Object.assign(chat, {
      messages: [
        { id: "1", role: "user", content: "Première", timestamp: "", isCancelled: true },
        { id: "2", role: "user", content: "Seconde", timestamp: "" },
        { id: "3", role: "assistant", content: "Réponse", timestamp: "" },
      ],
    })
    renderChat()

    expect(screen.getByText("Traitement annulé par l'utilisateur")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Réessayer" })).not.toBeInTheDocument()
  })
})
