import { describe, it, expect, vi, beforeEach } from "vitest"
import { act, renderHook, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import type { ReactNode } from "react"
import type { ChatContextApiResponse } from "../../app/(dashboard)/analyser/_types/api"
import { useMessagesStore } from "../../store/useMessagesStore"

const { fetchChatContext } = vi.hoisted(() => ({ fetchChatContext: vi.fn() }))
vi.mock("../../app/(dashboard)/analyser/_api/chat-message.api", async (importOriginal) => ({
  ...(await importOriginal<object>()), fetchChatContext }))

import { useChatContext } from "../../app/(dashboard)/analyser/_hooks/useChatContext"

const reply = (used: number): ChatContextApiResponse => ({
  conversation_id: "c1",
  provider: "ollama",
  model: "gemma4:e4b",
  context_window: 100_000,
  used_tokens: used,
  usage_percent: used / 1000,
})

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}

const message = (role: "user" | "assistant", id: string) => ({ id, role, content: "x", timestamp: "" })

describe("useChatContext", () => {
  beforeEach(() => {
    fetchChatContext.mockReset()
    fetchChatContext.mockResolvedValue(reply(1000))
    useMessagesStore.getState().reset()
  })

  it("asks for the model of a new discussion before there is a conversation", async () => {
    const { result } = renderHook(() => useChatContext(), { wrapper })

    await waitFor(() => expect(result.current.context).toEqual(reply(1000)))
    expect(fetchChatContext).toHaveBeenCalledWith(null)
  })

  it("asks about the running conversation once it has an id", async () => {
    useMessagesStore.getState().setConversationId("c1")

    renderHook(() => useChatContext(), { wrapper })

    await waitFor(() => expect(fetchChatContext).toHaveBeenCalledWith("c1"))
  })

  it("asks again when a reply has landed — and not for the question that started it", async () => {
    useMessagesStore.getState().setConversationId("c1")
    const { result } = renderHook(() => useChatContext(), { wrapper })
    await waitFor(() => expect(result.current.context).toBeDefined())
    expect(fetchChatContext).toHaveBeenCalledTimes(1)

    act(() => useMessagesStore.getState().addMessage(message("user", "q1")))
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(fetchChatContext).toHaveBeenCalledTimes(1)

    fetchChatContext.mockResolvedValue(reply(4000))
    act(() => useMessagesStore.getState().addMessage(message("assistant", "a1")))

    await waitFor(() => expect(result.current.context?.used_tokens).toBe(4000))
    expect(fetchChatContext).toHaveBeenCalledTimes(2)
  })

  it("keeps showing the last figure while the next one loads", async () => {
    const { result } = renderHook(() => useChatContext(), { wrapper })
    await waitFor(() => expect(result.current.context?.used_tokens).toBe(1000))

    let resolveNext!: (value: ChatContextApiResponse) => void
    fetchChatContext.mockReturnValue(new Promise((resolve) => { resolveNext = resolve }))
    act(() => useMessagesStore.getState().addMessage(message("assistant", "a1")))

    await waitFor(() => expect(result.current.isFetching).toBe(true))
    expect(result.current.context?.used_tokens).toBe(1000)

    await act(async () => resolveNext(reply(2500)))
    await waitFor(() => expect(result.current.context?.used_tokens).toBe(2500))
  })

  it("reports a failure instead of throwing, after one more try", async () => {
    fetchChatContext.mockRejectedValue(new Error("boom"))

    const { result } = renderHook(() => useChatContext(), { wrapper })

    // The retry waits a second before it goes out: past waitFor's default.
    await waitFor(() => expect(result.current.isError).toBe(true), { timeout: 4000 })
    expect(result.current.context).toBeUndefined()
    expect(fetchChatContext).toHaveBeenCalledTimes(2)
  })
})
