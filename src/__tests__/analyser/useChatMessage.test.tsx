import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { renderHook, act, waitFor } from "@testing-library/react"

import { useChatMessage } from "../../app/(dashboard)/analyser/_hooks/useChatMessage"
import { useAnalyseStore } from "@/store/analyse.store"
import { useMessagesStore } from "@/store/useMessagesStore"

/** Body of the first request the hook sent. */
function requestBody() {
  const [, init] = vi.mocked(fetch).mock.calls[0] ?? []
  return JSON.parse(String(init?.body))
}

describe("useChatMessage", () => {
  beforeEach(() => {
    useAnalyseStore.getState().reset()
    useMessagesStore.getState().reset()
    // A stream that never answers: only the request is under test.
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})))
  })

  afterEach(() => vi.unstubAllGlobals())

  it("is not enabled without a saved analysis or a conversation", () => {
    const { result } = renderHook(() => useChatMessage())

    expect(result.current.isEnabled).toBe(false)
  })

  it("refuses a question it has nothing to ground, without leaving a bubble behind", () => {
    const { result } = renderHook(() => useChatMessage())

    expect(() => result.current.sendMessage("Bonjour ?")).toThrow("Analyse ID is required")

    expect(result.current.messages).toEqual([])
    expect(fetch).not.toHaveBeenCalled()
  })

  it("starts a thread from the saved analysis", () => {
    act(() => useAnalyseStore.getState().setSavedAnalyseId("analyse-1"))
    const { result } = renderHook(() => useChatMessage())
    expect(result.current.isEnabled).toBe(true)

    act(() => result.current.sendMessage("Comment améliorer mon score ?"))

    expect(result.current.messages).toHaveLength(1)
    expect(result.current.messages[0]).toMatchObject({ role: "user", content: "Comment améliorer mon score ?" })
    expect(requestBody()).toEqual({ question: "Comment améliorer mon score ?", analyse_id: "analyse-1" })
  })

  it("resumes a running conversation without resending the analysis", () => {
    act(() => {
      useAnalyseStore.getState().setSavedAnalyseId("analyse-1")
      useMessagesStore.getState().setConversationId("conv-1")
    })
    const { result } = renderHook(() => useChatMessage())

    act(() => result.current.sendMessage("Et pour l'expérience ?"))

    expect(requestBody()).toEqual({ question: "Et pour l'expérience ?", conversation_id: "conv-1" })
  })
})

// ---------------------------------------------------------------------------
// The stream itself — frames pushed one at a time, as the API sends them
// ---------------------------------------------------------------------------

/** A response body the test feeds frame by frame. */
function sseStream() {
  const encoder = new TextEncoder()
  let controller!: ReadableStreamDefaultController<Uint8Array>
  const body = new ReadableStream<Uint8Array>({
    start(c) {
      controller = c
    },
  })
  return {
    body,
    push: (event: object) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`)),
    end: () => controller.close(),
  }
}

const frame = (type: string, data: Record<string, unknown> = {}, extra: Record<string, unknown> = {}) => ({
  type,
  conversation_id: "conv-1",
  message: null,
  complete: type === "complete",
  data: { id: "msg-1", chunk: null, content: "", role: "assistant", timestamp: "2026-01-01 00:00:00", ...data },
  ...extra,
})

describe("useChatMessage — thinking", () => {
  let stream: ReturnType<typeof sseStream>

  function asking() {
    stream = sseStream()
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, body: stream.body })))
    act(() => useAnalyseStore.getState().setSavedAnalyseId("analyse-1"))
    const hook = renderHook(() => useChatMessage())
    act(() => hook.result.current.sendMessage("Quel mot-clé ajouter ?"))
    return hook
  }

  beforeEach(() => {
    useAnalyseStore.getState().reset()
    useMessagesStore.getState().reset()
  })

  afterEach(() => vi.unstubAllGlobals())

  it("follows the thinking as it arrives, and is done with it once the answer starts", async () => {
    const { result } = asking()

    await act(async () => stream.push(frame("start")))
    await waitFor(() => expect(result.current.isPending).toBe(true))
    expect(result.current.reasoning).toBe("")
    expect(result.current.isReasoning).toBe(true)

    await act(async () => stream.push(frame("reasoning", { chunk: "Je compare ", reasoning: "Je compare " })))
    await act(async () => stream.push(frame("reasoning", { chunk: "le CV.", reasoning: "Je compare le CV." })))
    await waitFor(() => expect(result.current.reasoning).toBe("Je compare le CV."))
    expect(result.current.isReasoning).toBe(true)

    await act(async () => stream.push(frame("token", { chunk: "Ajoutez ", content: "Ajoutez " })))
    await waitFor(() => expect(result.current.isReasoning).toBe(false))
    expect(result.current.reasoning).toBe("Je compare le CV.")
  })

  it("keeps the whole thought on the answer, and clears the live one", async () => {
    const { result } = asking()

    await act(async () => {
      stream.push(frame("start"))
      stream.push(frame("reasoning", { chunk: "Je compare.", reasoning: "Je compare." }))
      stream.push(frame("token", { chunk: "Docker.", content: "Docker." }))
      stream.push(
        frame("complete", { content: "Docker.", reasoning: "Je compare." }, { message: "Docker." }),
      )
      stream.end()
    })

    await waitFor(() => expect(result.current.isPending).toBe(false))
    const answer = result.current.messages.at(-1)
    expect(answer).toMatchObject({ role: "assistant", content: "Docker.", reasoning: "Je compare." })
    expect(result.current.reasoning).toBe("")
    expect(result.current.isReasoning).toBe(false)
  })

  it("adds up the chunks when a frame does not carry the thought so far", async () => {
    const { result } = asking()

    await act(async () => {
      stream.push(frame("start"))
      stream.push(frame("reasoning", { chunk: "Je " }))
      stream.push(frame("reasoning", { chunk: "compare." }))
    })

    await waitFor(() => expect(result.current.reasoning).toBe("Je compare."))
  })

  it("never calls a model that sends no thinking 'done thinking' before its answer is in", async () => {
    const { result } = asking()

    await act(async () => {
      stream.push(frame("start"))
      stream.push(frame("token", { chunk: "Docker.", content: "Docker." }))
    })

    await waitFor(() => expect(result.current.isPending).toBe(true))
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(result.current.reasoning).toBe("")
    expect(result.current.isReasoning).toBe(true)
  })

  it("leaves a model that does not think with the message it always had", async () => {
    const { result } = asking()

    await act(async () => {
      stream.push(frame("start"))
      stream.push(frame("token", { chunk: "Docker.", content: "Docker." }))
      stream.push(frame("complete", { content: "Docker." }, { message: "Docker." }))
      stream.end()
    })

    await waitFor(() => expect(result.current.isPending).toBe(false))
    const answer = result.current.messages.at(-1)
    expect(answer).toMatchObject({ role: "assistant", content: "Docker." })
    expect(answer).not.toHaveProperty("reasoning")
  })

  it("drops the thought of an answer that failed", async () => {
    const { result } = asking()

    await act(async () => {
      stream.push(frame("start"))
      stream.push(frame("reasoning", { chunk: "Je compare.", reasoning: "Je compare." }))
    })
    await waitFor(() => expect(result.current.reasoning).toBe("Je compare."))

    await act(async () => {
      stream.push({ type: "error", conversation_id: "conv-1", message: null, error: "boom" })
      stream.end()
    })

    await waitFor(() => expect(result.current.isPending).toBe(false))
    expect(result.current.reasoning).toBe("")
  })
})

