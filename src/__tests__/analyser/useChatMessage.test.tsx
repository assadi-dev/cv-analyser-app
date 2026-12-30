import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { renderHook, act, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createElement, type ReactNode } from "react"

import { useChatMessage } from "../../app/(dashboard)/analyser/_hooks/useChatMessage"
import { useMessagesStore } from "@/store/useMessagesStore"

const render = () =>
  renderHook(() => useChatMessage("analyse-1"), {
    wrapper: ({ children }: { children: ReactNode }) =>
      createElement(QueryClientProvider, { client: new QueryClient() }, children),
  })

const UUID = /^[0-9a-f-]{36}$/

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
    const { result } = render()

    act(() => result.current.ask("Comment améliorer mon score ?"))

    expect(result.current.messages).toHaveLength(1)
    expect(result.current.messages[0]).toMatchObject({ role: "user", content: "Comment améliorer mon score ?" })
    expect(requestBody()).toEqual({
      question: "Comment améliorer mon score ?",
      analyse_id: "analyse-1",
      message_id: expect.stringMatching(UUID),
    })
  })

  it("resumes a running conversation without resending the analysis", () => {
    act(() => {
      useMessagesStore.getState().setConversationId("conv-1")
    })
    const { result } = render()

    act(() => result.current.ask("Et pour l'expérience ?"))

    expect(requestBody()).toEqual({
      question: "Et pour l'expérience ?",
      conversation_id: "conv-1",
      message_id: expect.stringMatching(UUID),
    })
  })

  it("keeps what the AI service lacks when the question is refused", async () => {
    const refusal = { error: "x", code: "AI_SERVICE_NOT_CONFIGURED", cause: "key_missing" }
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(refusal), { status: 409 })))
    const { result } = render()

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
    fail: () => controller.error(new DOMException("Aborted", "AbortError")),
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
    const hook = render()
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
    const { result } = render()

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

describe("useChatMessage — stopping an answer", () => {
  let stream: ReturnType<typeof sseStream>
  /** What the stop route answers. */
  let stopped: () => Promise<Response>
  const calls = () => vi.mocked(fetch).mock.calls.map(([url]) => String(url))
  const sent = (index: number) => JSON.parse(String(vi.mocked(fetch).mock.calls[index]?.[1]?.body))
  const cancelled = { type: "cancelled", conversation_id: "conv-1", message: "Traitement annulé par l'utilisateur" }

  beforeEach(() => {
    useMessagesStore.getState().reset()
    stopped = async () => Response.json({ cancelled: true, message: "x" })
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        if (url.endsWith("/stop")) return stopped()
        stream = sseStream()
        // As the real fetch does, a cut connection breaks the body.
        init?.signal?.addEventListener("abort", () => stream.fail())
        return new Response(stream.body)
      }),
    )
  })

  afterEach(() => vi.unstubAllGlobals())

  async function asking(...frames: object[]) {
    const hook = render()
    act(() => hook.result.current.ask("Quel mot-clé ajouter ?"))
    await act(async () => frames.forEach(stream.push))
    return hook
  }
  const WRITING = [frame("start"), frame("token", { chunk: "Ajoutez Doc", content: "Ajoutez Doc" })]

  it("keeps what was received, marked as stopped, and names the answer it stops", async () => {
    const { result } = await asking(...WRITING)

    await act(async () => result.current.stop())
    expect(calls()[1]).toContain(`/api/ia/chat/stream/${sent(0).message_id}/stop`)
    expect(result.current.isStopping).toBe(true)

    await act(async () => stream.push(cancelled))

    await waitFor(() => expect(result.current.isPending).toBe(false))
    expect(result.current.messages.at(-1)).toMatchObject({
      id: sent(0).message_id,
      role: "assistant",
      content: "Ajoutez Doc",
      isCancelled: true,
    })
    expect(result.current.isAnswerLost).toBe(false)
    expect(useMessagesStore.getState().conversation_id).toBe("conv-1")
  })

  it("marks the question when nothing was received, and does not call the answer lost", async () => {
    const { result } = await asking(frame("start"))

    await act(async () => result.current.stop())
    await act(async () => stream.push(cancelled))

    await waitFor(() => expect(result.current.isPending).toBe(false))
    expect(result.current.messages).toEqual([expect.objectContaining({ role: "user", isCancelled: true })])
    expect(result.current.isAnswerLost).toBe(false)
  })

  it("asks to stop once, however often the button is pressed", async () => {
    const { result } = await asking(...WRITING)

    await act(async () => result.current.stop())
    await act(async () => result.current.stop())

    expect(calls().filter((url) => url.endsWith("/stop"))).toHaveLength(1)
  })

  it("takes the whole answer when it is too late to stop it", async () => {
    stopped = async () => Response.json({ cancelled: false, message: "x" })
    const { result } = await asking(...WRITING)

    await act(async () => result.current.stop())
    await waitFor(() => expect(result.current.isStopping).toBe(false))
    await act(async () => stream.push(frame("complete", { content: "Ajoutez Docker." })))

    await waitFor(() => expect(result.current.isPending).toBe(false))
    expect(result.current.messages.at(-1)).toMatchObject({ content: "Ajoutez Docker." })
    expect(result.current.messages.at(-1)).not.toHaveProperty("isCancelled")
  })

  it("cuts the connection when the stop cannot be asked, and keeps what was received", async () => {
    stopped = async () => Promise.reject(new TypeError("Failed to fetch"))
    const { result } = await asking(...WRITING)

    await act(async () => result.current.stop())

    await waitFor(() => expect(result.current.isPending).toBe(false))
    expect(result.current.messages.at(-1)).toMatchObject({ content: "Ajoutez Doc", isCancelled: true })
  })

  it.each([
    ["something of it was received", WRITING],
    ["nothing was", [frame("start")]],
  ])("asks the same question again after a stop, when %s", async (_case, frames) => {
    const { result } = await asking(...frames)
    await act(async () => result.current.stop())
    await act(async () => stream.push(cancelled))
    await waitFor(() => expect(result.current.isPending).toBe(false))

    await act(async () => result.current.retry())

    const again = sent(2)
    expect(again).toMatchObject({ question: "Quel mot-clé ajouter ?", conversation_id: "conv-1" })
    expect(again.message_id).not.toBe(sent(0).message_id)
    // The question is shown once, without the stopped answer nor its mark.
    expect(result.current.messages).toEqual([expect.objectContaining({ role: "user", isCancelled: false })])
  })

  it("leaves the thread alone when the page is left while the answer comes", async () => {
    const { unmount } = await asking(...WRITING)

    await act(async () => unmount())

    expect(useMessagesStore.getState().messages).toHaveLength(1)
    expect(useMessagesStore.getState().messages[0]).not.toHaveProperty("isCancelled")
  })
})
