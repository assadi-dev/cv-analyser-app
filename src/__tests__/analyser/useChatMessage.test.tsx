import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { renderHook, act, waitFor } from "@testing-library/react"

import { useChatMessage } from "../../app/(dashboard)/analyser/_hooks/useChatMessage"
import { useMessagesStore } from "@/store/useMessagesStore"

/** Body of the first request the hook sent. */
function requestBody() {
  const [, init] = vi.mocked(fetch).mock.calls[0] ?? []
  return JSON.parse(String(init?.body))
}

describe("useChatMessage", () => {
  beforeEach(() => {
    useMessagesStore.getState().reset()
    // A stream that never answers: only the request is under test.
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})))
  })

  afterEach(() => vi.unstubAllGlobals())

  it("starts a thread from the saved analysis", () => {
    const { result } = renderHook(() => useChatMessage("analyse-1"))

    act(() => result.current.ask("Comment améliorer mon score ?"))

    expect(result.current.messages).toHaveLength(1)
    expect(result.current.messages[0]).toMatchObject({ role: "user", content: "Comment améliorer mon score ?" })
    expect(requestBody()).toEqual({ question: "Comment améliorer mon score ?", analyse_id: "analyse-1" })
  })

  it("resumes a running conversation without resending the analysis", () => {
    act(() => {
      useMessagesStore.getState().setConversationId("conv-1")
    })
    const { result } = renderHook(() => useChatMessage("analyse-1"))

    act(() => result.current.ask("Et pour l'expérience ?"))

    expect(requestBody()).toEqual({ question: "Et pour l'expérience ?", conversation_id: "conv-1" })
  })

  it("keeps what the AI service lacks when the question is refused", async () => {
    const refusal = { error: "x", code: "AI_SERVICE_NOT_CONFIGURED", cause: "key_missing" }
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(refusal), { status: 409 })))
    const { result } = renderHook(() => useChatMessage("analyse-1"))

    act(() => result.current.ask("Pourquoi ce score ?"))

    await waitFor(() => expect(result.current.lostCause).toBe("key_missing"))
    expect(result.current.isAnswerLost).toBe(true)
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
    const hook = renderHook(() => useChatMessage("analyse-1"))
    act(() => hook.result.current.ask("Quel mot-clé ajouter ?"))
    return hook
  }

  beforeEach(() => {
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

describe("useChatMessage — an answer lost", () => {
  const answering = (...frames: object[]) => async () => {
    const stream = sseStream()
    frames.forEach(stream.push)
    stream.end()
    return { ok: true, body: stream.body } as unknown as Response
  }
  const ANSWER = [frame("start"), frame("complete", { content: "Docker." }, { message: "Docker." })]

  beforeEach(() => useMessagesStore.getState().reset())
  afterEach(() => vi.unstubAllGlobals())

  it.each([
    ["the network is down", async () => Promise.reject(new TypeError("Failed to fetch")), null],
    ["the stream ends early", answering(frame("start"), frame("token", { chunk: "Doc" })), null],
    [
      "the service refuses",
      answering(frame("start"), { type: "error", conversation_id: "conv-1", message: null, error: "boom", error_code: "key_rejected" }),
      "key_rejected",
    ],
  ])("says so when %s, and asks the same question again", async (_case, lose, cause) => {
    vi.stubGlobal("fetch", vi.fn(lose))
    const { result } = renderHook(() => useChatMessage("analyse-1"))

    act(() => result.current.ask("Quel mot-clé ajouter ?"))
    await waitFor(() => expect(result.current.isAnswerLost).toBe(true))
    expect(result.current.lostCause).toBe(cause)

    const again = vi.fn(answering(...ANSWER))
    vi.stubGlobal("fetch", again)
    act(() => result.current.retry())
    expect(result.current.isAnswerLost).toBe(false)
    await waitFor(() => expect(result.current.messages).toHaveLength(2))

    // Not shown twice, and sent as it was.
    expect(result.current.messages.map(({ role }) => role)).toEqual(["user", "assistant"])
    expect(requestBody().question).toBe("Quel mot-clé ajouter ?")
    expect(result.current.isAnswerLost).toBe(false)
  })
})
