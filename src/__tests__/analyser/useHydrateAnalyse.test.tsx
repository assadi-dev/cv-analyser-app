import { describe, it, expect, vi, beforeEach } from "vitest"
import type { ReactNode } from "react"
import { renderHook, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

vi.mock("../../app/(dashboard)/analyser/_api/chat-message.api", () => ({
  fetchAnalyseDetails: vi.fn(),
  fetchChatHistory: vi.fn(),
}))

import { fetchAnalyseDetails, fetchChatHistory } from "../../app/(dashboard)/analyser/_api/chat-message.api"
import { useHydrateAnalyse } from "../../app/(dashboard)/analyser/_hooks/useHydrateAnalyse"
import { useAnalyseStore } from "@/store/analyse.store"
import { useMessagesStore } from "@/store/useMessagesStore"

const analyseDetails = vi.mocked(fetchAnalyseDetails)
const chatHistory = vi.mocked(fetchChatHistory)

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    {children}
  </QueryClientProvider>
)

const savedAnalyse = (overrides = {}) => ({
  id: "analyse-1",
  conversation_id: "conv-1",
  job_description: "Offre",
  score_global: 70,
  score_ats: 32,
  score_competences: 90,
  score_experience: 78,
  keywords_found: ["code"],
  keywords_missing: ["agents"],
  recommandations: [{ type: "warning" as const, title: "ATS", description: "Mots-clés", impact: "high" as const }],
  ai_provider: "ollama",
  ai_model: "gemma4",
  cv_id: "cv-1",
  created_at: "2026-12-10T08:00:00Z",
  updated_at: "2026-12-10T08:00:00Z",
  ...overrides,
})

const history = {
  conversation_id: "conv-1",
  title: "Que dois-je améliorer ?",
  messages: [
    { id: "m1", conversation_id: "conv-1", role: "user", content: "Que dois-je améliorer ?", created_at: "t1" },
    { id: "m2", conversation_id: "conv-1", role: "assistant", content: "Votre stack est alignée.", created_at: "t2" },
  ],
}

describe("useHydrateAnalyse", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAnalyseStore.getState().reset()
    useMessagesStore.getState().reset()
  })

  it("does nothing without an analysis or a conversation", () => {
    renderHook(() => useHydrateAnalyse({}), { wrapper })

    expect(analyseDetails).not.toHaveBeenCalled()
    expect(chatHistory).not.toHaveBeenCalled()
    expect(useAnalyseStore.getState().currentAnalyse).toBeNull()
  })

  it("brings back the analysis and the conversation the analysis points at", async () => {
    analyseDetails.mockResolvedValue(savedAnalyse())
    chatHistory.mockResolvedValue(history)

    renderHook(() => useHydrateAnalyse({ analyseId: "analyse-1" }), { wrapper })

    await waitFor(() => expect(useMessagesStore.getState().messages).toHaveLength(2))
    const analyse = useAnalyseStore.getState()
    expect(analyse.savedAnalyseId).toBe("analyse-1")
    expect(analyse.currentAnalyse).toMatchObject({ id: "analyse-1", score_global: 70, cv_id: "cv-1" })
    expect(analyse.currentAnalyse?.recommandations).toHaveLength(1)

    const chat = useMessagesStore.getState()
    expect(chat.conversation_id).toBe("conv-1")
    expect(chat.messages.map((m) => m.role)).toEqual(["user", "assistant"])
    expect(chatHistory).toHaveBeenCalledWith("conv-1")
  })

  it("copes with the analysis id arriving after the first render", async () => {
    // A candidature loads first, and only then says which analysis it kept: the
    // hook must not change shape between those two renders.
    analyseDetails.mockResolvedValue(savedAnalyse())
    chatHistory.mockResolvedValue(history)

    const { rerender } = renderHook(
      ({ analyseId }: { analyseId?: string }) => useHydrateAnalyse({ analyseId }),
      { wrapper, initialProps: { analyseId: undefined as string | undefined } }
    )
    expect(useAnalyseStore.getState().currentAnalyse).toBeNull()

    rerender({ analyseId: "analyse-1" })

    await waitFor(() => expect(useAnalyseStore.getState().currentAnalyse?.id).toBe("analyse-1"))
    await waitFor(() => expect(useMessagesStore.getState().messages).toHaveLength(2))
  })

  it("restores the analysis without a chat when none was started", async () => {
    analyseDetails.mockResolvedValue(savedAnalyse({ conversation_id: null }))

    renderHook(() => useHydrateAnalyse({ analyseId: "analyse-1" }), { wrapper })

    await waitFor(() => expect(useAnalyseStore.getState().currentAnalyse?.id).toBe("analyse-1"))
    expect(chatHistory).not.toHaveBeenCalled()
    expect(useMessagesStore.getState().conversation_id).toBeNull()
    expect(useMessagesStore.getState().messages).toEqual([])
  })

  it("resumes the conversation named by the link when no analysis is given", async () => {
    chatHistory.mockResolvedValue(history)

    renderHook(() => useHydrateAnalyse({ conversationId: "conv-1" }), { wrapper })

    await waitFor(() => expect(useMessagesStore.getState().messages).toHaveLength(2))
    expect(analyseDetails).not.toHaveBeenCalled()
  })
})
