import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { renderHook, act } from "@testing-library/react"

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
